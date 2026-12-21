import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, resolveScopedDepartment } from '../middleware/auth';

export async function getPublicStats(_req: unknown, res: Response): Promise<void> {
  const [departments, students, faculty, materials, notices] = await Promise.all([
    prisma.department.count({ where: { isActive: true } }),
    prisma.student.count(),
    prisma.faculty.count(),
    prisma.studyMaterial.count(),
    prisma.notice.count({ where: { isPublic: true } }),
  ]);
  res.json({ success: true, data: { departments, students, faculty, materials, notices } });
}

export async function getDashboardAnalytics(req: AuthRequest, res: Response): Promise<void> {
  const scopedDept = resolveScopedDepartment(req, req.query.department as string | undefined);
  const deptWhere = scopedDept ? { departmentId: scopedDept } : {};

  const [
    totalStudents,
    totalFaculty,
    totalDepartments,
    totalSubjects,
    totalAssignments,
    totalMaterials,
    totalNotices,
    upcomingExams,
    recentLogs,
  ] = await Promise.all([
    prisma.student.count({ where: deptWhere }),
    prisma.faculty.count({ where: deptWhere }),
    scopedDept ? Promise.resolve(1) : prisma.department.count({ where: { isActive: true } }),
    prisma.subject.count({ where: deptWhere }),
    prisma.assignment.count({ where: deptWhere }),
    prisma.studyMaterial.count({ where: deptWhere }),
    prisma.notice.count({ where: scopedDept ? { OR: [{ departmentId: scopedDept }, { departmentId: null }] } : {} }),
    prisma.examTimetable.count({ where: { ...deptWhere, examDate: { gte: new Date() } } }),
    prisma.activityLog.findMany({ where: deptWhere, orderBy: { createdAt: 'desc' }, take: 10 }),
  ]);

  const departments = await prisma.department.findMany({
    where: scopedDept ? { id: scopedDept } : {},
    include: { _count: { select: { students: true, faculty: true } } },
    orderBy: { code: 'asc' },
  });

  const deptDistribution = departments.map((d) => ({
    code: d.code,
    name: d.name,
    students: d._count.students,
    faculty: d._count.faculty,
  }));

  const semesterDistribution = await Promise.all(
    [1, 2, 3, 4, 5, 6].map(async (sem) => ({
      semester: `Sem ${sem}`,
      students: await prisma.student.count({ where: { ...deptWhere, semester: sem } }),
    }))
  );

  res.json({
    success: true,
    data: {
      counts: {
        totalStudents,
        totalFaculty,
        totalDepartments,
        totalSubjects,
        totalAssignments,
        totalMaterials,
        totalNotices,
        upcomingExams,
      },
      deptDistribution,
      semesterDistribution,
      recentLogs: recentLogs.map(withLegacyId),
    },
  });
}

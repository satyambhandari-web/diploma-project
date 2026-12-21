import { Request, Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';

export async function listDepartments(_req: Request, res: Response): Promise<void> {
  const departments = await prisma.department.findMany({
    orderBy: { code: 'asc' },
    include: {
      _count: { select: { students: true, faculty: true, subjects: true, materials: true } },
    },
  });

  const data = departments.map((d) => ({
    ...withLegacyId(d),
    mission: Array.isArray(d.mission) ? d.mission : [],
    laboratories: Array.isArray(d.laboratories) ? d.laboratories : [],
    achievements: Array.isArray(d.achievements) ? d.achievements : [],
    studentCount: d._count.students,
    facultyCount: d._count.faculty,
    subjectCount: d._count.subjects,
    materialCount: d._count.materials,
  }));

  res.json({ success: true, data });
}

export async function getDepartmentByCode(req: Request, res: Response): Promise<void> {
  const param = req.params.code;
  const dept =
    (await prisma.department.findUnique({ where: { code: param.toUpperCase() } })) ||
    (await prisma.department.findUnique({ where: { id: param } }));

  if (!dept) {
    res.status(404).json({ success: false, message: 'Department not found.' });
    return;
  }

  const [faculty, subjects, materials] = await Promise.all([
    prisma.faculty.findMany({
      where: { departmentId: dept.id, isActive: true },
      include: { user: { select: { name: true, email: true, phone: true, avatar: true } } },
    }),
    prisma.subject.findMany({
      where: { departmentId: dept.id, isActive: true },
      orderBy: [{ semester: 'asc' }, { code: 'asc' }],
    }),
    prisma.studyMaterial.findMany({
      where: { departmentId: dept.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, title: true, category: true, semester: true, fileUrl: true, fileName: true },
    }),
  ]);

  res.json({
    success: true,
    data: {
      ...withLegacyId(dept),
      mission: Array.isArray(dept.mission) ? dept.mission : [],
      laboratories: Array.isArray(dept.laboratories) ? dept.laboratories : [],
      achievements: Array.isArray(dept.achievements) ? dept.achievements : [],
      faculty: faculty.map(withLegacyId),
      subjects: subjects.map(withLegacyId),
      materials: materials.map(withLegacyId),
    },
  });
}

export async function createDepartment(req: AuthRequest, res: Response): Promise<void> {
  const dept = await prisma.department.create({
    data: {
      code: String(req.body.code).toUpperCase(),
      name: req.body.name,
      shortDescription: req.body.shortDescription || '',
      description: req.body.description || '',
      vision: req.body.vision || '',
      mission: req.body.mission || [],
      hodName: req.body.hodName,
      intake: Number(req.body.intake) || 60,
      laboratories: req.body.laboratories || [],
      achievements: req.body.achievements || [],
      createdById: req.user?.id,
      updatedById: req.user?.id,
    },
  });
  await logActivity(req, 'CREATE', 'Department', `Created department ${dept.code}`, dept.id);
  res.status(201).json({ success: true, data: withLegacyId(dept) });
}

export async function updateDepartment(req: AuthRequest, res: Response): Promise<void> {
  const dept = await prisma.department.update({
    where: { id: req.params.id },
    data: { ...req.body, updatedById: req.user?.id },
  });
  await logActivity(req, 'UPDATE', 'Department', `Updated department ${dept.code}`, dept.id);
  res.json({ success: true, data: withLegacyId(dept) });
}

export async function deleteDepartment(req: AuthRequest, res: Response): Promise<void> {
  const dept = await prisma.department.delete({ where: { id: req.params.id } });
  await logActivity(req, 'DELETE', 'Department', `Deleted department ${dept.code}`);
  res.json({ success: true, message: 'Department deleted successfully.' });
}

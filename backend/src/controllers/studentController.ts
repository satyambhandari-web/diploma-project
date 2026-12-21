import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess, resolveScopedDepartment } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';
import { StudentStatus } from '@prisma/client';

export async function listStudents(req: AuthRequest, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const search = String(req.query.search || '').trim();
  const semester = req.query.semester ? Number(req.query.semester) : undefined;
  const status = req.query.status ? (String(req.query.status) as StudentStatus) : undefined;
  const scopedDept = resolveScopedDepartment(req, req.query.department as string | undefined);

  const where = {
    ...(scopedDept ? { departmentId: scopedDept } : {}),
    ...(semester ? { semester } : {}),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { enrollmentNo: { contains: search } },
            { user: { name: { contains: search } } },
            { user: { email: { contains: search } } },
          ],
        }
      : {}),
  };

  const [students, total] = await Promise.all([
    prisma.student.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, avatar: true, isActive: true, isApproved: true } },
        department: { select: { id: true, code: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.student.count({ where }),
  ]);

  res.json({
    success: true,
    data: students.map((s) => ({ ...withLegacyId(s), department: withLegacyId(s.department) })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function createStudent(req: AuthRequest, res: Response): Promise<void> {
  const { name, email, password, phone, enrollmentNo, rollNo, department, semester, academicYear, status } = req.body;
  const targetDept = req.user?.role === 'super_admin' ? department : req.user?.department;

  if (!targetDept || !assertDepartmentAccess(req, targetDept)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }

  const hashedPassword = await bcrypt.hash(password || 'Student@123', 10);
  const user = await prisma.user.create({
    data: {
      name,
      email: String(email).toLowerCase(),
      password: hashedPassword,
      role: 'student',
      departmentId: targetDept,
      phone,
      isActive: true,
      isApproved: status !== 'pending',
      studentProfile: {
        create: {
          enrollmentNo: String(enrollmentNo).toUpperCase(),
          rollNo: rollNo || String(enrollmentNo).toUpperCase(),
          departmentId: targetDept,
          semester: Number(semester) || 1,
          academicYear: academicYear || '2026-27',
          status: (status as StudentStatus) || 'active',
          createdById: req.user?.id,
          updatedById: req.user?.id,
        },
      },
    },
    include: { studentProfile: { include: { department: true } } },
  });

  await logActivity(req, 'CREATE', 'Student', `Created student ${enrollmentNo}`, targetDept);
  res.status(201).json({ success: true, data: withLegacyId(user.studentProfile!) });
}

export async function updateStudent(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.student.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Student not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'You cannot modify students from another department.' });
    return;
  }

  const { name, phone, semester, status, academicYear, rollNo } = req.body;
  const student = await prisma.student.update({
    where: { id: existing.id },
    data: {
      ...(semester ? { semester: Number(semester) } : {}),
      ...(status ? { status: status as StudentStatus } : {}),
      ...(academicYear ? { academicYear } : {}),
      ...(rollNo !== undefined ? { rollNo } : {}),
      updatedById: req.user?.id,
    },
    include: {
      user: { select: { name: true, email: true, phone: true, isActive: true, isApproved: true } },
      department: { select: { id: true, code: true, name: true } },
    },
  });

  if (name || phone !== undefined || status === 'active' || status === 'suspended') {
    await prisma.user.update({
      where: { id: existing.userId },
      data: {
        ...(name ? { name } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(status === 'active' ? { isApproved: true, isActive: true } : {}),
        ...(status === 'suspended' ? { isActive: false } : {}),
      },
    });
  }

  await logActivity(req, 'UPDATE', 'Student', `Updated student ${student.enrollmentNo}`, student.departmentId);
  res.json({ success: true, data: withLegacyId(student) });
}

export async function deleteStudent(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.student.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Student not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'You cannot delete students from another department.' });
    return;
  }
  await prisma.user.delete({ where: { id: existing.userId } });
  await logActivity(req, 'DELETE', 'Student', `Deleted student ${existing.enrollmentNo}`, existing.departmentId);
  res.json({ success: true, message: 'Student deleted successfully.' });
}

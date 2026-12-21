import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess, resolveScopedDepartment } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';

export async function listFaculty(req: AuthRequest, res: Response): Promise<void> {
  const scopedDept = resolveScopedDepartment(req, req.query.department as string | undefined);
  const faculty = await prisma.faculty.findMany({
    where: scopedDept ? { departmentId: scopedDept } : {},
    include: {
      user: { select: { name: true, email: true, phone: true, avatar: true, isActive: true, role: true } },
      department: { select: { id: true, code: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: faculty.map((f) => ({ ...withLegacyId(f), department: withLegacyId(f.department) })) });
}

export async function createFaculty(req: AuthRequest, res: Response): Promise<void> {
  const { name, email, password, phone, employeeId, department, designation, qualification, specialization, experienceYears, role } = req.body;
  const targetDept = req.user?.role === 'super_admin' ? department : req.user?.department;

  if (!targetDept || !assertDepartmentAccess(req, targetDept)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }

  const assignedRole = req.user?.role === 'super_admin' && role === 'dept_admin' ? 'dept_admin' : 'faculty';
  const hashedPassword = await bcrypt.hash(password || 'Faculty@123', 10);

  const user = await prisma.user.create({
    data: {
      name,
      email: String(email).toLowerCase(),
      password: hashedPassword,
      role: assignedRole,
      departmentId: targetDept,
      phone,
      isActive: true,
      isApproved: true,
      facultyProfile: {
        create: {
          employeeId: String(employeeId).toUpperCase(),
          departmentId: targetDept,
          designation: designation || 'Lecturer',
          qualification: qualification || 'M.E. / M.Tech',
          specialization,
          experienceYears: Number(experienceYears) || 0,
          createdById: req.user?.id,
          updatedById: req.user?.id,
        },
      },
    },
    include: { facultyProfile: { include: { department: true } } },
  });

  await logActivity(req, 'CREATE', 'Faculty', `Created faculty ${employeeId}`, targetDept);
  res.status(201).json({ success: true, data: withLegacyId(user.facultyProfile!) });
}

export async function updateFaculty(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.faculty.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Faculty not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }

  const { name, phone, designation, qualification, specialization, experienceYears, isActive } = req.body;
  const faculty = await prisma.faculty.update({
    where: { id: existing.id },
    data: {
      ...(designation ? { designation } : {}),
      ...(qualification ? { qualification } : {}),
      ...(specialization !== undefined ? { specialization } : {}),
      ...(experienceYears !== undefined ? { experienceYears: Number(experienceYears) } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
    },
    include: {
      user: { select: { name: true, email: true, phone: true, role: true, isActive: true } },
      department: { select: { id: true, code: true, name: true } },
    },
  });

  if (name || phone !== undefined || isActive !== undefined) {
    await prisma.user.update({
      where: { id: existing.userId },
      data: {
        ...(name ? { name } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
      },
    });
  }

  await logActivity(req, 'UPDATE', 'Faculty', `Updated faculty ${faculty.employeeId}`, faculty.departmentId);
  res.json({ success: true, data: withLegacyId(faculty) });
}

export async function deleteFaculty(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.faculty.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Faculty not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  await prisma.user.delete({ where: { id: existing.userId } });
  await logActivity(req, 'DELETE', 'Faculty', `Deleted faculty ${existing.employeeId}`, existing.departmentId);
  res.json({ success: true, message: 'Faculty deleted successfully.' });
}

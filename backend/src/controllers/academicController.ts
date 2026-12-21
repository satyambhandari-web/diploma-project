import { Request, Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess, resolveScopedDepartment } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';

export async function listSubjects(req: AuthRequest, res: Response): Promise<void> {
  const scopedDept = req.user
    ? resolveScopedDepartment(req, req.query.department as string | undefined)
    : (req.query.department as string | undefined);

  const subjects = await prisma.subject.findMany({
    where: {
      ...(scopedDept ? { departmentId: scopedDept } : {}),
      ...(req.query.semester ? { semester: Number(req.query.semester) } : {}),
    },
    include: {
      department: { select: { id: true, code: true, name: true } },
      faculty: { include: { user: { select: { name: true, email: true } } } },
    },
    orderBy: [{ semester: 'asc' }, { code: 'asc' }],
  });

  res.json({ success: true, data: subjects.map((s) => ({ ...withLegacyId(s), department: withLegacyId(s.department) })) });
}

export async function createSubject(req: AuthRequest, res: Response): Promise<void> {
  const targetDept = req.user?.role === 'super_admin' ? req.body.department : req.user?.department;
  if (!targetDept || !assertDepartmentAccess(req, targetDept)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  const subject = await prisma.subject.create({
    data: {
      code: String(req.body.code).toUpperCase(),
      name: req.body.name,
      departmentId: targetDept,
      semester: Number(req.body.semester),
      credits: Number(req.body.credits) || 4,
      description: req.body.description || '',
      createdById: req.user?.id,
      updatedById: req.user?.id,
    },
    include: { department: { select: { id: true, code: true, name: true } } },
  });
  await logActivity(req, 'CREATE', 'Subject', `Created subject ${subject.code}`, targetDept);
  res.status(201).json({ success: true, data: withLegacyId(subject) });
}

export async function updateSubject(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.subject.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Subject not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  const subject = await prisma.subject.update({
    where: { id: existing.id },
    data: { ...req.body, updatedById: req.user?.id },
  });
  res.json({ success: true, data: withLegacyId(subject) });
}

export async function deleteSubject(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.subject.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Subject not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  await prisma.subject.delete({ where: { id: existing.id } });
  res.json({ success: true, message: 'Subject deleted.' });
}

export async function listCourses(_req: Request, res: Response): Promise<void> {
  const courses = await prisma.course.findMany({
    include: { department: { select: { id: true, code: true, name: true } } },
    orderBy: { code: 'asc' },
  });
  res.json({ success: true, data: courses.map(withLegacyId) });
}

export async function listSyllabus(req: Request, res: Response): Promise<void> {
  const items = await prisma.syllabus.findMany({
    where: {
      ...(req.query.department ? { departmentId: String(req.query.department) } : {}),
      ...(req.query.semester ? { semester: Number(req.query.semester) } : {}),
    },
    include: {
      department: { select: { id: true, code: true, name: true } },
      subject: { select: { id: true, code: true, name: true } },
    },
    orderBy: { semester: 'asc' },
  });
  res.json({ success: true, data: items.map(withLegacyId) });
}

export async function listCalendar(_req: Request, res: Response): Promise<void> {
  const events = await prisma.academicCalendar.findMany({ orderBy: { startDate: 'asc' } });
  res.json({ success: true, data: events.map(withLegacyId) });
}

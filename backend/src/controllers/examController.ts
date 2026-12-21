import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess, resolveScopedDepartment } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';

export async function listExams(req: AuthRequest, res: Response): Promise<void> {
  const scopedDept = resolveScopedDepartment(req, req.query.department as string | undefined);
  const semester =
    req.user?.role === 'student' && req.user.semester && !req.query.semester
      ? req.user.semester
      : req.query.semester
      ? Number(req.query.semester)
      : undefined;

  const exams = await prisma.examTimetable.findMany({
    where: {
      ...(scopedDept ? { departmentId: scopedDept } : {}),
      ...(semester ? { semester } : {}),
      ...(req.query.term ? { term: String(req.query.term) } : {}),
    },
    include: {
      department: { select: { id: true, code: true, name: true } },
      subject: { select: { id: true, code: true, name: true } },
    },
    orderBy: { examDate: 'asc' },
  });

  res.json({ success: true, data: exams.map((e) => ({ ...withLegacyId(e), department: withLegacyId(e.department) })) });
}

export async function createExam(req: AuthRequest, res: Response): Promise<void> {
  const { examName, term, department, semester, subject, examDate, startTime, endTime, venue } = req.body;
  const targetDept = req.user?.role === 'super_admin' ? department : req.user?.department;
  if (!targetDept || !assertDepartmentAccess(req, targetDept)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }

  const exam = await prisma.examTimetable.create({
    data: {
      examName,
      term: term || 'Winter 2026-27',
      departmentId: targetDept,
      semester: Number(semester),
      subjectId: subject,
      examDate: new Date(examDate),
      startTime,
      endTime,
      venue: venue || 'Main Examination Hall',
      createdById: req.user!.id,
      updatedById: req.user!.id,
    },
    include: {
      department: { select: { id: true, code: true, name: true } },
      subject: { select: { id: true, code: true, name: true } },
    },
  });

  await prisma.notification.create({
    data: {
      departmentId: targetDept,
      semester: Number(semester),
      title: `Exam Scheduled: ${examName}`,
      message: `Exam on ${new Date(examDate).toLocaleDateString('en-IN')} (${startTime} - ${endTime}) at ${venue || 'Main Hall'}.`,
      type: 'exam',
      link: '/student/exams',
    },
  });

  await logActivity(req, 'CREATE', 'ExamTimetable', `Scheduled exam ${examName}`, targetDept);
  res.status(201).json({ success: true, data: withLegacyId(exam) });
}

export async function deleteExam(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.examTimetable.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Exam entry not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  await prisma.examTimetable.delete({ where: { id: existing.id } });
  res.json({ success: true, message: 'Exam entry deleted.' });
}

import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess, resolveScopedDepartment } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';

export async function listAssignments(req: AuthRequest, res: Response): Promise<void> {
  const scopedDept = resolveScopedDepartment(req, req.query.department as string | undefined);
  const semester =
    req.user?.role === 'student' && req.user.semester
      ? req.user.semester
      : req.query.semester
      ? Number(req.query.semester)
      : undefined;

  const assignments = await prisma.assignment.findMany({
    where: {
      ...(scopedDept ? { departmentId: scopedDept } : {}),
      ...(semester ? { semester } : {}),
    },
    include: {
      department: { select: { id: true, code: true, name: true } },
      subject: { select: { id: true, code: true, name: true } },
      createdBy: { select: { name: true } },
    },
    orderBy: { dueDate: 'asc' },
  });

  if (req.user?.role === 'student' && req.user.studentId) {
    const submissions = await prisma.assignmentSubmission.findMany({ where: { studentId: req.user.studentId } });
    const subMap = new Map(submissions.map((s) => [s.assignmentId, withLegacyId(s)]));
    res.json({
      success: true,
      data: assignments.map((a) => ({
        ...withLegacyId(a),
        department: withLegacyId(a.department),
        submission: subMap.get(a.id) || null,
      })),
    });
    return;
  }

  res.json({ success: true, data: assignments.map((a) => ({ ...withLegacyId(a), department: withLegacyId(a.department) })) });
}

export async function createAssignment(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, department, semester, subject, dueDate, maxMarks, allowLateSubmission } = req.body;
  const targetDept = req.user?.role === 'super_admin' ? department : req.user?.department;

  if (!targetDept || !assertDepartmentAccess(req, targetDept)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }

  const assignment = await prisma.assignment.create({
    data: {
      title,
      description,
      departmentId: targetDept,
      semester: Number(semester),
      subjectId: subject,
      dueDate: new Date(dueDate),
      maxMarks: Number(maxMarks) || 20,
      allowLateSubmission: Boolean(allowLateSubmission),
      attachmentUrl: req.file ? `/uploads/${req.file.filename}` : null,
      attachmentName: req.file?.originalname || null,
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
      title: `New Assignment: ${title}`,
      message: `Due on ${new Date(dueDate).toLocaleDateString('en-IN')}. Please submit before the deadline.`,
      type: 'assignment',
      link: '/student/assignments',
    },
  });

  await logActivity(req, 'CREATE', 'Assignment', `Created assignment ${title}`, targetDept);
  res.status(201).json({ success: true, data: withLegacyId(assignment) });
}

export async function submitAssignment(req: AuthRequest, res: Response): Promise<void> {
  if (req.user?.role !== 'student' || !req.user.studentId) {
    res.status(403).json({ success: false, message: 'Only students can submit assignments.' });
    return;
  }

  const assignment = await prisma.assignment.findUnique({ where: { id: req.params.id } });
  if (!assignment) {
    res.status(404).json({ success: false, message: 'Assignment not found.' });
    return;
  }

  const isLate = new Date() > assignment.dueDate;
  if (isLate && !assignment.allowLateSubmission) {
    res.status(400).json({ success: false, message: 'Submission deadline has passed. Late submissions are disabled.' });
    return;
  }

  const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl || '';
  const fileName = req.file ? req.file.originalname : req.body.fileName || 'submission.pdf';
  if (!fileUrl) {
    res.status(400).json({ success: false, message: 'Please attach your assignment file.' });
    return;
  }

  const submission = await prisma.assignmentSubmission.upsert({
    where: { assignmentId_studentId: { assignmentId: assignment.id, studentId: req.user.studentId } },
    create: {
      assignmentId: assignment.id,
      studentId: req.user.studentId,
      departmentId: assignment.departmentId,
      fileUrl,
      fileName,
      remarks: req.body.remarks || '',
      status: isLate ? 'late' : 'submitted',
    },
    update: {
      fileUrl,
      fileName,
      remarks: req.body.remarks || '',
      status: isLate ? 'late' : 'submitted',
      submittedAt: new Date(),
    },
  });

  res.status(201).json({ success: true, message: 'Assignment submitted successfully.', data: withLegacyId(submission) });
}

export async function listSubmissions(req: AuthRequest, res: Response): Promise<void> {
  const assignment = await prisma.assignment.findUnique({ where: { id: req.params.id } });
  if (!assignment) {
    res.status(404).json({ success: false, message: 'Assignment not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, assignment.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  const submissions = await prisma.assignmentSubmission.findMany({
    where: { assignmentId: assignment.id },
    include: { student: { include: { user: { select: { name: true, email: true } } } } },
    orderBy: { submittedAt: 'desc' },
  });
  res.json({ success: true, data: submissions.map(withLegacyId) });
}

export async function evaluateSubmission(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.assignmentSubmission.findUnique({ where: { id: req.params.submissionId } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Submission not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  const submission = await prisma.assignmentSubmission.update({
    where: { id: existing.id },
    data: {
      marks: Number(req.body.marks),
      feedback: req.body.feedback || '',
      status: 'evaluated',
      evaluatedById: req.user?.id,
      evaluatedAt: new Date(),
    },
  });
  res.json({ success: true, data: withLegacyId(submission) });
}

export async function deleteAssignment(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.assignment.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Assignment not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  await prisma.assignment.delete({ where: { id: existing.id } });
  res.json({ success: true, message: 'Assignment deleted.' });
}

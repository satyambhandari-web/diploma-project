import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess, resolveScopedDepartment } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';
import { MaterialCategory } from '@prisma/client';

export async function listMaterials(req: AuthRequest, res: Response): Promise<void> {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
  const search = String(req.query.search || '').trim();
  const scopedDept =
    req.user?.role === 'super_admin' || req.user?.role === 'student'
      ? (req.query.department as string | undefined) || undefined
      : resolveScopedDepartment(req, req.query.department as string | undefined);

  const where = {
    ...(scopedDept ? { departmentId: scopedDept } : {}),
    ...(req.query.semester ? { semester: Number(req.query.semester) } : {}),
    ...(req.query.subject ? { subjectId: String(req.query.subject) } : {}),
    ...(req.query.category ? { category: req.query.category as MaterialCategory } : {}),
    ...(search ? { title: { contains: search } } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.studyMaterial.findMany({
      where,
      include: {
        department: { select: { id: true, code: true, name: true } },
        subject: { select: { id: true, code: true, name: true } },
        uploadedBy: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.studyMaterial.count({ where }),
  ]);

  res.json({
    success: true,
    data: items.map((m) => ({ ...withLegacyId(m), department: withLegacyId(m.department) })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}

export async function uploadMaterial(req: AuthRequest, res: Response): Promise<void> {
  const { title, description, category, department, semester, subject } = req.body;
  const targetDept = req.user?.role === 'super_admin' ? department : req.user?.department;

  if (!targetDept || !assertDepartmentAccess(req, targetDept)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }

  const fileUrl = req.file ? `/uploads/${req.file.filename}` : req.body.fileUrl || '';
  const fileName = req.file ? req.file.originalname : req.body.fileName || `${title}.pdf`;
  if (!fileUrl) {
    res.status(400).json({ success: false, message: 'Please upload a file or provide a valid document URL.' });
    return;
  }

  const material = await prisma.studyMaterial.create({
    data: {
      title,
      description: description || '',
      category: (category as MaterialCategory) || 'lecture_notes',
      departmentId: targetDept,
      semester: Number(semester) || 1,
      subjectId: subject || null,
      fileUrl,
      fileName,
      fileType: req.file?.mimetype || 'application/pdf',
      fileSize: req.file?.size || 0,
      uploadedById: req.user!.id,
    },
    include: {
      department: { select: { id: true, code: true, name: true } },
      subject: { select: { id: true, code: true, name: true } },
    },
  });

  await logActivity(req, 'UPLOAD', 'StudyMaterial', `Uploaded ${material.title}`, targetDept);
  res.status(201).json({ success: true, data: withLegacyId(material) });
}

export async function deleteMaterial(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.studyMaterial.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Study material not found.' });
    return;
  }
  if (!assertDepartmentAccess(req, existing.departmentId)) {
    res.status(403).json({ success: false, message: 'Unauthorized department access.' });
    return;
  }
  await prisma.studyMaterial.delete({ where: { id: existing.id } });
  await logActivity(req, 'DELETE', 'StudyMaterial', `Deleted ${existing.title}`, existing.departmentId);
  res.json({ success: true, message: 'Study material deleted.' });
}

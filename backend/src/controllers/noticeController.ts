import { Request, Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest, assertDepartmentAccess } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';
import { NoticeCategory } from '@prisma/client';

export async function listPublicNotices(_req: Request, res: Response): Promise<void> {
  const notices = await prisma.notice.findMany({
    where: { isPublic: true },
    include: { department: { select: { id: true, code: true, name: true } }, publishedBy: { select: { name: true } } },
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    take: 20,
  });
  res.json({ success: true, data: notices.map(withLegacyId) });
}

export async function listNotices(req: AuthRequest, res: Response): Promise<void> {
  const scoped =
    req.user?.role !== 'super_admin' && req.user?.department
      ? { OR: [{ departmentId: null }, { departmentId: req.user.department }] }
      : {};
  const notices = await prisma.notice.findMany({
    where: scoped,
    include: { department: { select: { id: true, code: true, name: true } }, publishedBy: { select: { name: true } } },
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
  });
  res.json({ success: true, data: notices.map(withLegacyId) });
}

export async function createNotice(req: AuthRequest, res: Response): Promise<void> {
  const { title, content, category, department, isPublic, isPinned } = req.body;
  const targetDept = req.user?.role === 'super_admin' ? department || null : req.user?.department || null;

  const notice = await prisma.notice.create({
    data: {
      title,
      content,
      category: (category as NoticeCategory) || (targetDept ? 'department' : 'general'),
      departmentId: targetDept,
      isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
      isPinned: Boolean(isPinned),
      publishedById: req.user!.id,
    },
    include: { department: { select: { id: true, code: true, name: true } } },
  });

  await prisma.notification.create({
    data: {
      departmentId: targetDept,
      title: `Notice: ${title}`,
      message: String(content).slice(0, 140),
      type: 'notice',
      link: '/student/notifications',
    },
  });

  await logActivity(req, 'CREATE', 'Notice', `Published notice: ${title}`, targetDept || undefined);
  res.status(201).json({ success: true, data: withLegacyId(notice) });
}

export async function deleteNotice(req: AuthRequest, res: Response): Promise<void> {
  const existing = await prisma.notice.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    res.status(404).json({ success: false, message: 'Notice not found.' });
    return;
  }
  if (req.user?.role !== 'super_admin' && (!existing.departmentId || !assertDepartmentAccess(req, existing.departmentId))) {
    res.status(403).json({ success: false, message: 'Unauthorized.' });
    return;
  }
  await prisma.notice.delete({ where: { id: existing.id } });
  res.json({ success: true, message: 'Notice deleted.' });
}

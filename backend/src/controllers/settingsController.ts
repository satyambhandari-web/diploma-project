import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export async function getSettings(_req: AuthRequest, res: Response): Promise<void> {
  const settings = await prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
  res.json({ success: true, data: settings.map(withLegacyId) });
}

export async function upsertSetting(req: AuthRequest, res: Response): Promise<void> {
  const { key, value, description } = req.body;
  const setting = await prisma.systemSetting.upsert({
    where: { key },
    create: { key, value, description, updatedById: req.user?.id },
    update: { value, description, updatedById: req.user?.id },
  });
  res.json({ success: true, data: withLegacyId(setting) });
}

export async function getActivityLogs(req: AuthRequest, res: Response): Promise<void> {
  const logs = await prisma.activityLog.findMany({
    where: req.user?.role !== 'super_admin' && req.user?.department ? { departmentId: req.user.department } : {},
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ success: true, data: logs.map(withLegacyId) });
}

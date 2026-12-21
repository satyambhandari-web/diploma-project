import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export async function listNotifications(req: AuthRequest, res: Response): Promise<void> {
  const items = await prisma.notification.findMany({
    where: {
      OR: [
        { recipientId: req.user?.id },
        { departmentId: null },
        ...(req.user?.department ? [{ departmentId: req.user.department }] : []),
      ],
    },
    include: { reads: { where: { userId: req.user?.id } } },
    orderBy: { createdAt: 'desc' },
    take: 40,
  });

  const data = items.map((n) => ({
    ...withLegacyId(n),
    isRead: n.reads.length > 0,
  }));
  res.json({ success: true, data });
}

export async function markNotificationRead(req: AuthRequest, res: Response): Promise<void> {
  await prisma.notificationRead.upsert({
    where: { notificationId_userId: { notificationId: req.params.id, userId: req.user!.id } },
    create: { notificationId: req.params.id, userId: req.user!.id },
    update: {},
  });
  res.json({ success: true, message: 'Marked as read.' });
}

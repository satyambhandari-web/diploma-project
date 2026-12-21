import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export async function logActivity(
  req: AuthRequest,
  action: string,
  resource: string,
  details?: string,
  departmentId?: string
): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: req.user?.id || null,
        userName: req.user?.name || null,
        userRole: req.user?.role || null,
        departmentId: departmentId || req.user?.department || null,
        action,
        resource,
        details: details || null,
        ipAddress: req.ip || req.socket?.remoteAddress || null,
      },
    });
  } catch (err) {
    console.error('[ActivityLog] Failed:', (err as Error).message);
  }
}

import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { prisma } from '../config/db';
import { UserRole } from '@prisma/client';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  semester?: number;
  studentId?: string;
  enrollmentNo?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required. Please log in.' });
      return;
    }

    const decoded = verifyToken(token);
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { studentProfile: true },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ success: false, message: 'Account is inactive or not found.' });
      return;
    }
    if (user.role === 'student' && !user.isApproved) {
      res.status(403).json({ success: false, message: 'Your student account is pending admin approval.' });
      return;
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.studentProfile?.departmentId || user.departmentId || undefined,
      semester: user.studentProfile?.semester,
      studentId: user.studentProfile?.id,
      enrollmentNo: user.studentProfile?.enrollmentNo,
    };

    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

export function authorize(...roles: UserRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
      return;
    }
    next();
  };
}

export function resolveScopedDepartment(req: AuthRequest, requestedDeptId?: string): string | undefined {
  if (!req.user) return undefined;
  if (req.user.role === 'super_admin') return requestedDeptId || undefined;
  return req.user.department;
}

export function assertDepartmentAccess(req: AuthRequest, targetDepartmentId: string): boolean {
  if (!req.user) return false;
  if (req.user.role === 'super_admin') return true;
  return Boolean(req.user.department && req.user.department === targetDepartmentId);
}

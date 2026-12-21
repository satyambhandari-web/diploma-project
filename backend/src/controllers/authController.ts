import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma, withLegacyId } from '../config/db';
import { signToken } from '../utils/jwt';
import { AuthRequest } from '../middleware/auth';
import { logActivity } from '../utils/activityLogger';

const loginSchema = z.object({
  identifier: z.string().min(1, 'Email or Enrollment Number is required'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  phone: z.string().optional(),
  enrollmentNo: z.string().min(3),
  rollNo: z.string().optional(),
  departmentId: z.string().min(1),
  semester: z.coerce.number().min(1).max(6),
  academicYear: z.string().optional(),
});

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: parsed.error.errors[0].message });
    return;
  }

  const trimmed = parsed.data.identifier.trim();
  let user = await prisma.user.findUnique({
    where: { email: trimmed.toLowerCase() },
    include: { department: true, studentProfile: { include: { department: true } } },
  });

  if (!user) {
    const student = await prisma.student.findUnique({
      where: { enrollmentNo: trimmed.toUpperCase() },
      include: { user: { include: { department: true, studentProfile: { include: { department: true } } } } },
    });
    if (student) user = student.user;
  }

  if (!user) {
    res.status(401).json({ success: false, message: 'Invalid credentials.' });
    return;
  }
  if (!user.isActive) {
    res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact administration.' });
    return;
  }
  if (user.role === 'student' && !user.isApproved) {
    res.status(403).json({ success: false, message: 'Your registration is pending administrative approval.' });
    return;
  }

  const isMatch = await bcrypt.compare(parsed.data.password, user.password);
  if (!isMatch) {
    res.status(401).json({ success: false, message: 'Invalid credentials.' });
    return;
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });

  const token = signToken({
    id: user.id,
    role: user.role,
    department: user.departmentId || undefined,
  });

  await logActivity(req as AuthRequest, 'LOGIN', 'Auth', `User logged in: ${user.email}`, user.departmentId || undefined);

  res.json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department ? withLegacyId(user.department) : null,
      phone: user.phone,
      avatar: user.avatar,
      notificationPreferences: user.notificationPreferences,
      studentProfile: user.studentProfile
        ? { ...withLegacyId(user.studentProfile), department: withLegacyId(user.studentProfile.department) }
        : null,
    },
  });
}

export async function registerStudent(req: Request, res: Response): Promise<void> {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: parsed.error.errors[0].message });
    return;
  }
  const { name, email, password, phone, enrollmentNo, rollNo, departmentId, semester, academicYear } = parsed.data;

  const existingUser = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existingUser) {
    res.status(409).json({ success: false, message: 'Email is already registered.' });
    return;
  }
  const existingEnroll = await prisma.student.findUnique({ where: { enrollmentNo: enrollmentNo.toUpperCase() } });
  if (existingEnroll) {
    res.status(409).json({ success: false, message: 'Enrollment number is already registered.' });
    return;
  }

  const dept = await prisma.department.findUnique({ where: { id: departmentId } });
  if (!dept) {
    res.status(404).json({ success: false, message: 'Selected department does not exist.' });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'student',
      departmentId: dept.id,
      phone,
      isActive: true,
      isApproved: false,
      studentProfile: {
        create: {
          enrollmentNo: enrollmentNo.toUpperCase(),
          rollNo: rollNo || enrollmentNo.toUpperCase(),
          departmentId: dept.id,
          semester,
          academicYear: academicYear || '2026-27',
          status: 'pending',
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    message: 'Registration submitted successfully! Your account will be active once approved by your Department Admin or Super Admin.',
  });
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: req.user?.id },
    include: { department: true, studentProfile: { include: { department: true } } },
  });
  if (!user) {
    res.status(404).json({ success: false, message: 'User not found.' });
    return;
  }
  res.json({
    success: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department ? withLegacyId(user.department) : null,
      phone: user.phone,
      avatar: user.avatar,
      notificationPreferences: user.notificationPreferences,
      studentProfile: user.studentProfile
        ? { ...withLegacyId(user.studentProfile), department: withLegacyId(user.studentProfile.department) }
        : null,
    },
  });
}

export async function updateProfile(req: AuthRequest, res: Response): Promise<void> {
  const { name, phone, notificationPreferences } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user?.id },
    data: {
      ...(name ? { name } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(notificationPreferences ? { notificationPreferences } : {}),
      ...(req.file ? { avatar: `/uploads/${req.file.filename}` } : {}),
    },
  });
  res.json({ success: true, message: 'Profile updated successfully.', user });
}

export async function changePassword(req: AuthRequest, res: Response): Promise<void> {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
    return;
  }
  const user = await prisma.user.findUnique({ where: { id: req.user?.id } });
  if (!user) {
    res.status(404).json({ success: false, message: 'User not found.' });
    return;
  }
  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    return;
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(newPassword, 10) },
  });
  res.json({ success: true, message: 'Password changed successfully.' });
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const email = String(req.body.email || '').toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    res.json({ success: true, message: 'If that email exists, a password reset token has been generated.' });
    return;
  }
  const resetToken = crypto.randomBytes(20).toString('hex');
  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordToken: crypto.createHash('sha256').update(resetToken).digest('hex'),
      resetPasswordExpires: new Date(Date.now() + 30 * 60 * 1000),
    },
  });
  res.json({
    success: true,
    message: 'Password reset link generated.',
    ...(process.env.NODE_ENV !== 'production' ? { resetToken } : {}),
  });
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const { token, newPassword } = req.body;
  if (!token || !newPassword || newPassword.length < 6) {
    res.status(400).json({ success: false, message: 'Valid token and new password (min 6 chars) required.' });
    return;
  }
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await prisma.user.findFirst({
    where: { resetPasswordToken: hashedToken, resetPasswordExpires: { gt: new Date() } },
  });
  if (!user) {
    res.status(400).json({ success: false, message: 'Invalid or expired reset token.' });
    return;
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: await bcrypt.hash(newPassword, 10),
      resetPasswordToken: null,
      resetPasswordExpires: null,
    },
  });
  res.json({ success: true, message: 'Password has been reset successfully. You can now log in.' });
}

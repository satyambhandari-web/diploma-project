import { Request, Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { EnquiryStatus } from '@prisma/client';

export async function submitEnquiry(req: Request, res: Response): Promise<void> {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    res.status(400).json({ success: false, message: 'Please fill in all required fields.' });
    return;
  }
  const enquiry = await prisma.enquiry.create({ data: { name, email, phone, subject, message } });
  res.status(201).json({
    success: true,
    message: 'Your enquiry has been submitted. Our office will respond shortly.',
    data: withLegacyId(enquiry),
  });
}

export async function listEnquiries(_req: Request, res: Response): Promise<void> {
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: enquiries.map(withLegacyId) });
}

export async function updateEnquiry(req: Request, res: Response): Promise<void> {
  const enquiry = await prisma.enquiry.update({
    where: { id: req.params.id },
    data: {
      ...(req.body.status ? { status: req.body.status as EnquiryStatus } : {}),
      ...(req.body.adminNotes !== undefined ? { adminNotes: req.body.adminNotes } : {}),
    },
  });
  res.json({ success: true, data: withLegacyId(enquiry) });
}

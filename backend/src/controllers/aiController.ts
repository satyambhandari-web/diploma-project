import { Response } from 'express';
import { prisma, withLegacyId } from '../config/db';
import { askCollegeMate } from '../services/aiService';
import { AuthRequest } from '../middleware/auth';

export async function chatWithAI(req: AuthRequest, res: Response): Promise<void> {
  const { message, sessionId } = req.body;
  if (!message || !String(message).trim()) {
    res.status(400).json({ success: false, message: 'Please enter a question.' });
    return;
  }

  const trimmed = String(message).trim();
  const aiResult = await askCollegeMate(trimmed, req.user?.department, req.user?.semester);

  let session = sessionId
    ? await prisma.chatHistory.findFirst({ where: { id: sessionId, userId: req.user!.id } })
    : null;

  if (!session) {
    session = await prisma.chatHistory.create({
      data: {
        userId: req.user!.id,
        departmentId: req.user?.department || null,
        title: trimmed.slice(0, 50),
      },
    });
  }

  await prisma.chatMessage.createMany({
    data: [
      { sessionId: session.id, role: 'user', content: trimmed },
      { sessionId: session.id, role: 'assistant', content: aiResult.reply, sources: aiResult.sources },
    ],
  });

  res.json({
    success: true,
    data: {
      sessionId: session.id,
      reply: aiResult.reply,
      sources: aiResult.sources,
      mode: aiResult.mode,
    },
  });
}

export async function getChatHistory(req: AuthRequest, res: Response): Promise<void> {
  const sessions = await prisma.chatHistory.findMany({
    where: { userId: req.user!.id },
    include: { messages: { orderBy: { timestamp: 'asc' } } },
    orderBy: { updatedAt: 'desc' },
    take: 15,
  });
  res.json({ success: true, data: sessions.map(withLegacyId) });
}

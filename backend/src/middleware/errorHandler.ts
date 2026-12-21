import { Request, Response, NextFunction } from 'express';

export function errorHandler(
  err: Error & { statusCode?: number; code?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[Error]', err.message);

  // Prisma unique constraint error
  if (err.code === 'P2002') {
    res.status(409).json({ success: false, message: 'A record with that unique value already exists.' });
    return;
  }
  if (err.code === 'P2025') {
    res.status(404).json({ success: false, message: 'Requested record not found.' });
    return;
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : err.message,
  });
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
}

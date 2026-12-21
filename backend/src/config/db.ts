import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

export async function connectDB(): Promise<void> {
  try {
    await prisma.$connect();
    console.log('[DB] Connected to MySQL via Prisma ORM');
  } catch (err) {
    console.error('[DB] MySQL connection error:', (err as Error).message);
    process.exit(1);
  }
}

/**
 * Helper to include `_id` alongside `id` so existing frontend components
 * continue working seamlessly with zero breaking changes.
 */
export function withLegacyId<T extends { id: string }>(record: T): T & { _id: string } {
  return { ...record, _id: record.id };
}

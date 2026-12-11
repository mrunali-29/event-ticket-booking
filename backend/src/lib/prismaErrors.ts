import { Prisma } from '../generated/prisma/client';

/** Prisma error codes this app maps to HTTP answers. */
export const UNIQUE_VIOLATION = 'P2002';
export const FOREIGN_KEY_VIOLATION = 'P2003';

/** True when `error` is a Prisma known-request error with this code. */
export function isPrismaError(error: unknown, code: string): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

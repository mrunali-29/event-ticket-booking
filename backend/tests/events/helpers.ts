import bcrypt from 'bcryptjs';
import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

/** Creates a user with the given role and returns a bearer token for it. */
export async function tokenFor(role: 'USER' | 'ADMIN'): Promise<string> {
  const email = `${role.toLowerCase()}@example.com`;
  await prisma.user.create({
    data: { name: role, email, role, passwordHash: await bcrypt.hash('secret123', 4) },
  });
  const response = await request(app).post('/api/auth/login').send({ email, password: 'secret123' });
  return `Bearer ${response.body.token}`;
}

/** A date `days` from now (negative for the past), as an ISO string. */
export function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

/** A valid create/update body; override fields per test. */
export function eventInput(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    eventCode: 'EVT-001',
    name: 'Rock Night',
    venue: 'Pune Arena',
    category: 'CONCERT',
    dateTime: daysFromNow(30),
    ticketPrice: 150000,
    seatsAvailable: 200,
    ...overrides,
  };
}

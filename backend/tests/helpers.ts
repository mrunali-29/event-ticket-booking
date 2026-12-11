import bcrypt from 'bcryptjs';
import type { Event } from '../src/generated/prisma/client';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/lib/prisma';

/** Creates a user with the given role and logs in; returns the bearer header and user id. */
export async function loginAs(
  role: 'USER' | 'ADMIN',
  email = `${role.toLowerCase()}@example.com`,
): Promise<{ token: string; userId: string }> {
  const user = await prisma.user.create({
    data: { name: role, email, role, passwordHash: await bcrypt.hash('secret123', 4) },
  });
  const response = await request(app).post('/api/auth/login').send({ email, password: 'secret123' });
  return { token: `Bearer ${response.body.token}`, userId: user.id };
}

/** Creates a user with the given role and returns a bearer header for it. */
export async function tokenFor(role: 'USER' | 'ADMIN', email?: string): Promise<string> {
  return (await loginAs(role, email)).token;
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

/** Inserts an event straight into the database (bypassing the API, e.g. for past events). */
export function insertEvent(overrides: Partial<Omit<Event, 'id' | 'createdAt'>> = {}): Promise<Event> {
  return prisma.event.create({
    data: {
      eventCode: 'EVT-001',
      name: 'Rock Night',
      venue: 'Pune Arena',
      category: 'CONCERT',
      dateTime: new Date(daysFromNow(30)),
      ticketPrice: 150000,
      seatsAvailable: 200,
      ...overrides,
      totalSeats: overrides.totalSeats ?? overrides.seatsAvailable ?? 200,
    },
  });
}

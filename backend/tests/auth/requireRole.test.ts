import bcrypt from 'bcryptjs';
import express from 'express';
import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { authenticate } from '../../src/middleware/authenticate';
import { errorHandler } from '../../src/middleware/errorHandler';
import { requireRole } from '../../src/middleware/requireRole';

/**
 * A throwaway app with one admin-only route. The real admin routes (events)
 * arrive in later steps; this checks the guard itself without inventing one.
 */
const guarded = express();
guarded.get('/admin-only', authenticate, requireRole('ADMIN'), (_req, res) => {
  res.status(200).json({ ok: true });
});
guarded.use(errorHandler);

async function tokenFor(role: 'USER' | 'ADMIN'): Promise<string> {
  const email = `${role.toLowerCase()}@example.com`;
  await prisma.user.create({
    data: { name: role, email, role, passwordHash: await bcrypt.hash('secret123', 4) },
  });
  const response = await request(app).post('/api/auth/login').send({ email, password: 'secret123' });
  return response.body.token;
}

describe('requireRole("ADMIN")', () => {
  it('returns 403 for a logged-in USER', async () => {
    const token = await tokenFor('USER');

    const response = await request(guarded).get('/admin-only').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Admin access required' });
  });

  it('lets an ADMIN through', async () => {
    const token = await tokenFor('ADMIN');

    const response = await request(guarded).get('/admin-only').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
  });

  it('still returns 401 when there is no token', async () => {
    const response = await request(guarded).get('/admin-only');

    expect(response.status).toBe(401);
  });
});

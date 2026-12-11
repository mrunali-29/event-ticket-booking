import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { adminFromEnv, seedAdmin } from '../../src/seed/seedAdmin';

const admin = { name: 'Site Admin', email: 'admin@example.com', password: 'admin-pass-123' };

describe('seedAdmin', () => {
  it('creates an ADMIN with a hashed password who can log in', async () => {
    await seedAdmin(admin);

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: admin.email } });
    expect(stored.role).toBe('ADMIN');
    expect(stored.passwordHash).not.toContain(admin.password);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: admin.email, password: admin.password });
    expect(login.status).toBe(200);
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(me.body.role).toBe('ADMIN');
  });

  it('is safe to run twice: still exactly one admin', async () => {
    await seedAdmin(admin);
    await seedAdmin(admin);

    expect(await prisma.user.count({ where: { email: admin.email } })).toBe(1);
  });

  it('reads the admin from ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD', () => {
    expect(
      adminFromEnv({ ADMIN_NAME: 'A', ADMIN_EMAIL: 'a@example.com', ADMIN_PASSWORD: 'long-enough' }),
    ).toEqual({ name: 'A', email: 'a@example.com', password: 'long-enough' });
  });

  it.each(['ADMIN_EMAIL', 'ADMIN_PASSWORD'])('refuses to seed when %s is missing', (key) => {
    const env: Record<string, string | undefined> = {
      ADMIN_NAME: 'A',
      ADMIN_EMAIL: 'a@example.com',
      ADMIN_PASSWORD: 'long-enough',
      [key]: undefined,
    };

    expect(() => adminFromEnv(env)).toThrow(`${key} is required`);
  });
});

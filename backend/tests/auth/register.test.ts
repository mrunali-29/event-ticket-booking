import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

const validUser = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  password: 'secret123',
};

describe('POST /api/auth/register', () => {
  it('creates a user and returns 201 without the password hash', async () => {
    const response = await request(app).post('/api/auth/register').send(validUser);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      name: 'Asha Rao',
      email: 'asha@example.com',
      role: 'USER',
      createdAt: expect.any(String),
    });
    expect(response.body).not.toHaveProperty('passwordHash');
    expect(await prisma.user.count({ where: { email: validUser.email } })).toBe(1);
  });

  it('stores a bcrypt hash, never the plain password', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const stored = await prisma.user.findUniqueOrThrow({ where: { email: validUser.email } });
    expect(stored.passwordHash).not.toBe(validUser.password);
    expect(stored.passwordHash).not.toContain(validUser.password);
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$\d{2}\$.{53}$/);
  });

  it('returns 409 when the email is already registered', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, name: 'Someone Else' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'Email is already registered' });
    expect(await prisma.user.count()).toBe(1);
  });

  it('always creates a USER, ignoring any role sent in the body', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'ADMIN' });

    expect(response.status).toBe(201);
    expect(response.body.role).toBe('USER');
    const stored = await prisma.user.findUniqueOrThrow({ where: { email: validUser.email } });
    expect(stored.role).toBe('USER');
  });

  it.each([
    ['name is missing', { name: undefined }, 'Name is required'],
    ['name is blank', { name: '   ' }, 'Name is required'],
    ['email is missing', { email: undefined }, 'A valid email is required'],
    ['email is malformed', { email: 'not-an-email' }, 'A valid email is required'],
    ['password is missing', { password: undefined }, 'Password must be at least 8 characters'],
    ['password is too short', { password: 'short7!' }, 'Password must be at least 8 characters'],
  ])('returns 400 when %s', async (_case, override, message) => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, ...override });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message });
    expect(await prisma.user.count()).toBe(0);
  });
});

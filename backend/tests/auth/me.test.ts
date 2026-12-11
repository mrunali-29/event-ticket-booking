import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';

const credentials = { email: 'asha@example.com', password: 'secret123' };

async function registerAndLogin(): Promise<{ userId: string; token: string }> {
  const registered = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Asha Rao', ...credentials });
  const loggedIn = await request(app).post('/api/auth/login').send(credentials);
  return { userId: registered.body.id, token: loggedIn.body.token };
}

describe('GET /api/auth/me (protected)', () => {
  it('returns 200 with the current user for a valid token', async () => {
    const { userId, token } = await registerAndLogin();

    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: userId,
      name: 'Asha Rao',
      email: credentials.email,
      role: 'USER',
      createdAt: expect.any(String),
    });
  });

  it('returns 401 without an Authorization header', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Authentication required' });
  });

  it.each([
    ['is not a JWT', () => 'not-a-jwt'],
    ['is signed with another secret', () => jwt.sign({ role: 'USER' }, 'other-secret', { subject: 'x' })],
    [
      'has expired',
      () => jwt.sign({ role: 'USER', exp: Math.floor(Date.now() / 1000) - 60 }, 'test-jwt-secret', { subject: 'x' }),
    ],
  ])('returns 401 when the bearer token %s', async (_case, makeToken) => {
    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${makeToken()}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Invalid or expired token' });
  });
});

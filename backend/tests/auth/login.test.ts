import request from 'supertest';
import { app } from '../../src/app';

const credentials = { email: 'asha@example.com', password: 'secret123' };

/** Reads a JWT's payload without verifying it (verification is covered by the protected-route tests). */
function decodeJwtPayload(token: string): Record<string, unknown> {
  const [, payload] = token.split('.');
  return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
}

describe('POST /api/auth/login', () => {
  let userId: string;

  beforeEach(async () => {
    const registered = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Asha Rao', ...credentials });
    userId = registered.body.id;
  });

  it('returns 200 with a JWT carrying the user id and role', async () => {
    const response = await request(app).post('/api/auth/login').send(credentials);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ token: expect.any(String) });
    expect(response.body.token.split('.')).toHaveLength(3);
    expect(decodeJwtPayload(response.body.token)).toMatchObject({
      sub: userId,
      role: 'USER',
      exp: expect.any(Number),
    });
  });

  // Same message for both cases, so the response never reveals which emails are registered.
  it.each([
    ['the password is wrong', { ...credentials, password: 'wrong-password' }],
    ['the email is not registered', { ...credentials, email: 'nobody@example.com' }],
    ['the body is empty', {}],
  ])('returns 401 when %s', async (_case, body) => {
    const response = await request(app).post('/api/auth/login').send(body);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Invalid email or password' });
  });
});

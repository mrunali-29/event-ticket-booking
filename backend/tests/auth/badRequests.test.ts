import request from 'supertest';
import { app } from '../../src/app';

const postRaw = (path: string, body: string) =>
  request(app).post(path).set('Content-Type', 'application/json').send(body);

describe('bad requests are the client\'s fault, not a server error', () => {
  it('answers 401 to a login with no body', async () => {
    const response = await request(app).post('/api/auth/login');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Invalid email or password' });
  });

  it('answers 400 to a body that is not valid JSON', async () => {
    const response = await postRaw('/api/auth/login', '{"email":');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Request body is not valid JSON' });
  });

  it('answers 413 to a body that is too large', async () => {
    const response = await postRaw('/api/auth/register', JSON.stringify({ name: 'a'.repeat(200_000) }));

    expect(response.status).toBe(413);
    expect(response.body).toEqual({ message: 'Request body is too large' });
  });
});

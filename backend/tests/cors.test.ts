import request from 'supertest';
import { app } from '../src/app';

const FRONTEND = 'http://localhost:5180';

describe('CORS', () => {
  it('answers a preflight from the frontend origin without needing a token', async () => {
    const response = await request(app)
      .options('/api/events')
      .set('Origin', FRONTEND)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'authorization,content-type');

    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND);
    expect(response.headers['access-control-allow-headers']).toMatch(/authorization/i);
  });

  it('lets the frontend origin read responses, errors included', async () => {
    const response = await request(app).get('/api/events').set('Origin', FRONTEND);

    expect(response.status).toBe(401);
    expect(response.headers['access-control-allow-origin']).toBe(FRONTEND);
  });

  it('does not allow any other origin', async () => {
    const response = await request(app).get('/api/health').set('Origin', 'http://evil.example');

    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});

import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventInput, tokenFor } from '../helpers';

/** Admin-only event routes: a USER gets 403 and nothing changes. */
describe('event write routes as a USER', () => {
  let userToken: string;
  let eventId: string;

  beforeEach(async () => {
    const adminToken = await tokenFor('ADMIN');
    userToken = await tokenFor('USER');
    const created = await request(app).post('/api/events').set('Authorization', adminToken).send(eventInput());
    eventId = created.body.id;
  });

  it('returns 403 on create', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', userToken)
      .send(eventInput({ eventCode: 'EVT-USER' }));

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Admin access required' });
    expect(await prisma.event.count()).toBe(1);
  });

  it('returns 403 on update', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', userToken)
      .send(eventInput({ name: 'Hijacked' }));

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Admin access required' });
    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(unchanged.name).toBe('Rock Night');
  });

  it('returns 403 on delete', async () => {
    const response = await request(app).delete(`/api/events/${eventId}`).set('Authorization', userToken);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Admin access required' });
    expect(await prisma.event.count()).toBe(1);
  });
});

describe('event routes without a token', () => {
  it.each([
    ['POST', '/api/events'],
    ['PUT', '/api/events/some-id'],
    ['DELETE', '/api/events/some-id'],
  ])('%s %s returns 401', async (method, path) => {
    const response = await request(app)[method.toLowerCase() as 'post' | 'put' | 'delete'](path).send(eventInput());

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: 'Authentication required' });
  });
});

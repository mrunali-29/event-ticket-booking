import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventInput, tokenFor } from '../helpers';

describe('DELETE /api/events/:id', () => {
  let adminToken: string;
  let eventId: string;

  beforeEach(async () => {
    adminToken = await tokenFor('ADMIN');
    const created = await request(app).post('/api/events').set('Authorization', adminToken).send(eventInput());
    eventId = created.body.id;
  });

  it('lets an admin delete an event and returns 204', async () => {
    const response = await request(app).delete(`/api/events/${eventId}`).set('Authorization', adminToken);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});
    expect(await prisma.event.count()).toBe(0);
  });

  it.each([
    ['an id that does not exist', '6f1c1a52-0000-4000-8000-000000000000'],
    ['an id that is not a uuid', 'not-a-real-id'],
  ])('returns 404 for %s', async (_case, id) => {
    const response = await request(app).delete(`/api/events/${id}`).set('Authorization', adminToken);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Event not found' });
    expect(await prisma.event.count()).toBe(1);
  });

  it('returns 409 when the event has bookings, and keeps it', async () => {
    const userToken = await tokenFor('USER');
    await request(app).post(`/api/events/${eventId}/book`).set('Authorization', userToken).send({ tickets: 2 }).expect(201);

    const response = await request(app).delete(`/api/events/${eventId}`).set('Authorization', adminToken);

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'Cannot delete an event that has bookings' });
    expect(await prisma.event.count()).toBe(1);
    expect(await prisma.booking.count()).toBe(1);
  });
});

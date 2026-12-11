import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventInput, tokenFor } from './helpers';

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

  // The 409 case (an event with bookings can't be deleted) is written in
  // Step 9, when bookings exist.
});

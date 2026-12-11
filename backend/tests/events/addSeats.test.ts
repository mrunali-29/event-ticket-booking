import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { insertEvent, tokenFor } from '../helpers';

describe('POST /api/events/:id/add-seats', () => {
  let adminToken: string;
  let eventId: string;

  beforeEach(async () => {
    adminToken = await tokenFor('ADMIN');
    eventId = (await insertEvent({ seatsAvailable: 10 })).id;
  });

  function addSeats(body: unknown, token = adminToken, id = eventId) {
    return request(app).post(`/api/events/${id}/add-seats`).set('Authorization', token).send(body as object);
  }

  async function seatsLeft(): Promise<number> {
    return (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;
  }

  it('lets an admin add seats: 200 with the event, seats go up by n', async () => {
    const response = await addSeats({ seats: 5 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: eventId, seatsAvailable: 15 });
    expect(await seatsLeft()).toBe(15);
  });
});

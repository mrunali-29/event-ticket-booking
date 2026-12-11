import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { insertEvent, loginAs } from '../helpers';

describe('POST /api/events/:id/book', () => {
  let userToken: string;
  let userId: string;
  let eventId: string;

  beforeEach(async () => {
    ({ token: userToken, userId } = await loginAs('USER'));
    eventId = (await insertEvent({ ticketPrice: 150000, seatsAvailable: 10 })).id;
  });

  function book(body: unknown, id = eventId) {
    return request(app).post(`/api/events/${id}/book`).set('Authorization', userToken).send(body as object);
  }

  async function seatsLeft(): Promise<number> {
    return (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;
  }

  it('books tickets, returns 201 and takes the seats', async () => {
    const response = await book({ tickets: 3 });

    expect(response.status).toBe(201);
    expect(await seatsLeft()).toBe(7);
  });
});

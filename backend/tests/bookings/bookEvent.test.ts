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

  it('stores a CONFIRMED booking for the user and event and returns it', async () => {
    const before = Date.now();

    const response = await book({ tickets: 2 });

    const expected = {
      id: expect.any(String),
      userId,
      eventId,
      tickets: 2,
      totalPrice: 300000,
      status: 'CONFIRMED',
      bookedAt: expect.any(String),
    };
    expect(response.body).toEqual(expected);
    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: response.body.id } });
    expect(stored).toMatchObject({ userId, eventId, tickets: 2, totalPrice: 300000, status: 'CONFIRMED' });
    expect(stored.bookedAt.getTime()).toBeGreaterThanOrEqual(before - 1000);
  });
});

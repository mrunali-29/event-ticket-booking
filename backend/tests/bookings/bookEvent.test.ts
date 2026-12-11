import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { daysFromNow, eventInput, insertEvent, loginAs, tokenFor } from '../helpers';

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

  it('keeps the total from booking time when the event price changes later', async () => {
    const booked = await book({ tickets: 4 });
    expect(booked.body.totalPrice).toBe(600000);

    const adminToken = await tokenFor('ADMIN');
    const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminToken)
      .send(eventInput({ eventCode: event.eventCode, dateTime: event.dateTime.toISOString(), ticketPrice: 999900 }))
      .expect(200);

    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: booked.body.id } });
    expect(stored.totalPrice).toBe(600000);
  });

  it.each([
    ['0', 0],
    ['-1', -1],
    ['2.5', 2.5],
    ['the string "2"', '2'],
    ['null', null],
    ['missing', undefined],
  ])('returns 400 when tickets is %s and leaves the seats alone', async (_case, tickets) => {
    const response = await book({ tickets });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'tickets must be a whole number of at least 1' });
    expect(await seatsLeft()).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('returns 409 when asking for more tickets than seats left, and leaves the seats alone', async () => {
    const response = await book({ tickets: 11 });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'Not enough seats available' });
    expect(await seatsLeft()).toBe(10);
    expect(await prisma.booking.count()).toBe(0);
  });

  it('allows booking exactly the seats that are left', async () => {
    const response = await book({ tickets: 10 });

    expect(response.status).toBe(201);
    expect(await seatsLeft()).toBe(0);
  });

  it('returns 400 for an event that has already started', async () => {
    const past = await insertEvent({ eventCode: 'PAST', dateTime: new Date(daysFromNow(-1)), seatsAvailable: 10 });

    const response = await book({ tickets: 1 }, past.id);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'This event has already started' });
    expect(await prisma.booking.count()).toBe(0);
  });

  it.each([
    ['an id that does not exist', '6f1c1a52-0000-4000-8000-000000000000'],
    ['an id that is not a uuid', 'not-a-real-id'],
  ])('returns 404 for %s', async (_case, id) => {
    const response = await book({ tickets: 1 }, id);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Event not found' });
  });

  it('returns 400 when the total would not fit the price column, and leaves the seats alone', async () => {
    // Rs 10,000 x 3,000 tickets = 3,000,000,000 paise, above the INTEGER limit.
    const big = await insertEvent({ eventCode: 'BIG', ticketPrice: 1_000_000, seatsAvailable: 5000 });

    const response = await book({ tickets: 3000 }, big.id);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Booking total is too large; book fewer tickets' });
    expect((await prisma.event.findUniqueOrThrow({ where: { id: big.id } })).seatsAvailable).toBe(5000);
  });
});

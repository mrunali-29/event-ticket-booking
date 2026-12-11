import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { daysFromNow, insertEvent, loginAs } from '../helpers';

describe('POST /api/bookings/:id/cancel', () => {
  let ownerToken: string;
  let eventId: string;
  let bookingId: string;

  beforeEach(async () => {
    ownerToken = (await loginAs('USER', 'owner@example.com')).token;
    eventId = (await insertEvent({ seatsAvailable: 10 })).id;
    const booked = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set('Authorization', ownerToken)
      .send({ tickets: 3 })
      .expect(201);
    bookingId = booked.body.id;
  });

  function cancel(token = ownerToken, id = bookingId) {
    return request(app).post(`/api/bookings/${id}/cancel`).set('Authorization', token);
  }

  async function seatsLeft(): Promise<number> {
    return (await prisma.event.findUniqueOrThrow({ where: { id: eventId } })).seatsAvailable;
  }

  it('lets the owner cancel: 200, status CANCELLED and the tickets go back to the seats', async () => {
    expect(await seatsLeft()).toBe(7);

    const response = await cancel();

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: bookingId, status: 'CANCELLED', tickets: 3 });
    const stored = await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } });
    expect(stored.status).toBe('CANCELLED');
    expect(await seatsLeft()).toBe(10);
  });

  it.each([
    ['another user', 'USER' as const],
    ['an admin', 'ADMIN' as const],
  ])('returns 403 when %s cancels, and changes nothing', async (_case, role) => {
    const { token } = await loginAs(role, `someone-${role.toLowerCase()}@example.com`);

    const response = await cancel(token);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'You can only cancel your own bookings' });
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } })).status).toBe('CONFIRMED');
    expect(await seatsLeft()).toBe(7);
  });

  it('returns 409 when the booking is already cancelled, and refunds the seats only once', async () => {
    await cancel().expect(200);

    const response = await cancel();

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'This booking is already cancelled' });
    expect(await seatsLeft()).toBe(10);
  });

  it('refunds the seats only once when the same booking is cancelled twice at the same moment', async () => {
    const statuses = (await Promise.all([cancel(), cancel(), cancel()])).map((r) => r.status).sort();

    expect(statuses).toEqual([200, 409, 409]);
    expect(await seatsLeft()).toBe(10);
  });

  it('returns 400 once the event has started, and keeps the booking', async () => {
    await prisma.event.update({ where: { id: eventId }, data: { dateTime: new Date(daysFromNow(-1)) } });

    const response = await cancel();

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Cannot cancel after the event has started' });
    expect((await prisma.booking.findUniqueOrThrow({ where: { id: bookingId } })).status).toBe('CONFIRMED');
    expect(await seatsLeft()).toBe(7);
  });

  it.each([
    ['an id that does not exist', '6f1c1a52-0000-4000-8000-000000000000'],
    ['an id that is not a uuid', 'not-a-real-id'],
  ])('returns 404 for %s', async (_case, id) => {
    const response = await cancel(ownerToken, id);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Booking not found' });
  });
});

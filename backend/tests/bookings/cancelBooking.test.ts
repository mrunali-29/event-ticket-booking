import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { insertEvent, loginAs } from '../helpers';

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
});

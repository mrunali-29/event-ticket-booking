import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { insertEvent, loginAs } from '../helpers';

describe('GET /api/bookings/me', () => {
  it("returns only the logged-in user's bookings, newest first, with event details", async () => {
    const me = await loginAs('USER', 'me@example.com');
    const other = await loginAs('USER', 'other@example.com');
    const rock = await insertEvent({ eventCode: 'ROCK', name: 'Rock Night' });
    const jazz = await insertEvent({ eventCode: 'JAZZ', name: 'Jazz Evening', ticketPrice: 50000 });
    // bookedAt is set explicitly so the order doesn't depend on timing.
    const older = await prisma.booking.create({
      data: { userId: me.userId, eventId: rock.id, tickets: 1, totalPrice: 150000, bookedAt: new Date('2026-12-01T10:00:00Z') },
    });
    const newer = await prisma.booking.create({
      data: { userId: me.userId, eventId: jazz.id, tickets: 2, totalPrice: 100000, bookedAt: new Date('2026-12-05T10:00:00Z') },
    });
    await prisma.booking.create({ data: { userId: other.userId, eventId: rock.id, tickets: 3, totalPrice: 450000 } });

    const response = await request(app).get('/api/bookings/me').set('Authorization', me.token);

    expect(response.status).toBe(200);
    expect(response.body.map((b: { id: string }) => b.id)).toEqual([newer.id, older.id]);
    expect(response.body[0]).toEqual({
      id: newer.id,
      userId: me.userId,
      eventId: jazz.id,
      tickets: 2,
      totalPrice: 100000,
      status: 'CONFIRMED',
      bookedAt: '2026-12-05T10:00:00.000Z',
      event: {
        id: jazz.id,
        eventCode: 'JAZZ',
        name: 'Jazz Evening',
        venue: jazz.venue,
        category: jazz.category,
        dateTime: jazz.dateTime.toISOString(),
        ticketPrice: 50000,
        seatsAvailable: jazz.seatsAvailable,
        totalSeats: jazz.totalSeats,
        createdAt: jazz.createdAt.toISOString(),
      },
    });
  });

  it('returns an empty list for a user with no bookings', async () => {
    const { token } = await loginAs('USER');

    const response = await request(app).get('/api/bookings/me').set('Authorization', token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/api/bookings/me');

    expect(response.status).toBe(401);
  });
});

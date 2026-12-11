import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { insertEvent, tokenFor } from '../helpers';

const BUYERS = 10;

describe('concurrent bookings for the last seat', () => {
  it('lets exactly one succeed and never takes seats below 0', async () => {
    const event = await insertEvent({ seatsAvailable: 1 });
    const tokens = await Promise.all(
      Array.from({ length: BUYERS }, (_, i) => tokenFor('USER', `buyer${i}@example.com`)),
    );

    // Fire every request at once; each one has its own connection from the pool.
    const responses = await Promise.all(
      tokens.map((token) =>
        request(app).post(`/api/events/${event.id}/book`).set('Authorization', token).send({ tickets: 1 }),
      ),
    );

    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([201, ...Array(BUYERS - 1).fill(409)]);
    const after = await prisma.event.findUniqueOrThrow({ where: { id: event.id } });
    expect(after.seatsAvailable).toBe(0);
    expect(await prisma.booking.count()).toBe(1);
  });
});

import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventInput, insertEvent, loginAs, tokenFor } from '../helpers';

/** totalSeats is the event's capacity: what "seats left" is a share of. */
describe('totalSeats', () => {
  const stored = (id: string) => prisma.event.findUniqueOrThrow({ where: { id } });

  it('starts equal to the seats the event was created with', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', await tokenFor('ADMIN'))
      .send(eventInput({ seatsAvailable: 200, totalSeats: 9999 }));

    expect(response.body).toMatchObject({ seatsAvailable: 200, totalSeats: 200 });
  });

  it('does not change when tickets are booked or cancelled', async () => {
    const { token } = await loginAs('USER');
    const event = await insertEvent({ seatsAvailable: 10 });

    const booking = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', token).send({ tickets: 4 });
    expect(await stored(event.id)).toMatchObject({ seatsAvailable: 6, totalSeats: 10 });

    await request(app).post(`/api/bookings/${booking.body.id}/cancel`).set('Authorization', token);
    expect(await stored(event.id)).toMatchObject({ seatsAvailable: 10, totalSeats: 10 });
  });

  it('grows with the seats an admin adds', async () => {
    const event = await insertEvent({ seatsAvailable: 3, totalSeats: 100 });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', await tokenFor('ADMIN'))
      .send({ seats: 50 });

    expect(response.body).toMatchObject({ seatsAvailable: 53, totalSeats: 150 });
  });
});

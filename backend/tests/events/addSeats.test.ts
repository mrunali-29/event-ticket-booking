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

  it.each([
    ['0', 0],
    ['-3', -3],
    ['1.5', 1.5],
    ['the string "5"', '5'],
    ['null', null],
    ['missing', undefined],
  ])('returns 400 when seats is %s, and leaves the seats alone', async (_case, seats) => {
    const response = await addSeats({ seats });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'seats must be a whole number of at least 1' });
    expect(await seatsLeft()).toBe(10);
  });

  it('returns 400 when the new total would not fit the seats column', async () => {
    const response = await addSeats({ seats: 2_147_483_640 });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message: 'Too many seats for one event' });
    expect(await seatsLeft()).toBe(10);
  });

  it('returns 403 for a USER, and leaves the seats alone', async () => {
    const userToken = await tokenFor('USER');

    const response = await addSeats({ seats: 5 }, userToken);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({ message: 'Admin access required' });
    expect(await seatsLeft()).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const response = await addSeats({ seats: 5 }, adminToken, '6f1c1a52-0000-4000-8000-000000000000');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Event not found' });
  });
});

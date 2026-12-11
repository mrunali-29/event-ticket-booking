import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventInput, tokenFor } from './helpers';

describe('POST /api/events', () => {
  let adminToken: string;

  beforeEach(async () => {
    adminToken = await tokenFor('ADMIN');
  });

  it('lets an admin create an event and returns 201 with it', async () => {
    const input = eventInput();

    const response = await request(app).post('/api/events').set('Authorization', adminToken).send(input);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      eventCode: 'EVT-001',
      name: 'Rock Night',
      venue: 'Pune Arena',
      category: 'CONCERT',
      dateTime: input.dateTime,
      ticketPrice: 150000,
      seatsAvailable: 200,
      createdAt: expect.any(String),
    });
    expect(await prisma.event.count()).toBe(1);
  });

  it('returns 409 with a clear message when the eventCode is already taken', async () => {
    await request(app).post('/api/events').set('Authorization', adminToken).send(eventInput());

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminToken)
      .send(eventInput({ name: 'Another Show' }));

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'An event with code EVT-001 already exists' });
    expect(await prisma.event.count()).toBe(1);
  });
});

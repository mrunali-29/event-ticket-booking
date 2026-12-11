import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { daysFromNow, eventInput, tokenFor } from '../helpers';

describe('PUT /api/events/:id', () => {
  let adminToken: string;
  let eventId: string;

  beforeEach(async () => {
    adminToken = await tokenFor('ADMIN');
    const created = await request(app).post('/api/events').set('Authorization', adminToken).send(eventInput());
    eventId = created.body.id;
  });

  it('lets an admin update an event and returns 200 with the new values', async () => {
    const changes = eventInput({
      eventCode: 'EVT-002',
      name: 'Jazz Evening',
      venue: 'Mumbai Hall',
      category: 'THEATRE',
      dateTime: daysFromNow(45),
      ticketPrice: 99900,
    });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminToken)
      .send(changes);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      id: eventId,
      eventCode: 'EVT-002',
      name: 'Jazz Evening',
      venue: 'Mumbai Hall',
      category: 'THEATRE',
      dateTime: changes.dateTime,
      ticketPrice: 99900,
      seatsAvailable: 200,
      totalSeats: 200,
      guests: [],
      createdAt: expect.any(String),
    });
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(stored.name).toBe('Jazz Evening');
  });

  it('never changes seatsAvailable, even when the body sends it', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminToken)
      .send(eventInput({ name: 'Rock Night II', seatsAvailable: 999 }));

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Rock Night II', seatsAvailable: 200 });
    const stored = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(stored.seatsAvailable).toBe(200);
  });

  it('does not need seatsAvailable in the body', async () => {
    const { seatsAvailable: _omit, ...body } = eventInput({ name: 'Rock Night III' });

    const response = await request(app).put(`/api/events/${eventId}`).set('Authorization', adminToken).send(body);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Rock Night III', seatsAvailable: 200 });
  });

  it('keeps seats taken by bookings when an admin edits the event', async () => {
    const userToken = await tokenFor('USER');
    await request(app).post(`/api/events/${eventId}/book`).set('Authorization', userToken).send({ tickets: 5 }).expect(201);

    await request(app).put(`/api/events/${eventId}`).set('Authorization', adminToken).send(eventInput({ venue: 'New Hall' })).expect(200);

    const stored = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(stored).toMatchObject({ venue: 'New Hall', seatsAvailable: 195 });
  });

  it('succeeds when the event keeps its own eventCode', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminToken)
      .send(eventInput({ eventCode: 'EVT-001', name: 'Rock Night (rescheduled)' }));

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: eventId, eventCode: 'EVT-001', name: 'Rock Night (rescheduled)' });
  });

  it("returns 409 when changing to another event's eventCode", async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', adminToken)
      .send(eventInput({ eventCode: 'EVT-002' }));

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', adminToken)
      .send(eventInput({ eventCode: 'EVT-002' }));

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ message: 'An event with code EVT-002 already exists' });
    const unchanged = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(unchanged.eventCode).toBe('EVT-001');
  });

  it.each([
    ['an id that does not exist', '6f1c1a52-0000-4000-8000-000000000000'],
    ['an id that is not a uuid', 'not-a-real-id'],
  ])('returns 404 for %s', async (_case, id) => {
    const response = await request(app)
      .put(`/api/events/${id}`)
      .set('Authorization', adminToken)
      .send(eventInput({ eventCode: 'EVT-404' }));

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Event not found' });
  });
});

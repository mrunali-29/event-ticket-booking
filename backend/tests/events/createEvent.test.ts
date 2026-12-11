import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventRepository } from '../../src/repositories/event.repository';
import { eventInput, insertEvent, tokenFor } from '../helpers';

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
      totalSeats: 200,
      guests: [],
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

  describe('when a duplicate slips past the pre-check (another request won the race)', () => {
    beforeEach(() => {
      // Simulates the race deterministically: the "is this code free?" lookup says
      // yes, but by the time we write, another request has taken the code.
      jest.spyOn(eventRepository, 'findByCode').mockResolvedValue(null);
    });

    afterEach(() => jest.restoreAllMocks());

    it('create returns 409, not 500', async () => {
      await insertEvent({ eventCode: 'EVT-001' });

      const response = await request(app).post('/api/events').set('Authorization', adminToken).send(eventInput());

      expect(response.status).toBe(409);
      expect(response.body).toEqual({ message: 'An event with code EVT-001 already exists' });
      expect(await prisma.event.count()).toBe(1);
    });

    it('update returns 409, not 500', async () => {
      await insertEvent({ eventCode: 'EVT-001' });
      const other = await insertEvent({ eventCode: 'EVT-002' });

      const response = await request(app)
        .put(`/api/events/${other.id}`)
        .set('Authorization', adminToken)
        .send(eventInput({ eventCode: 'EVT-001' }));

      expect(response.status).toBe(409);
      expect(response.body).toEqual({ message: 'An event with code EVT-001 already exists' });
    });
  });

  it('returns 409, not 500, when the same eventCode is created at the same moment', async () => {
    const attempts = 8;

    const responses = await Promise.all(
      Array.from({ length: attempts }, (_, i) =>
        request(app)
          .post('/api/events')
          .set('Authorization', adminToken)
          .send(eventInput({ eventCode: 'RACE-1', name: `Show ${i}` })),
      ),
    );

    const statuses = responses.map((r) => r.status).sort();
    expect(statuses).toEqual([201, ...Array(attempts - 1).fill(409)]);
    for (const r of responses.filter((r) => r.status === 409)) {
      expect(r.body).toEqual({ message: 'An event with code RACE-1 already exists' });
    }
    expect(await prisma.event.count()).toBe(1);
  });

  it('returns 409, not 500, when updates race to take the same eventCode', async () => {
    const ids: string[] = [];
    for (const code of ['A-1', 'A-2', 'A-3', 'A-4']) {
      const created = await request(app).post('/api/events').set('Authorization', adminToken).send(eventInput({ eventCode: code }));
      ids.push(created.body.id);
    }

    const responses = await Promise.all(
      ids.map((id) =>
        request(app).put(`/api/events/${id}`).set('Authorization', adminToken).send(eventInput({ eventCode: 'TAKEN' })),
      ),
    );

    expect(responses.map((r) => r.status).sort()).toEqual([200, 409, 409, 409]);
  });

  it.each([
    ['eventCode is missing', { eventCode: undefined }, 'eventCode is required'],
    ['eventCode is blank', { eventCode: '  ' }, 'eventCode is required'],
    ['name is missing', { name: undefined }, 'name is required'],
    ['venue is blank', { venue: '' }, 'venue is required'],
    ['category is not allowed', { category: 'MOVIE' }, 'category must be one of CONCERT, CONFERENCE, SPORTS, THEATRE'],
    ['category is missing', { category: undefined }, 'category must be one of CONCERT, CONFERENCE, SPORTS, THEATRE'],
    ['dateTime is not a date', { dateTime: 'next friday' }, 'dateTime must be a valid ISO 8601 date'],
    ['dateTime is missing', { dateTime: undefined }, 'dateTime must be a valid ISO 8601 date'],
    ['ticketPrice is negative', { ticketPrice: -1 }, 'ticketPrice must be a non-negative integer (paise/cents)'],
    ['ticketPrice is a decimal', { ticketPrice: 99.5 }, 'ticketPrice must be a non-negative integer (paise/cents)'],
    ['ticketPrice is a string', { ticketPrice: '100' }, 'ticketPrice must be a non-negative integer (paise/cents)'],
    ['seatsAvailable is negative', { seatsAvailable: -5 }, 'seatsAvailable must be a non-negative integer'],
    ['seatsAvailable is missing', { seatsAvailable: undefined }, 'seatsAvailable must be a non-negative integer'],
  ])('returns 400 when %s', async (_case, override, message) => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminToken)
      .send(eventInput(override));

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message });
    expect(await prisma.event.count()).toBe(0);
  });

  it('trims text fields and accepts a free event with no seats left', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', adminToken)
      .send(eventInput({ eventCode: ' EVT-9 ', name: ' Open Mic ', ticketPrice: 0, seatsAvailable: 0 }));

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ eventCode: 'EVT-9', name: 'Open Mic', ticketPrice: 0, seatsAvailable: 0 });
  });
});

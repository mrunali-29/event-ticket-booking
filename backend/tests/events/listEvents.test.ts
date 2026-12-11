import request from 'supertest';
import { app } from '../../src/app';
import { daysFromNow, insertEvent, tokenFor } from '../helpers';

describe('GET /api/events', () => {
  it('returns only upcoming events, soonest first, to any logged-in user', async () => {
    const userToken = await tokenFor('USER');
    await insertEvent({ eventCode: 'LATER', dateTime: new Date(daysFromNow(60)) });
    await insertEvent({ eventCode: 'PAST', dateTime: new Date(daysFromNow(-1)) });
    await insertEvent({ eventCode: 'SOON', dateTime: new Date(daysFromNow(2)) });
    await insertEvent({ eventCode: 'MID', dateTime: new Date(daysFromNow(10)) });

    const response = await request(app).get('/api/events').set('Authorization', userToken);

    expect(response.status).toBe(200);
    expect(response.body.map((e: { eventCode: string }) => e.eventCode)).toEqual(['SOON', 'MID', 'LATER']);
  });

  it('returns an empty list when nothing is upcoming', async () => {
    const userToken = await tokenFor('USER');
    await insertEvent({ eventCode: 'PAST', dateTime: new Date(daysFromNow(-3)) });

    const response = await request(app).get('/api/events').set('Authorization', userToken);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(401);
  });
});

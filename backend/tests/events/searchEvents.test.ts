import request from 'supertest';
import { app } from '../../src/app';
import { daysFromNow, insertEvent, tokenFor } from '../helpers';

/** Event codes from a search response, in response order. */
function codes(body: { eventCode: string }[]): string[] {
  return body.map((e) => e.eventCode);
}

describe('GET /api/events/search', () => {
  let userToken: string;
  const hamletDay = daysFromNow(10);

  beforeEach(async () => {
    userToken = await tokenFor('USER');
    // Upcoming, by date: ROCK-1 (5d), HAMLET (10d), SUMMIT (20d), DERBY (40d), ROCK-2 (60d).
    await insertEvent({ eventCode: 'ROCK-1', name: 'Rock Night', venue: 'Pune Arena', category: 'CONCERT', dateTime: new Date(daysFromNow(5)), ticketPrice: 150000 });
    await insertEvent({ eventCode: 'SUMMIT', name: 'Tech Summit 2027', venue: 'Bengaluru Convention Centre', category: 'CONFERENCE', dateTime: new Date(daysFromNow(20)), ticketPrice: 500000 });
    await insertEvent({ eventCode: 'DERBY', name: 'City Derby', venue: 'Pune Stadium', category: 'SPORTS', dateTime: new Date(daysFromNow(40)), ticketPrice: 80000 });
    await insertEvent({ eventCode: 'HAMLET', name: 'Hamlet', venue: 'Mumbai Theatre', category: 'THEATRE', dateTime: new Date(hamletDay), ticketPrice: 120000 });
    await insertEvent({ eventCode: 'ROCK-2', name: 'Rock Legends', venue: 'Mumbai Arena', category: 'CONCERT', dateTime: new Date(daysFromNow(60)), ticketPrice: 300000 });
    // Past events never show up, even when every filter matches.
    await insertEvent({ eventCode: 'ROCK-OLD', name: 'Rock Night', venue: 'Pune Arena', category: 'CONCERT', dateTime: new Date(daysFromNow(-5)), ticketPrice: 150000 });
  });

  function search(query: Record<string, string>) {
    return request(app).get('/api/events/search').query(query).set('Authorization', userToken);
  }

  it.each([
    ['no filters (all upcoming)', {}, ['ROCK-1', 'HAMLET', 'SUMMIT', 'DERBY', 'ROCK-2']],
    ['name, partial and case-insensitive', { name: 'rOcK' }, ['ROCK-1', 'ROCK-2']],
    ['name in the middle of the title', { name: 'summit' }, ['SUMMIT']],
    ['venue, partial and case-insensitive', { venue: 'pune' }, ['ROCK-1', 'DERBY']],
    ['category', { category: 'CONCERT' }, ['ROCK-1', 'ROCK-2']],
    ['category in lower case', { category: 'theatre' }, ['HAMLET']],
    ['date range', { from: daysFromNow(8), to: daysFromNow(30) }, ['HAMLET', 'SUMMIT']],
    ['a date-only "to", which covers that whole day', { to: hamletDay.slice(0, 10) }, ['ROCK-1', 'HAMLET']],
    ['only a start date', { from: daysFromNow(30) }, ['DERBY', 'ROCK-2']],
    ['price range, inclusive', { minPrice: '120000', maxPrice: '300000' }, ['ROCK-1', 'HAMLET', 'ROCK-2']],
    ['only a maximum price', { maxPrice: '100000' }, ['DERBY']],
    ['name, venue, category and price combined', { name: 'rock', venue: 'mumbai', category: 'CONCERT', minPrice: '200000' }, ['ROCK-2']],
    ['venue and date range combined', { venue: 'arena', from: daysFromNow(1), to: daysFromNow(30) }, ['ROCK-1']],
    ['filters nothing matches', { name: 'opera' }, []],
  ])('filters by %s', async (_case, query, expected) => {
    const response = await search(query);

    expect(response.status).toBe(200);
    expect(codes(response.body)).toEqual(expected);
  });

  it('returns 401 without a token', async () => {
    const response = await request(app).get('/api/events/search').query({ name: 'rock' });

    expect(response.status).toBe(401);
  });

  it.each([
    ['minPrice is greater than maxPrice', { minPrice: '300000', maxPrice: '100000' }, 'minPrice cannot be greater than maxPrice'],
    ['from is after to', { from: daysFromNow(30), to: daysFromNow(10) }, 'from cannot be after to'],
    ['minPrice is negative', { minPrice: '-1' }, 'minPrice must be a non-negative integer (paise/cents)'],
    ['maxPrice is not a number', { maxPrice: 'cheap' }, 'maxPrice must be a non-negative integer (paise/cents)'],
    ['from is not a date', { from: 'tomorrow' }, 'from must be a valid ISO 8601 date'],
    ['category is not allowed', { category: 'MOVIE' }, 'category must be one of CONCERT, CONFERENCE, SPORTS, THEATRE'],
  ])('returns 400 when %s', async (_case, query, message) => {
    const response = await search(query);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ message });
  });

  it('accepts equal min and max prices', async () => {
    const response = await search({ minPrice: '150000', maxPrice: '150000' });

    expect(response.status).toBe(200);
    expect(codes(response.body)).toEqual(['ROCK-1']);
  });
});

import { describe, expect, it } from 'vitest';
import type { Event } from '../api/types';
import { countByCategory, featuredEvent, sellingFast, startsInLabel } from '../lib/highlights';
import { anEvent, inDays } from './fixtures';

/** An event `days` away with `booked` of its 100 seats taken. */
const event = (id: string, days: number, booked: number, extra = {}) =>
  anEvent({ id, dateTime: inDays(days), totalSeats: 100, seatsAvailable: 100 - booked, ...extra }) as Event;
const ids = (events: Event[]) => events.map((e) => e.id);

describe('sellingFast', () => {
  it('is events more than 80% booked, soonest first', () => {
    const events = [event('later', 20, 95), event('quiet', 5, 80), event('sooner', 10, 81)];

    expect(ids(sellingFast(events))).toEqual(['sooner', 'later']);
  });

  it('leaves out events that are sold out or have started', () => {
    expect(sellingFast([event('full', 5, 100), event('gone', -1, 90)])).toEqual([]);
  });
});

describe('featuredEvent', () => {
  it('is the soonest event that is selling fast', () => {
    const events = [event('quiet', 1, 10), event('hot-later', 20, 99), event('hot-sooner', 10, 85)];

    expect(featuredEvent(events)?.id).toBe('hot-sooner');
  });

  it('falls back to the most booked event when none is selling fast', () => {
    expect(featuredEvent([event('quiet', 1, 10), event('busier', 9, 60)])?.id).toBe('busier');
  });

  it('is nothing when no event can be booked', () => {
    expect(featuredEvent([event('full', 5, 100)])).toBeUndefined();
    expect(featuredEvent([])).toBeUndefined();
  });
});

describe('countByCategory', () => {
  it('counts every category, including empty ones', () => {
    const events = [event('a', 1, 0), event('b', 2, 0), event('c', 3, 0, { category: 'SPORTS' })];

    expect(countByCategory(events)).toEqual({ CONCERT: 2, CONFERENCE: 0, SPORTS: 1, THEATRE: 0 });
  });
});

describe('startsInLabel', () => {
  const now = new Date(2030, 0, 10, 12, 0);
  const on = (day: number, hour = 18) => new Date(2030, 0, day, hour).toISOString();

  it.each([
    [on(10), 'Starts today'],
    [on(11, 1), 'Starts tomorrow'],
    [on(13), 'Starts in 3 days'],
    [on(17), 'Starts in 7 days'],
  ])('labels an event within a week (%s)', (start, label) => {
    expect(startsInLabel(start, now)).toBe(label);
  });

  it('says nothing further out, or once it has started', () => {
    expect(startsInLabel(on(18), now)).toBeNull();
    expect(startsInLabel(on(10, 9), now)).toBeNull();
  });
});

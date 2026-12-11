import { CATEGORIES, Category, Event } from '../api/types';
import { bookingBlockedReason } from './eventStatus';

const SELLING_FAST_OVER = 80;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Share of seats taken, 0 to 100. */
export function bookedPercent({ seatsAvailable, totalSeats }: Event): number {
  return totalSeats > 0 ? ((totalSeats - seatsAvailable) / totalSeats) * 100 : 100;
}

const bookableSoonestFirst = (events: Event[]) =>
  events.filter((e) => bookingBlockedReason(e) === null).sort((a, b) => a.dateTime.localeCompare(b.dateTime));

/** Still bookable and more than 80% booked, soonest first. */
export function sellingFast(events: Event[]): Event[] {
  return bookableSoonestFirst(events).filter((e) => bookedPercent(e) > SELLING_FAST_OVER);
}

/** The soonest event that is selling fast; failing that, the most booked one. */
export function featuredEvent(events: Event[]): Event | undefined {
  return sellingFast(events)[0] ?? bookableSoonestFirst(events).sort((a, b) => bookedPercent(b) - bookedPercent(a))[0];
}

export function countByCategory(events: Event[]): Record<Category, number> {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const event of events) counts[event.category] += 1;
  return counts;
}

/** "Starts in 3 days" for an event within a week, counted in calendar days; otherwise null. */
export function startsInLabel(iso: string, now = new Date()): string | null {
  const start = new Date(iso);
  if (start <= now) return null;
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(start) - midnight(now)) / DAY_MS);
  if (days > 7) return null;
  if (days === 0) return 'Starts today';
  return days === 1 ? 'Starts tomorrow' : `Starts in ${days} days`;
}

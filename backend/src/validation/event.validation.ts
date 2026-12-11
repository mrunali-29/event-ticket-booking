import { HttpError } from '../errors';
import { EventCategory } from '../generated/prisma/enums';
import type { EventData, EventDetails, EventSearch } from '../repositories/event.repository';
import { parseGuests } from './guest.validation';

const CATEGORIES = Object.values(EventCategory);
// Date with optional time, e.g. 2027-01-31 or 2027-01-31T19:30:00.000Z. Rejects
// loose strings that Date() would otherwise guess at ("next friday", "1").
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `${field} is required`);
  }
  return value.trim();
}

function nonNegativeInteger(value: unknown, message: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new HttpError(400, message);
  }
  return value;
}

export function isCategory(value: unknown): value is EventCategory {
  return CATEGORIES.includes(value as EventCategory);
}

/** Parses an ISO 8601 date string, or returns null if it is not one. */
export function parseIsoDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Validates an untrusted PUT body: every field except seatsAvailable, which PUT
 * never changes (seats move only through booking, cancelling and add-seats).
 * A seatsAvailable in the body is ignored. Throws HttpError(400) on the first problem.
 */
export function parseEventDetails(body: unknown): EventDetails {
  const { eventCode, name, venue, category, dateTime, ticketPrice, guests } = (body ?? {}) as Record<string, unknown>;

  const data = {
    eventCode: requiredText(eventCode, 'eventCode'),
    name: requiredText(name, 'name'),
    venue: requiredText(venue, 'venue'),
  };

  if (!isCategory(category)) {
    throw new HttpError(400, `category must be one of ${CATEGORIES.join(', ')}`);
  }
  const date = parseIsoDate(dateTime);
  if (!date) {
    throw new HttpError(400, 'dateTime must be a valid ISO 8601 date');
  }

  return {
    ...data,
    category,
    dateTime: date,
    ticketPrice: nonNegativeInteger(ticketPrice, 'ticketPrice must be a non-negative integer (paise/cents)'),
    guests: parseGuests(guests),
  };
}

/** Validates an untrusted POST (create) body: the details plus the starting seatsAvailable. */
export function parseEventInput(body: unknown): EventData {
  const details = parseEventDetails(body);
  const { seatsAvailable } = (body ?? {}) as Record<string, unknown>;
  return {
    ...details,
    seatsAvailable: nonNegativeInteger(seatsAvailable, 'seatsAvailable must be a non-negative integer'),
  };
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const END_OF_DAY_MS = 24 * 60 * 60 * 1000 - 1;

/** Optional text filter: trimmed, or undefined when absent or blank. */
function optionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined;
}

function optionalDate(value: unknown, field: string, endOfDay = false): Date | undefined {
  if (value === undefined) return undefined;
  const date = parseIsoDate(value);
  if (!date) throw new HttpError(400, `${field} must be a valid ISO 8601 date`);
  // "to=2027-01-31" means up to the end of that day, not its first millisecond.
  return endOfDay && DATE_ONLY.test(value as string) ? new Date(date.getTime() + END_OF_DAY_MS) : date;
}

function optionalPrice(value: unknown, field: string): number | undefined {
  if (value === undefined) return undefined;
  const price = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(price)) {
    throw new HttpError(400, `${field} must be a non-negative integer (paise/cents)`);
  }
  return price;
}

/** Validates the search query string; throws HttpError(400) on the first problem. */
export function parseEventSearch(query: Record<string, unknown>): EventSearch {
  const category = optionalText(query.category)?.toUpperCase();
  if (category !== undefined && !isCategory(category)) {
    throw new HttpError(400, `category must be one of ${CATEGORIES.join(', ')}`);
  }

  const filters: EventSearch = {
    name: optionalText(query.name),
    venue: optionalText(query.venue),
    category,
    from: optionalDate(query.from, 'from'),
    to: optionalDate(query.to, 'to', true),
    minPrice: optionalPrice(query.minPrice, 'minPrice'),
    maxPrice: optionalPrice(query.maxPrice, 'maxPrice'),
  };

  const { from, to, minPrice, maxPrice } = filters;
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new HttpError(400, 'minPrice cannot be greater than maxPrice');
  }
  if (from && to && from > to) {
    throw new HttpError(400, 'from cannot be after to');
  }
  return filters;
}

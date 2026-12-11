import { HttpError } from '../errors';
import { EventCategory } from '../generated/prisma/enums';
import type { EventData } from '../repositories/event.repository';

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

/** Validates an untrusted create/update body; throws HttpError(400) on the first problem. */
export function parseEventInput(body: unknown): EventData {
  const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = (body ?? {}) as Record<
    string,
    unknown
  >;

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
    seatsAvailable: nonNegativeInteger(seatsAvailable, 'seatsAvailable must be a non-negative integer'),
  };
}

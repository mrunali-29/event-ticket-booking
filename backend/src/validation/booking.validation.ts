import { HttpError } from '../errors';
import { MAX_INT } from '../lib/limits';

/** A JSON number that is a whole number from 1 up to MAX_INT; strings are not coerced. */
export function isPositiveWholeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_INT;
}

/** Reads `field` from an untrusted body; 400 unless it is a whole number >= 1. */
export function parseCount(body: unknown, field: string): number {
  const value = ((body ?? {}) as Record<string, unknown>)[field];
  if (!isPositiveWholeNumber(value)) {
    throw new HttpError(400, `${field} must be a whole number of at least 1`);
  }
  return value;
}

/** Validates the body of POST /api/events/:id/book and returns the ticket count. */
export function parseTickets(body: unknown): number {
  return parseCount(body, 'tickets');
}

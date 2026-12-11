import { HttpError } from '../errors';

/** Largest value a PostgreSQL INTEGER column holds. */
export const MAX_INT = 2_147_483_647;

/** A JSON number that is a whole number from 1 up to MAX_INT; strings are not coerced. */
export function isPositiveWholeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= MAX_INT;
}

/** Validates the body of POST /api/events/:id/book and returns the ticket count. */
export function parseTickets(body: unknown): number {
  const { tickets } = (body ?? {}) as Record<string, unknown>;
  if (!isPositiveWholeNumber(tickets)) {
    throw new HttpError(400, 'tickets must be a whole number of at least 1');
  }
  return tickets;
}

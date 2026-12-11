import { parseCount } from './common';

/** Validates the body of POST /api/events/:id/book and returns the ticket count. */
export function parseTickets(body: unknown): number {
  return parseCount(body, 'tickets');
}

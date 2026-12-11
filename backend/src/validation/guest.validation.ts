import { HttpError } from '../errors';
import type { GuestInput } from '../repositories/event.repository';

export const MAX_GUESTS = 10;

function guestText(value: unknown, field: 'name' | 'role'): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, `Each guest needs a ${field}`);
  }
  return value.trim();
}

/**
 * Validates the optional `guests` list of an event body; its order is the lineup
 * order. Returns undefined when the field is absent, meaning "leave them as they are".
 */
export function parseGuests(value: unknown): GuestInput[] | undefined {
  if (value === undefined) return undefined;
  if (!Array.isArray(value)) {
    throw new HttpError(400, 'guests must be a list');
  }
  if (value.length > MAX_GUESTS) {
    throw new HttpError(400, `An event can have at most ${MAX_GUESTS} guests`);
  }
  return value.map((item) => {
    const { name, role } = (item ?? {}) as Record<string, unknown>;
    return { name: guestText(name, 'name'), role: guestText(role, 'role') };
  });
}

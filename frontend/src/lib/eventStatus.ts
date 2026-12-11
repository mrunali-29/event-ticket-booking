import type { Booking, Event } from '../api/types';

/** Booking and cancelling both close when the event starts (same rule as the API). */
export const hasStarted = (event: Pick<Event, 'dateTime'>) => new Date(event.dateTime) <= new Date();

/** Why this event can't be booked, or null if it can. */
export function bookingBlockedReason(event: Event): 'Event started' | 'Sold out' | null {
  if (hasStarted(event)) return 'Event started';
  return event.seatsAvailable === 0 ? 'Sold out' : null;
}

export const canCancel = (booking: Booking) => booking.status === 'CONFIRMED' && !hasStarted(booking.event);

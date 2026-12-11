import { HttpError } from '../errors';
import type { Booking, Event } from '../generated/prisma/client';
import { BookingWithEvent, bookingRepository } from '../repositories/booking.repository';
import { eventService } from './event.service';

/** Booking and cancelling both close when the event starts. */
function hasStarted(event: Event, now = new Date()): boolean {
  return event.dateTime <= now;
}

function assertNotStarted(event: Event, now: Date): void {
  if (hasStarted(event, now)) {
    throw new HttpError(400, 'This event has already started');
  }
}

export const bookingService = {
  listForUser(userId: string): Promise<BookingWithEvent[]> {
    return bookingRepository.findByUser(userId);
  },

  async book(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const now = new Date();
    assertNotStarted(await eventService.get(eventId), now);

    const booking = await bookingRepository.create({ userId, eventId, tickets, now });
    if (booking) return booking;

    // The atomic update matched nothing: find out why from the current row.
    assertNotStarted(await eventService.get(eventId), now);
    throw new HttpError(409, 'Not enough seats available');
  },

  async cancel(userId: string, bookingId: string): Promise<Booking> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new HttpError(404, 'Booking not found');
    }
    if (booking.userId !== userId) {
      throw new HttpError(403, 'You can only cancel your own bookings');
    }
    if (hasStarted(await eventService.get(booking.eventId))) {
      throw new HttpError(400, 'Cannot cancel after the event has started');
    }
    const cancelled = await bookingRepository.cancel(booking);
    if (!cancelled) {
      throw new HttpError(409, 'This booking is already cancelled');
    }
    return cancelled;
  },
};

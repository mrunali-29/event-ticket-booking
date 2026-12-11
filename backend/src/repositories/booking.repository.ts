import { HttpError } from '../errors';
import { prisma } from '../lib/prisma';
import type { Booking, Event } from '../generated/prisma/client';

export type BookingWithEvent = Booking & { event: Event };
import { MAX_INT } from '../lib/limits';

export interface BookingRequest {
  userId: string;
  eventId: string;
  tickets: number;
  now: Date;
}

export const bookingRepository = {
  /**
   * Takes the seats and stores the booking in one transaction, or returns null
   * when the event no longer has enough seats or has started.
   *
   * The seat check and the decrement are one conditional UPDATE
   * (... SET seats = seats - n WHERE seats >= n), so two requests can never
   * both take the last seat: the second waits on the row lock, re-checks the
   * condition against the new value, and matches nothing.
   */
  create({ userId, eventId, tickets, now }: BookingRequest): Promise<Booking | null> {
    return prisma.$transaction(async (tx) => {
      const { count } = await tx.event.updateMany({
        where: { id: eventId, seatsAvailable: { gte: tickets }, dateTime: { gt: now } },
        data: { seatsAvailable: { decrement: tickets } },
      });
      if (count === 0) return null;

      // This transaction now holds the row lock, so the price can't change under us.
      const { ticketPrice } = await tx.event.findUniqueOrThrow({ where: { id: eventId } });
      const totalPrice = ticketPrice * tickets;
      if (totalPrice > MAX_INT) {
        // Throwing rolls back the seat decrement.
        throw new HttpError(400, 'Booking total is too large; book fewer tickets');
      }
      return tx.booking.create({ data: { userId, eventId, tickets, totalPrice } });
    });
  },

  /** The user's bookings with their events, newest first. */
  findByUser(userId: string): Promise<BookingWithEvent[]> {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' },
    });
  },

  findById(id: string): Promise<Booking | null> {
    return prisma.booking.findUnique({ where: { id } });
  },

  /**
   * Marks a CONFIRMED booking CANCELLED and returns its tickets to the event, in
   * one transaction. Returns null if it was not CONFIRMED any more: the status
   * check is part of the UPDATE, so two cancels at once can't both refund.
   */
  cancel(booking: Booking): Promise<Booking | null> {
    return prisma.$transaction(async (tx) => {
      const { count } = await tx.booking.updateMany({
        where: { id: booking.id, status: 'CONFIRMED' },
        data: { status: 'CANCELLED' },
      });
      if (count === 0) return null;

      await tx.event.update({
        where: { id: booking.eventId },
        data: { seatsAvailable: { increment: booking.tickets } },
      });
      return tx.booking.findUniqueOrThrow({ where: { id: booking.id } });
    });
  },
};

import { prisma } from '../lib/prisma';
import type { Booking } from '../generated/prisma/client';

export type NewBooking = Pick<Booking, 'userId' | 'eventId' | 'tickets' | 'totalPrice'>;

export const bookingRepository = {
  /** Stores the booking and sets the event's remaining seats in one transaction. */
  createWithSeats(data: NewBooking, seatsLeft: number): Promise<Booking> {
    return prisma.$transaction(async (tx) => {
      await tx.event.update({ where: { id: data.eventId }, data: { seatsAvailable: seatsLeft } });
      return tx.booking.create({ data });
    });
  },
};

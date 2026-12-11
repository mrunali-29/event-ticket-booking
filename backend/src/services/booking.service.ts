import type { Booking } from '../generated/prisma/client';
import { bookingRepository } from '../repositories/booking.repository';
import { eventRepository } from '../repositories/event.repository';

export const bookingService = {
  async book(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const event = await eventRepository.findById(eventId);
    return bookingRepository.createWithSeats(
      { userId, eventId, tickets, totalPrice: event!.ticketPrice * tickets },
      event!.seatsAvailable - tickets,
    );
  },
};

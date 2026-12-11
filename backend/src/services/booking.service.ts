import { HttpError } from '../errors';
import type { Booking } from '../generated/prisma/client';
import { bookingRepository } from '../repositories/booking.repository';
import { eventRepository } from '../repositories/event.repository';

export const bookingService = {
  async book(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const event = await eventRepository.findById(eventId);
    if (event!.dateTime <= new Date()) {
      throw new HttpError(400, 'This event has already started');
    }
    if (event!.seatsAvailable < tickets) {
      throw new HttpError(409, 'Not enough seats available');
    }
    return bookingRepository.createWithSeats(
      { userId, eventId, tickets, totalPrice: event!.ticketPrice * tickets },
      event!.seatsAvailable - tickets,
    );
  },
};

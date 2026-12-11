import { HttpError } from '../errors';
import type { Booking } from '../generated/prisma/client';
import { MAX_INT } from '../validation/booking.validation';
import { bookingRepository } from '../repositories/booking.repository';
import { eventService } from './event.service';

export const bookingService = {
  async book(userId: string, eventId: string, tickets: number): Promise<Booking> {
    const event = await eventService.get(eventId);
    if (event.dateTime <= new Date()) {
      throw new HttpError(400, 'This event has already started');
    }
    if (event.seatsAvailable < tickets) {
      throw new HttpError(409, 'Not enough seats available');
    }
    const totalPrice = event.ticketPrice * tickets;
    if (totalPrice > MAX_INT) {
      throw new HttpError(400, 'Booking total is too large; book fewer tickets');
    }
    return bookingRepository.createWithSeats(
      { userId, eventId, tickets, totalPrice },
      event.seatsAvailable - tickets,
    );
  },
};

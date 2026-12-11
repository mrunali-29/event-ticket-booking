import { eventRepository } from '../repositories/event.repository';

export const bookingService = {
  async book(_userId: string, eventId: string, tickets: number): Promise<{ tickets: number }> {
    const event = await eventRepository.findById(eventId);
    await eventRepository.setSeats(eventId, event!.seatsAvailable - tickets);
    return { tickets };
  },
};

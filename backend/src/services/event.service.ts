import type { Event } from '../generated/prisma/client';
import { EventData, eventRepository } from '../repositories/event.repository';

export const eventService = {
  create(input: EventData): Promise<Event> {
    return eventRepository.create(input);
  },
};

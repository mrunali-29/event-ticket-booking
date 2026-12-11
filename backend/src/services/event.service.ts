import { HttpError } from '../errors';
import type { Event } from '../generated/prisma/client';
import { EventData, eventRepository } from '../repositories/event.repository';

function duplicateCode(eventCode: string): HttpError {
  return new HttpError(409, `An event with code ${eventCode} already exists`);
}

export const eventService = {
  async create(input: EventData): Promise<Event> {
    if (await eventRepository.findByCode(input.eventCode)) {
      throw duplicateCode(input.eventCode);
    }
    return eventRepository.create(input);
  },

  update(id: string, input: EventData): Promise<Event> {
    return eventRepository.update(id, input);
  },
};

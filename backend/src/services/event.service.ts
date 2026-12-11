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

  async update(id: string, input: EventData): Promise<Event> {
    if (!(await eventRepository.findById(id))) {
      throw new HttpError(404, 'Event not found');
    }
    const owner = await eventRepository.findByCode(input.eventCode);
    if (owner && owner.id !== id) {
      throw duplicateCode(input.eventCode);
    }
    return eventRepository.update(id, input);
  },

  async delete(id: string): Promise<void> {
    if (!(await eventRepository.findById(id))) {
      throw new HttpError(404, 'Event not found');
    }
    await eventRepository.delete(id);
  },
};

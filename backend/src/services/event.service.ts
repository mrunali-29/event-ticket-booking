import { HttpError } from '../errors';
import type { Event } from '../generated/prisma/client';
import { EventData, EventSearch, eventRepository } from '../repositories/event.repository';

function duplicateCode(eventCode: string): HttpError {
  return new HttpError(409, `An event with code ${eventCode} already exists`);
}

/** The event with this id, or 404 if there is none. */
async function findExisting(id: string): Promise<Event> {
  const event = await eventRepository.findById(id);
  if (!event) throw new HttpError(404, 'Event not found');
  return event;
}

/** 409 if another event (not `exceptId`) already uses this code. */
async function assertCodeAvailable(eventCode: string, exceptId?: string): Promise<void> {
  const owner = await eventRepository.findByCode(eventCode);
  if (owner && owner.id !== exceptId) throw duplicateCode(eventCode);
}

export const eventService = {
  /** The event with this id, or 404. */
  get: findExisting,

  listUpcoming(): Promise<Event[]> {
    return eventRepository.search(new Date());
  },

  search(filters: EventSearch): Promise<Event[]> {
    return eventRepository.search(new Date(), filters);
  },

  async create(input: EventData): Promise<Event> {
    await assertCodeAvailable(input.eventCode);
    return eventRepository.create(input);
  },

  async update(id: string, input: EventData): Promise<Event> {
    await findExisting(id);
    await assertCodeAvailable(input.eventCode, id);
    return eventRepository.update(id, input);
  },

  async delete(id: string): Promise<void> {
    await findExisting(id);
    await eventRepository.delete(id);
  },
};

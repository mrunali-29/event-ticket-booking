import { HttpError } from '../errors';
import { FOREIGN_KEY_VIOLATION, UNIQUE_VIOLATION, isPrismaError } from '../lib/prismaErrors';
import { EventData, EventDetails, EventSearch, EventWithGuests, eventRepository } from '../repositories/event.repository';

function duplicateCode(eventCode: string): HttpError {
  return new HttpError(409, `An event with code ${eventCode} already exists`);
}

/**
 * Runs a write that stores `eventCode`. The unique index is the real guard: if
 * another request took the code after our pre-check, answer 409, not 500.
 */
async function writingCode<T>(eventCode: string, write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (error) {
    if (isPrismaError(error, UNIQUE_VIOLATION)) throw duplicateCode(eventCode);
    throw error;
  }
}

/** The event with this id, or 404 if there is none. */
async function findExisting(id: string): Promise<EventWithGuests> {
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

  listUpcoming(): Promise<EventWithGuests[]> {
    return eventRepository.search(new Date());
  },

  search(filters: EventSearch): Promise<EventWithGuests[]> {
    return eventRepository.search(new Date(), filters);
  },

  async create(input: EventData): Promise<EventWithGuests> {
    await assertCodeAvailable(input.eventCode);
    return writingCode(input.eventCode, () => eventRepository.create(input));
  },

  async update(id: string, input: EventDetails): Promise<EventWithGuests> {
    await findExisting(id);
    await assertCodeAvailable(input.eventCode, id);
    return writingCode(input.eventCode, () => eventRepository.update(id, input));
  },

  async addSeats(id: string, seats: number): Promise<EventWithGuests> {
    if (!(await eventRepository.addSeats(id, seats))) {
      await findExisting(id); // 404 if it does not exist,
      throw new HttpError(400, 'Too many seats for one event'); // otherwise the total was too big.
    }
    return findExisting(id);
  },

  async delete(id: string): Promise<void> {
    await findExisting(id);
    try {
      await eventRepository.delete(id);
    } catch (error) {
      // The bookings foreign key is ON DELETE RESTRICT, so the database itself
      // refuses; no separate "has bookings?" query that could race a new booking.
      if (isPrismaError(error, FOREIGN_KEY_VIOLATION)) {
        throw new HttpError(409, 'Cannot delete an event that has bookings');
      }
      throw error;
    }
  },
};

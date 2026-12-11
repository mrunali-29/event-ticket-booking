import { prisma } from '../lib/prisma';
import type { Event, EventCategory, Guest } from '../generated/prisma/client';
import { MAX_INT } from '../lib/limits';

/** A guest as the admin sends it; its place in the list is its order. */
export type GuestInput = Pick<Guest, 'name' | 'role'>;
export type EventWithGuests = Event & { guests: Omit<Guest, 'eventId'>[] };

/** What a new event needs; its totalSeats starts as the seats available. */
export type EventData = Omit<Event, 'id' | 'createdAt' | 'totalSeats'> & { guests?: GuestInput[] };
/** What PUT may change: everything but the seats. */
export type EventDetails = Omit<EventData, 'seatsAvailable'>;

/** Optional filters; every one given must match. Dates and prices are inclusive. */
export interface EventSearch {
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: Date;
  to?: Date;
  minPrice?: number;
  maxPrice?: number;
}

/** Every event is read with its lineup, in order. */
const withGuests = {
  guests: { select: { id: true, name: true, role: true, order: true }, orderBy: { order: 'asc' as const } },
};

const numbered = (guests: GuestInput[]) => guests.map((guest, order) => ({ ...guest, order }));

export const eventRepository = {
  create({ guests = [], ...data }: EventData): Promise<EventWithGuests> {
    return prisma.event.create({
      data: { ...data, totalSeats: data.seatsAvailable, guests: { create: numbered(guests) } },
      include: withGuests,
    });
  },

  /** Events after `now` that match every given filter, soonest first. */
  search(now: Date, filters: EventSearch = {}): Promise<EventWithGuests[]> {
    const { name, venue, category, from, to, minPrice, maxPrice } = filters;
    return prisma.event.findMany({
      where: {
        AND: [
          { dateTime: { gt: now } },
          from ? { dateTime: { gte: from } } : {},
          to ? { dateTime: { lte: to } } : {},
        ],
        name: name ? { contains: name, mode: 'insensitive' } : undefined,
        venue: venue ? { contains: venue, mode: 'insensitive' } : undefined,
        category,
        ticketPrice: { gte: minPrice, lte: maxPrice },
      },
      orderBy: { dateTime: 'asc' },
      include: withGuests,
    });
  },

  findById(id: string): Promise<EventWithGuests | null> {
    return prisma.event.findUnique({ where: { id }, include: withGuests });
  },

  findByCode(eventCode: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { eventCode } });
  },

  /** A `guests` list replaces the old one in the same transaction; without one they stay. */
  update(id: string, { guests, ...data }: EventDetails): Promise<EventWithGuests> {
    return prisma.event.update({
      where: { id },
      data: { ...data, guests: guests && { deleteMany: {}, create: numbered(guests) } },
      include: withGuests,
    });
  },

  /**
   * Adds seats with an atomic increment, so concurrent bookings are never
   * overwritten. Returns false (changing nothing) if the event is missing or the
   * total would pass the INTEGER limit.
   */
  async addSeats(id: string, seats: number): Promise<boolean> {
    const { count } = await prisma.event.updateMany({
      // totalSeats is never below seatsAvailable, so bounding it bounds both.
      where: { id, totalSeats: { lte: MAX_INT - seats } },
      data: { seatsAvailable: { increment: seats }, totalSeats: { increment: seats } },
    });
    return count === 1;
  },

  delete(id: string): Promise<Event> {
    return prisma.event.delete({ where: { id } });
  },
};

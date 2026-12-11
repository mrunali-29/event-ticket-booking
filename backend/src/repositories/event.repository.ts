import { prisma } from '../lib/prisma';
import type { Event, EventCategory } from '../generated/prisma/client';
import { MAX_INT } from '../lib/limits';

/** What a new event needs; its totalSeats starts as the seats available. */
export type EventData = Omit<Event, 'id' | 'createdAt' | 'totalSeats'>;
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

export const eventRepository = {
  create(data: EventData): Promise<Event> {
    return prisma.event.create({ data: { ...data, totalSeats: data.seatsAvailable } });
  },

  /** Events after `now` that match every given filter, soonest first. */
  search(now: Date, filters: EventSearch = {}): Promise<Event[]> {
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
    });
  },

  findById(id: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { id } });
  },

  findByCode(eventCode: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { eventCode } });
  },

  update(id: string, data: EventDetails): Promise<Event> {
    return prisma.event.update({ where: { id }, data });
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

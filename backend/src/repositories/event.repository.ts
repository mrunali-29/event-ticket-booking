import { prisma } from '../lib/prisma';
import type { Event, EventCategory } from '../generated/prisma/client';

export type EventData = Omit<Event, 'id' | 'createdAt'>;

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
    return prisma.event.create({ data });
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

  update(id: string, data: EventData): Promise<Event> {
    return prisma.event.update({ where: { id }, data });
  },

  /** Adds seats with an atomic increment, so concurrent bookings are never overwritten. */
  addSeats(id: string, seats: number): Promise<Event> {
    return prisma.event.update({ where: { id }, data: { seatsAvailable: { increment: seats } } });
  },

  delete(id: string): Promise<Event> {
    return prisma.event.delete({ where: { id } });
  },
};

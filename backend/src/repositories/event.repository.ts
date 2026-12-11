import { prisma } from '../lib/prisma';
import type { Event } from '../generated/prisma/client';

export type EventData = Omit<Event, 'id' | 'createdAt'>;

export const eventRepository = {
  create(data: EventData): Promise<Event> {
    return prisma.event.create({ data });
  },

  /** Events after `now`, soonest first. */
  findUpcoming(now: Date): Promise<Event[]> {
    return prisma.event.findMany({ where: { dateTime: { gt: now } }, orderBy: { dateTime: 'asc' } });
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

  delete(id: string): Promise<Event> {
    return prisma.event.delete({ where: { id } });
  },
};

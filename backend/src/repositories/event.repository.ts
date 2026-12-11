import { prisma } from '../lib/prisma';
import type { Event } from '../generated/prisma/client';

export type EventData = Omit<Event, 'id' | 'createdAt'>;

export const eventRepository = {
  create(data: EventData): Promise<Event> {
    return prisma.event.create({ data });
  },

  findByCode(eventCode: string): Promise<Event | null> {
    return prisma.event.findUnique({ where: { eventCode } });
  },
};

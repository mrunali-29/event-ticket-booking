import { prisma } from '../../src/lib/prisma';
import { seedEvents } from '../../src/seed/seedEvents';

describe('seedEvents', () => {
  const all = () => prisma.event.findMany({ orderBy: { eventCode: 'asc' } });
  const city = (venue: string) => venue.split(',').at(-1)!.trim();

  it('creates 8 to 10 upcoming events across every category and several cities', async () => {
    await seedEvents();
    const events = await all();

    expect(events.length).toBeGreaterThanOrEqual(8);
    expect(events.length).toBeLessThanOrEqual(10);
    expect(events.every((e) => e.dateTime > new Date())).toBe(true);
    expect(new Set(events.map((e) => e.category)).size).toBe(4);
    expect(new Set(events.map((e) => city(e.venue))).size).toBeGreaterThanOrEqual(6);
  });

  it('includes one sold-out event and one with only 3 seats left', async () => {
    await seedEvents();
    const events = await all();

    expect(events.filter((e) => e.seatsAvailable === 0)).toHaveLength(1);
    expect(events.filter((e) => e.seatsAvailable === 3)).toHaveLength(1);
    expect(events.every((e) => e.totalSeats >= e.seatsAvailable && e.totalSeats > 0)).toBe(true);
  });

  it('is safe to run twice: no duplicates, and existing events are left as they are', async () => {
    await seedEvents();
    const first = await all();
    await prisma.event.update({ where: { id: first[0].id }, data: { seatsAvailable: 1 } });

    await seedEvents();
    const second = await all();

    expect(second).toHaveLength(first.length);
    expect(second[0].seatsAvailable).toBe(1);
  });
});

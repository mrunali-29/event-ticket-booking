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

  describe('guests', () => {
    const withGuests = () =>
      prisma.event.findMany({
        orderBy: { eventCode: 'asc' },
        include: { guests: { orderBy: { order: 'asc' } } },
      });

    it('gives every demo event 2 to 5 guests with a name and a role, numbered in order', async () => {
      await seedEvents();

      for (const { guests } of await withGuests()) {
        expect(guests.length).toBeGreaterThanOrEqual(2);
        expect(guests.length).toBeLessThanOrEqual(5);
        expect(guests.every((g) => g.name.trim() && g.role.trim())).toBe(true);
        expect(guests.map((g) => g.order)).toEqual(guests.map((_, i) => i));
      }
    });

    it('never repeats a guest name', async () => {
      await seedEvents();
      const names = (await prisma.guest.findMany()).map((g) => g.name);

      expect(new Set(names).size).toBe(names.length);
    });

    it('does not add them twice', async () => {
      await seedEvents();
      const count = await prisma.guest.count();

      await seedEvents();

      expect(await prisma.guest.count()).toBe(count);
    });

    it('fills in a demo event seeded before guests existed', async () => {
      await seedEvents();
      await prisma.guest.deleteMany();

      await seedEvents();

      expect((await withGuests()).every((e) => e.guests.length >= 2)).toBe(true);
    });

    it("leaves an admin's own lineup alone", async () => {
      await seedEvents();
      const [first] = await withGuests();
      await prisma.guest.deleteMany({ where: { eventId: first.id } });
      await prisma.guest.create({ data: { eventId: first.id, name: 'Special Guest', role: 'Headliner', order: 0 } });

      await seedEvents();

      const [after] = await withGuests();
      expect(after.guests.map((g) => g.name)).toEqual(['Special Guest']);
    });
  });
});

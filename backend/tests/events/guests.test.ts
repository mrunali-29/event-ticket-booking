import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';
import { eventInput, tokenFor } from '../helpers';

const LINEUP = [
  { name: 'Aarav Mehta', role: 'Headliner' },
  { name: 'Diya Kulkarni', role: 'Vocalist' },
  { name: 'Kabir Rao', role: 'Percussionist' },
];

/** `LINEUP` as the API returns it: with ids, numbered in the order sent. */
const saved = (guests: { name: string; role: string }[]) =>
  guests.map((guest, order) => ({ id: expect.any(String), ...guest, order }));

const manyGuests = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ name: `Guest ${i + 1}`, role: 'Speaker' }));

describe('event guests', () => {
  let adminToken: string;

  beforeEach(async () => {
    adminToken = await tokenFor('ADMIN');
  });

  const create = (overrides: Record<string, unknown> = {}) =>
    request(app).post('/api/events').set('Authorization', adminToken).send(eventInput(overrides));
  const update = (id: string, overrides: Record<string, unknown> = {}) =>
    request(app).put(`/api/events/${id}`).set('Authorization', adminToken).send(eventInput(overrides));
  const list = () => request(app).get('/api/events').set('Authorization', adminToken);

  describe('on create', () => {
    it('saves the guests and returns them in the order sent', async () => {
      const response = await create({ guests: LINEUP });

      expect(response.status).toBe(201);
      expect(response.body.guests).toEqual(saved(LINEUP));
      expect(await prisma.guest.count()).toBe(3);
    });

    it('gives an event no guests when none are sent', async () => {
      const response = await create();

      expect(response.status).toBe(201);
      expect(response.body.guests).toEqual([]);
    });

    it('trims names and roles', async () => {
      const response = await create({ guests: [{ name: '  Aarav Mehta ', role: ' Headliner ' }] });

      expect(response.body.guests).toMatchObject([{ name: 'Aarav Mehta', role: 'Headliner' }]);
    });

    it('accepts 10 guests', async () => {
      const response = await create({ guests: manyGuests(10) });

      expect(response.status).toBe(201);
      expect(response.body.guests).toHaveLength(10);
    });
  });

  describe('validation', () => {
    it.each([
      ['a guest has no name', [{ role: 'Headliner' }], 'Each guest needs a name'],
      ['a guest name is blank', [{ name: '   ', role: 'Headliner' }], 'Each guest needs a name'],
      ['a guest has no role', [{ name: 'Aarav Mehta' }], 'Each guest needs a role'],
      ['there are more than 10', manyGuests(11), 'An event can have at most 10 guests'],
      ['guests is not a list', 'Aarav Mehta', 'guests must be a list'],
      ['a guest is not an object', [null], 'Each guest needs a name'],
    ])('returns 400 when %s, and saves nothing', async (_case, guests, message) => {
      const response = await create({ guests });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ message });
      expect(await prisma.event.count()).toBe(0);
    });

    it('returns 400 on update too, keeping the old guests', async () => {
      const { body } = await create({ guests: LINEUP });

      const response = await update(body.id, { guests: manyGuests(11) });

      expect(response.status).toBe(400);
      expect(await prisma.guest.count()).toBe(3);
    });
  });

  describe('on update', () => {
    it('replaces the whole list with the one sent', async () => {
      const { body } = await create({ guests: LINEUP });
      const replacement = [LINEUP[2], { name: 'Meera Iyer', role: 'Headliner' }];

      const response = await update(body.id, { guests: replacement });

      expect(response.status).toBe(200);
      expect(response.body.guests).toEqual(saved(replacement));
      expect(await prisma.guest.count()).toBe(2);
    });

    it('removes every guest when sent an empty list', async () => {
      const { body } = await create({ guests: LINEUP });

      const response = await update(body.id, { guests: [] });

      expect(response.body.guests).toEqual([]);
      expect(await prisma.guest.count()).toBe(0);
    });

    it('leaves the guests alone when the body has no guests field', async () => {
      const { body } = await create({ guests: LINEUP });

      const response = await update(body.id, { name: 'Renamed' });

      expect(response.body.guests).toEqual(saved(LINEUP));
    });
  });

  describe('permissions', () => {
    it('returns 403 when a USER tries to change them, and changes nothing', async () => {
      const { body } = await create({ guests: LINEUP });
      const userToken = await tokenFor('USER');

      const response = await request(app)
        .put(`/api/events/${body.id}`)
        .set('Authorization', userToken)
        .send(eventInput({ guests: [] }));

      expect(response.status).toBe(403);
      expect(await prisma.guest.count()).toBe(3);
    });
  });

  describe('listing', () => {
    it("returns each event's guests in order from the list and from search", async () => {
      await create({ guests: LINEUP });
      await create({ eventCode: 'EVT-002', name: 'Quiet Evening' });
      // Shuffle the rows physically so the order can't come from insertion.
      await prisma.guest.updateMany({ where: { name: 'Aarav Mehta' }, data: { role: 'Headliner' } });

      const listed = await list();
      const found = await request(app).get('/api/events/search?name=rock').set('Authorization', adminToken);

      const byName = Object.fromEntries(listed.body.map((e: { name: string; guests: unknown }) => [e.name, e.guests]));
      expect(byName['Rock Night']).toEqual(saved(LINEUP));
      expect(byName['Quiet Evening']).toEqual([]);
      expect(found.body[0].guests).toEqual(saved(LINEUP));
    });

    it('keeps the guests in the response after adding seats', async () => {
      const { body } = await create({ guests: LINEUP });

      const response = await request(app)
        .post(`/api/events/${body.id}/add-seats`)
        .set('Authorization', adminToken)
        .send({ seats: 5 });

      expect(response.body.guests).toEqual(saved(LINEUP));
    });
  });

  it('deletes the guests together with their event', async () => {
    const { body } = await create({ guests: LINEUP });

    const response = await request(app).delete(`/api/events/${body.id}`).set('Authorization', adminToken);

    expect(response.status).toBe(204);
    expect(await prisma.guest.count()).toBe(0);
  });
});

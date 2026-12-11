import type { EventCategory } from '../generated/prisma/client';
import { prisma } from '../lib/prisma';
import { DEMO_GUESTS } from './demoGuests';

interface DemoEvent {
  eventCode: string;
  name: string;
  /** "Place, City" */
  venue: string;
  category: EventCategory;
  daysFromNow: number;
  /** Start time in India, 24-hour "HH:mm". */
  time: string;
  /** In rupees. */
  price: number;
  totalSeats: number;
  seatsAvailable: number;
}

const DEMO_EVENTS: DemoEvent[] = [
  { eventCode: 'DEMO-CON-1', name: 'Sufi Nights Under the Stars', venue: 'Jawaharlal Nehru Stadium, Delhi', category: 'CONCERT', daysFromNow: 9, time: '19:00', price: 2000, totalSeats: 1200, seatsAvailable: 486 },
  { eventCode: 'DEMO-THE-1', name: 'Hamlet: A Modern Retelling', venue: 'Prithvi Theatre, Mumbai', category: 'THEATRE', daysFromNow: 14, time: '18:30', price: 600, totalSeats: 200, seatsAvailable: 3 },
  { eventCode: 'DEMO-SPO-1', name: 'Pune Half Marathon', venue: 'Shiv Chhatrapati Sports Complex, Pune', category: 'SPORTS', daysFromNow: 21, time: '06:00', price: 800, totalSeats: 3000, seatsAvailable: 1140 },
  { eventCode: 'DEMO-CNF-1', name: 'India Developer Summit', venue: 'International Convention Centre, Bengaluru', category: 'CONFERENCE', daysFromNow: 28, time: '09:30', price: 4999, totalSeats: 800, seatsAvailable: 215 },
  { eventCode: 'DEMO-CON-2', name: 'Indie Music Festival', venue: 'Mahalaxmi Race Course, Mumbai', category: 'CONCERT', daysFromNow: 35, time: '16:00', price: 3500, totalSeats: 5000, seatsAvailable: 0 },
  { eventCode: 'DEMO-THE-2', name: 'Kathak: Stories in Motion', venue: 'Ravindra Bharathi, Hyderabad', category: 'THEATRE', daysFromNow: 42, time: '19:30', price: 450, totalSeats: 350, seatsAvailable: 190 },
  { eventCode: 'DEMO-SPO-2', name: 'Kolkata Football Derby', venue: 'Salt Lake Stadium, Kolkata', category: 'SPORTS', daysFromNow: 49, time: '17:00', price: 350, totalSeats: 8000, seatsAvailable: 5230 },
  { eventCode: 'DEMO-CNF-2', name: 'Startup Founders Conclave', venue: 'Chennai Trade Centre, Chennai', category: 'CONFERENCE', daysFromNow: 56, time: '10:00', price: 2500, totalSeats: 400, seatsAvailable: 8 },
  { eventCode: 'DEMO-CON-3', name: 'Classical Evenings: Sitar and Tabla', venue: 'Jawahar Kala Kendra, Jaipur', category: 'CONCERT', daysFromNow: 63, time: '18:00', price: 750, totalSeats: 500, seatsAvailable: 320 },
  { eventCode: 'DEMO-THE-3', name: 'The Great Indian Comedy Play', venue: 'Tagore Theatre, Chandigarh', category: 'THEATRE', daysFromNow: 70, time: '20:00', price: 500, totalSeats: 600, seatsAvailable: 410 },
];

/** `time` India Standard Time, `days` after `now`. */
function startsAt(now: Date, days: number, time: string): Date {
  const day = new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return new Date(`${day}T${time}:00+05:30`);
}

/** Gives each demo event its lineup, unless it already has guests. */
async function seedGuests(): Promise<void> {
  const bare = await prisma.event.findMany({
    where: { eventCode: { in: Object.keys(DEMO_GUESTS) }, guests: { none: {} } },
    select: { id: true, eventCode: true },
  });
  await prisma.guest.createMany({
    data: bare.flatMap(({ id, eventCode }) =>
      DEMO_GUESTS[eventCode].map(([name, role], order) => ({ eventId: id, name, role, order })),
    ),
  });
}

/**
 * Adds the demo events that are missing, then lineups for any without one.
 * Idempotent: an event whose code already exists is otherwise left alone, so
 * re-running never undoes bookings or admin edits. Returns the events added.
 */
export async function seedEvents(now = new Date()): Promise<number> {
  const { count } = await prisma.event.createMany({
    data: DEMO_EVENTS.map(({ daysFromNow, time, price, ...event }) => ({
      ...event,
      dateTime: startsAt(now, daysFromNow, time),
      ticketPrice: price * 100,
    })),
    skipDuplicates: true,
  });
  await seedGuests();
  return count;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export const CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Guest {
  id: string;
  name: string;
  /** "Headliner", "Keynote speaker", "Team captain"... */
  role: string;
  /** Place in the lineup, from 0. */
  order: number;
}

export interface Event {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: Category;
  /** ISO 8601, UTC. */
  dateTime: string;
  /** In paise. */
  ticketPrice: number;
  seatsAvailable: number;
  /** Capacity, including seats already booked. */
  totalSeats: number;
  /** The lineup, in order. */
  guests: Guest[];
}

export interface Booking {
  id: string;
  tickets: number;
  /** In paise, fixed at booking time. */
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  /** Bookings come without the lineup. */
  event: Omit<Event, 'guests'>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export const CATEGORIES = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const;
export type Category = (typeof CATEGORIES)[number];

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
}

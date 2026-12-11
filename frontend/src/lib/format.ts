import type { Category } from '../api/types';

/** The API stores money as whole paise: 150000 -> "₹1,500". */
export function formatPrice(paise: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export const rupeesToPaise = (rupees: string) => Math.round(Number(rupees) * 100);

/** In the viewer's own time zone. */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export const categoryLabel = (category: Category) => category[0] + category.slice(1).toLowerCase();

/** An ISO date as the local "YYYY-MM-DDTHH:mm" that <input type="datetime-local"> takes. */
export function toDateTimeInput(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function seatsLabel(seats: number): string {
  if (seats === 0) return 'No seats left';
  return `${seats} ${seats === 1 ? 'seat' : 'seats'} left`;
}

export const ticketCount = (tickets: number) => `${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`;

/** The short form of a booking's id that people can read out. */
export const bookingCode = (id: string) => `#${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;

import type { Booking } from '../api/types';
import { formatPrice } from './format';

/** "2 confirmed bookings · ₹6,949 total", or null when none is confirmed. */
export function bookingSummary(bookings: Pick<Booking, 'status' | 'totalPrice'>[]): string | null {
  const confirmed = bookings.filter((booking) => booking.status === 'CONFIRMED');
  if (confirmed.length === 0) return null;

  const total = confirmed.reduce((sum, booking) => sum + booking.totalPrice, 0);
  const noun = confirmed.length === 1 ? 'booking' : 'bookings';
  return `${confirmed.length} confirmed ${noun} · ${formatPrice(total)} total`;
}

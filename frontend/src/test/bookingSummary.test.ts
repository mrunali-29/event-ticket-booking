import { describe, expect, it } from 'vitest';
import { bookingSummary } from '../lib/bookingSummary';

const booking = (totalPrice: number, status: 'CONFIRMED' | 'CANCELLED' = 'CONFIRMED') => ({ totalPrice, status });

describe('bookingSummary', () => {
  it('counts the confirmed bookings and adds up their totals', () => {
    expect(bookingSummary([booking(200000), booking(494900)])).toBe('2 confirmed bookings · ₹6,949 total');
  });

  it('leaves cancelled bookings out of both', () => {
    expect(bookingSummary([booking(200000), booking(999900, 'CANCELLED')])).toBe('1 confirmed booking · ₹2,000 total');
  });

  it('keeps the paise when there are any', () => {
    expect(bookingSummary([booking(49950)])).toBe('1 confirmed booking · ₹499.50 total');
  });

  it('counts a free booking', () => {
    expect(bookingSummary([booking(0)])).toBe('1 confirmed booking · ₹0 total');
  });

  it('is nothing when no booking is confirmed', () => {
    expect(bookingSummary([booking(200000, 'CANCELLED')])).toBeNull();
    expect(bookingSummary([])).toBeNull();
  });
});

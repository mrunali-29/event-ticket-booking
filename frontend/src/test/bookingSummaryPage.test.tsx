import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, inDays } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const me = { 'GET /api/auth/me': { body: USER } };

const aBooking = (id: string, totalPrice: number, status = 'CONFIRMED') => ({
  id,
  tickets: 1,
  totalPrice,
  status,
  bookedAt: inDays(-1),
  event: anEvent({ id: `event-${id}`, name: `Event ${id}` }),
});

const open = () => renderApp('/bookings', { token: 'abc' });

describe('booking summary on My Bookings', () => {
  it('shows how many bookings are confirmed and what they cost', async () => {
    fakeApi({
      ...me,
      'GET /api/bookings/me': {
        body: [aBooking('b1', 200000), aBooking('b2', 494900), aBooking('b3', 100000, 'CANCELLED')],
      },
    });
    open();

    expect(await screen.findByText('2 confirmed bookings · ₹6,949 total')).toBeInTheDocument();
  });

  it('is updated when a booking is cancelled', async () => {
    let cancelled = false;
    fakeApi({
      ...me,
      'GET /api/bookings/me': () => ({
        body: [aBooking('b1', 200000), aBooking('b2', 494900, cancelled ? 'CANCELLED' : 'CONFIRMED')],
      }),
      'POST /api/bookings/b2/cancel': () => {
        cancelled = true;
        return { body: aBooking('b2', 494900, 'CANCELLED') };
      },
    });
    const { user } = open();

    await screen.findByText('2 confirmed bookings · ₹6,949 total');
    await user.click(screen.getAllByRole('button', { name: 'Cancel booking' })[1]);
    await user.click(screen.getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByText('1 confirmed booking · ₹2,000 total')).toBeInTheDocument();
  });

  it('is hidden when every booking is cancelled', async () => {
    fakeApi({ ...me, 'GET /api/bookings/me': { body: [aBooking('b1', 200000, 'CANCELLED')] } });
    open();

    await screen.findByRole('article', { name: 'Event b1' });
    expect(screen.queryByText(/confirmed booking/)).not.toBeInTheDocument();
  });
});

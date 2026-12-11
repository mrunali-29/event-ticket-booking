import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, inDays } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const me = { 'GET /api/auth/me': { body: USER } };

function aBooking(id: string, eventName: string, overrides: { status?: string; dateTime?: string } = {}) {
  return {
    id,
    userId: USER.id,
    eventId: `event-${id}`,
    tickets: 2,
    totalPrice: 300000,
    status: overrides.status ?? 'CONFIRMED',
    bookedAt: inDays(-2),
    event: anEvent({ id: `event-${id}`, name: eventName, dateTime: overrides.dateTime ?? inDays(10) }),
  };
}

const open = () => renderApp('/bookings', { token: 'abc' });
const row = (name: string) => screen.findByRole('article', { name });

describe('My Bookings', () => {
  it('lists each booking with its status, tickets and total', async () => {
    fakeApi({
      ...me,
      'GET /api/bookings/me': {
        body: [aBooking('b1', 'Arijit Live'), aBooking('b2', 'Tech Summit', { status: 'CANCELLED' })],
      },
    });
    open();

    const confirmed = await row('Arijit Live');
    expect(confirmed).toHaveTextContent('Confirmed');
    expect(confirmed).toHaveTextContent('2 tickets');
    expect(confirmed).toHaveTextContent('₹3,000');
    expect(await row('Tech Summit')).toHaveTextContent('Cancelled');
  });

  it('shows a short booking ID on each ticket', async () => {
    fakeApi({
      ...me,
      'GET /api/bookings/me': { body: [aBooking('3f9a1c2e-7b4d-4c11-9a52-000000000000', 'Arijit Live')] },
    });
    open();

    expect(await row('Arijit Live')).toHaveTextContent('Booking ID#3F9A1C2E');
  });

  it('offers Cancel on a confirmed booking for an upcoming event', async () => {
    fakeApi({ ...me, 'GET /api/bookings/me': { body: [aBooking('b1', 'Arijit Live')] } });
    open();

    expect(within(await row('Arijit Live')).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
  });

  it('hides Cancel on a cancelled booking', async () => {
    fakeApi({ ...me, 'GET /api/bookings/me': { body: [aBooking('b1', 'Arijit Live', { status: 'CANCELLED' })] } });
    open();

    expect(within(await row('Arijit Live')).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
  });

  it('hides Cancel once the event has started', async () => {
    fakeApi({ ...me, 'GET /api/bookings/me': { body: [aBooking('b1', 'Arijit Live', { dateTime: inDays(-1) })] } });
    open();

    const started = await row('Arijit Live');
    expect(within(started).queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument();
    expect(started).toHaveTextContent('Event started');
  });

  it('cancels after a confirmation, then shows the new status', async () => {
    let status = 'CONFIRMED';
    const calls = fakeApi({
      ...me,
      'GET /api/bookings/me': () => ({ body: [aBooking('b1', 'Arijit Live', { status })] }),
      'POST /api/bookings/b1/cancel': () => {
        status = 'CANCELLED';
        return { body: {} };
      },
    });
    const { user } = open();

    await user.click(within(await row('Arijit Live')).getByRole('button', { name: 'Cancel booking' }));
    expect(calls.some((c) => c.method === 'POST')).toBe(false);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByText('Booking for Arijit Live cancelled')).toBeInTheDocument();
    expect(await within(await row('Arijit Live')).findByText('Cancelled')).toBeInTheDocument();
  });

  it("shows the server's error if cancelling fails", async () => {
    fakeApi({
      ...me,
      'GET /api/bookings/me': { body: [aBooking('b1', 'Arijit Live')] },
      'POST /api/bookings/b1/cancel': { status: 409, body: { message: 'This booking is already cancelled' } },
    });
    const { user } = open();

    await user.click(within(await row('Arijit Live')).getByRole('button', { name: 'Cancel booking' }));
    await user.click(screen.getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This booking is already cancelled');
  });

  it('has an empty state, reachable from the navigation', async () => {
    fakeApi({ ...me, 'GET /api/events': { body: [] }, 'GET /api/bookings/me': { body: [] } });
    const { user } = renderApp('/', { token: 'abc' });

    await user.click(await screen.findByRole('link', { name: 'My bookings' }));

    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
  });

  it('has an error state', async () => {
    fakeApi({ ...me, 'GET /api/bookings/me': { status: 500, body: { message: 'Internal server error' } } });
    open();

    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
  });
});

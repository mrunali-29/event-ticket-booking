import { screen, waitFor, waitForElementToBeRemoved, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, inDays } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const me = { 'GET /api/auth/me': { body: USER } };

async function openWith(event: ReturnType<typeof anEvent>, routes: Parameters<typeof fakeApi>[0] = {}) {
  const calls = fakeApi({ ...me, 'GET /api/events': { body: [event] }, ...routes });
  const view = renderApp('/', { token: 'abc' });
  const card = await screen.findByRole('article', { name: 'Arijit Live' });
  return { ...view, calls, card, book: within(card).getByRole('button', { name: 'Book' }) };
}

describe('Book button', () => {
  it('is disabled and says "Sold out" when no seats are left', async () => {
    const { card, book } = await openWith(anEvent({ seatsAvailable: 0 }));

    expect(book).toBeDisabled();
    expect(within(card).getByText('Sold out')).toBeVisible();
    expect(book).toHaveAccessibleDescription('Sold out');
  });

  it('is disabled and says "Event started" once the event has started', async () => {
    const { card, book } = await openWith(anEvent({ dateTime: inDays(-1) }));

    expect(book).toBeDisabled();
    expect(within(card).getByText('Event started')).toBeVisible();
    expect(book).toHaveAccessibleDescription('Event started');
  });

  it('is enabled, with no reason shown, when the event can be booked', async () => {
    const { card, book } = await openWith(anEvent());

    expect(book).toBeEnabled();
    expect(within(card).queryByText(/Sold out|Event started/)).not.toBeInTheDocument();
  });
});

describe('ticket picker', () => {
  it('shows the total, books the chosen number and confirms with a toast', async () => {
    const { user, calls, book } = await openWith(anEvent(), {
      'POST /api/events/e1/book': { status: 201, body: { id: 'b1' } },
    });

    await user.click(book);
    const dialog = screen.getByRole('dialog', { name: 'Book Arijit Live' });
    await user.click(within(dialog).getByRole('button', { name: 'More tickets' }));
    await user.click(within(dialog).getByRole('button', { name: 'More tickets' }));
    expect(within(dialog).getByLabelText('Number of tickets')).toHaveValue(3);
    expect(dialog).toHaveTextContent('₹4,500');

    await user.click(within(dialog).getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByText('Booked 3 tickets for Arijit Live')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({ tickets: 3 });
    // The list is reloaded so the seat count is current.
    await waitFor(() => expect(calls.filter((c) => c.path === '/api/events')).toHaveLength(2));
  });

  it("shows the server's error in a toast", async () => {
    const { user, book } = await openWith(anEvent(), {
      'POST /api/events/e1/book': { status: 409, body: { message: 'Not enough seats available' } },
    });

    await user.click(book);
    await user.click(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats available');
  });

  it('does not allow more tickets than there are seats, or fewer than one', async () => {
    const { user, book } = await openWith(anEvent({ seatsAvailable: 2 }));

    await user.click(book);
    const input = screen.getByLabelText('Number of tickets');
    await user.clear(input);
    await user.type(input, '3');

    expect(screen.getByText('Choose between 1 and 2 tickets')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();

    await user.clear(input);
    await user.type(input, '0');
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeDisabled();
  });

  it('closes with Escape without booking', async () => {
    const { user, calls, book } = await openWith(anEvent());

    await user.click(book);
    const dialog = screen.getByRole('dialog');
    const closed = waitForElementToBeRemoved(dialog);
    await user.keyboard('{Escape}');
    await closed;

    expect(calls.some((c) => c.method === 'POST')).toBe(false);
  });
});

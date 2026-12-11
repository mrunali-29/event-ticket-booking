import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, inDays } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const me = { 'GET /api/auth/me': { body: USER } };

async function cardFor(overrides: Record<string, unknown>) {
  fakeApi({ ...me, 'GET /api/events': { body: [anEvent(overrides)] } });
  renderApp('/', { token: 'abc' });
  return screen.findByRole('article', { name: 'Arijit Live' });
}

describe('category cover', () => {
  it.each([
    ['CONCERT', 'sound-waves'],
    ['CONFERENCE', 'network'],
    ['SPORTS', 'track'],
    ['THEATRE', 'curtains'],
  ])('gives a %s card its own colour and %s pattern', async (category, pattern) => {
    const card = within(await cardFor({ category }));

    const cover = card.getByTestId('event-cover');
    expect(cover).toHaveAttribute('data-category', category);
    expect(within(cover).getByTestId(`pattern-${pattern}`)).toBeInTheDocument();
  });
});

describe('sold-out card', () => {
  it('is greyed out, with a "Sold out" ribbon', async () => {
    const card = within(await cardFor({ seatsAvailable: 0 }));

    expect(card.getByTestId('sold-out-ribbon')).toHaveTextContent('Sold out');
    expect(card.getByTestId('event-cover')).toHaveClass('grayscale');
  });

  it('has neither while seats remain', async () => {
    const card = within(await cardFor({}));

    expect(card.queryByTestId('sold-out-ribbon')).not.toBeInTheDocument();
    expect(card.getByTestId('event-cover')).not.toHaveClass('grayscale');
  });
});

describe('My Bookings stripe', () => {
  it("has a stripe in the event's category colour", async () => {
    fakeApi({
      ...me,
      'GET /api/bookings/me': {
        body: [
          {
            id: 'b1',
            tickets: 1,
            totalPrice: 150000,
            status: 'CONFIRMED',
            bookedAt: inDays(-1),
            event: anEvent({ category: 'THEATRE' }),
          },
        ],
      },
    });
    renderApp('/bookings', { token: 'abc' });

    const ticket = within(await screen.findByRole('article', { name: 'Arijit Live' }));
    expect(ticket.getByTestId('category-stripe')).toHaveClass('bg-theatre');
  });
});

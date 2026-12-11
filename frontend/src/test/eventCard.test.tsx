import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

async function cardFor(overrides: Record<string, unknown>) {
  fakeApi({ 'GET /api/auth/me': { body: USER }, 'GET /api/events': { body: [anEvent(overrides)] } });
  renderApp('/', { token: 'abc' });
  return within(await screen.findByRole('article', { name: 'Arijit Live' }));
}

describe('event card', () => {
  it('has a calendar badge with the day and month', async () => {
    const card = await cardFor({ dateTime: '2030-03-15T12:00:00.000Z' });

    expect(card.getByTestId('date-badge')).toHaveTextContent('15Mar');
  });

  it('shows how full the event is as a progress bar', async () => {
    const card = await cardFor({ seatsAvailable: 25, totalSeats: 100 });

    const bar = card.getByRole('progressbar', { name: 'Seats booked' });
    expect(bar).toHaveAttribute('aria-valuenow', '75');
    expect(bar).toHaveAttribute('aria-valuetext', '25 of 100 seats left');
  });

  it.each([1, 3, 9])('warns "Only %i left!" under 10 seats', async (seats) => {
    const card = await cardFor({ seatsAvailable: seats });

    expect(card.getByText(`Only ${seats} left!`)).toBeInTheDocument();
  });

  it.each([0, 10, 42])('has no such warning with %i seats', async (seats) => {
    const card = await cardFor({ seatsAvailable: seats });

    expect(card.queryByText(/Only \d+ left!/)).not.toBeInTheDocument();
  });

  it('marks a sold-out event with a "Sold out" ribbon', async () => {
    const card = await cardFor({ seatsAvailable: 0 });

    expect(card.getByTestId('sold-out-ribbon')).toHaveTextContent('Sold out');
  });

  it('has no ribbon while seats remain', async () => {
    const card = await cardFor({});

    expect(card.queryByTestId('sold-out-ribbon')).not.toBeInTheDocument();
  });
});

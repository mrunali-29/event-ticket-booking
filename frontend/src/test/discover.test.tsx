import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { anEvent, inDays } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const events = [
  anEvent({ id: 'quiet', name: 'Quiet Talk', category: 'CONFERENCE', dateTime: inDays(3), seatsAvailable: 90 }),
  anEvent({ id: 'hot', name: 'Hot Gig', dateTime: inDays(12), seatsAvailable: 5 }),
  anEvent({ id: 'warm', name: 'Warm Play', category: 'THEATRE', dateTime: inDays(30), seatsAvailable: 15 }),
  anEvent({ id: 'full', name: 'Full House', dateTime: inDays(40), seatsAvailable: 0 }),
];

async function openDashboard(list = events) {
  const calls = fakeApi({
    'GET /api/auth/me': { body: USER },
    'GET /api/events': { body: list },
    'GET /api/events/search': { body: [list[0]] },
  });
  const view = renderApp('/', { token: 'abc' });
  await screen.findByRole('heading', { name: 'All events' });
  await screen.findAllByRole('article');
  return { ...view, calls };
}

describe('featured event', () => {
  it('shows the soonest high-demand event with its details', async () => {
    await openDashboard();

    const featured = screen.getByRole('region', { name: 'Featured event' });
    expect(featured).toHaveTextContent('Hot Gig');
    expect(featured).toHaveTextContent('DY Patil Stadium, Mumbai');
    expect(featured).toHaveTextContent('₹1,500');
  });

  it('can be booked straight from the banner', async () => {
    const { user } = await openDashboard();

    await user.click(within(screen.getByRole('region', { name: 'Featured event' })).getByRole('button', { name: 'Book now' }));

    expect(screen.getByRole('dialog', { name: 'Book Hot Gig' })).toBeInTheDocument();
  });

  it('is not shown when nothing can be booked', async () => {
    await openDashboard([events[3]]);

    expect(screen.queryByRole('region', { name: 'Featured event' })).not.toBeInTheDocument();
  });
});

describe('Selling fast', () => {
  it('lists only events over 80% booked that still have seats', async () => {
    await openDashboard();

    const items = within(screen.getByRole('region', { name: 'Selling fast' })).getAllByRole('listitem');
    expect(items.map((item) => within(item).getByRole('heading').textContent)).toEqual(['Hot Gig', 'Warm Play']);
    expect(items[0]).toHaveTextContent('95% booked');
  });

  it('is left out when no event is selling fast', async () => {
    await openDashboard([events[0]]);

    expect(screen.queryByRole('region', { name: 'Selling fast' })).not.toBeInTheDocument();
  });
});

describe('Browse by category', () => {
  const tiles = () => within(screen.getByRole('group', { name: 'Browse by category' }));

  it('has a tile per category with its number of events', async () => {
    await openDashboard();

    expect(tiles().getByRole('button', { name: 'Concert 2 events' })).toBeInTheDocument();
    expect(tiles().getByRole('button', { name: 'Conference 1 event' })).toBeInTheDocument();
    expect(tiles().getByRole('button', { name: 'Sports 0 events' })).toBeInTheDocument();
    expect(tiles().getByRole('button', { name: 'Theatre 1 event' })).toBeInTheDocument();
  });

  it('filters the grid when a tile is clicked, and again to clear', async () => {
    const { user, calls } = await openDashboard();
    const tile = tiles().getByRole('button', { name: 'Theatre 1 event' });

    await user.click(tile);

    expect(tile).toHaveAttribute('aria-pressed', 'true');
    const chips = within(screen.getByRole('group', { name: 'Category' }));
    expect(chips.getByRole('button', { name: 'Theatre' })).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(calls.at(-1)?.query.get('category')).toBe('THEATRE'));

    await user.click(tile);
    expect(chips.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('searching by name', () => {
  it('puts the highlights away so the results are in view', async () => {
    const { user } = await openDashboard();

    await user.type(screen.getByRole('searchbox', { name: 'Search events' }), 'quiet');

    expect(screen.queryByRole('region', { name: 'Featured event' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Selling fast' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Browse by category' })).not.toBeInTheDocument();
  });
});

describe('starting soon', () => {
  it('labels a card whose event is within a week, and no other', async () => {
    await openDashboard();

    expect(screen.getByRole('article', { name: 'Quiet Talk' })).toHaveTextContent('Starts in 3 days');
    expect(screen.getByRole('article', { name: 'Hot Gig' })).not.toHaveTextContent(/Starts/);
  });
});

describe('stats count-up', () => {
  it('counts up to the real numbers when motion is allowed', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    await openDashboard();

    await waitFor(() => expect(screen.getByRole('region', { name: 'Quick stats' })).toHaveTextContent('4 upcoming events'));
  });
});

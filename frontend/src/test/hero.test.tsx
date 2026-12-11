import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const me = { 'GET /api/auth/me': { body: USER } };
const events = [
  anEvent({ id: '1', name: 'A', venue: 'Prithvi Theatre, Mumbai' }),
  anEvent({ id: '2', name: 'B', venue: 'Race Course, Mumbai' }),
  anEvent({ id: '3', name: 'C', venue: 'Salt Lake Stadium, Kolkata' }),
];

describe('dashboard hero', () => {
  it('shows a tagline with quick stats for upcoming events and cities', async () => {
    fakeApi({ ...me, 'GET /api/events': { body: events } });
    renderApp('/', { token: 'abc' });

    expect(await screen.findByRole('heading', { level: 1, name: 'Find your next great night out' })).toBeInTheDocument();
    const stats = await screen.findByRole('region', { name: 'Quick stats' });
    expect(stats).toHaveTextContent('3 upcoming events');
    expect(stats).toHaveTextContent('2 cities');
  });

  it('searches events by name from the big search bar, keeping the stats for everything', async () => {
    const calls = fakeApi({ ...me, 'GET /api/events': { body: events }, 'GET /api/events/search': { body: [events[0]] } });
    const { user } = renderApp('/', { token: 'abc' });

    await user.type(await screen.findByRole('searchbox', { name: 'Search events' }), 'abc');

    await waitFor(() => expect(calls.at(-1)?.query.get('name')).toBe('abc'));
    expect(screen.getByRole('region', { name: 'Quick stats' })).toHaveTextContent('3 upcoming events');
  });
});

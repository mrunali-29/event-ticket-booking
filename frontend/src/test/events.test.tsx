import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const me = { 'GET /api/auth/me': { body: USER } };
const open = () => renderApp('/', { token: 'abc' });

describe('events dashboard', () => {
  it('shows each upcoming event as a card with its details', async () => {
    fakeApi({ ...me, 'GET /api/events': { body: [anEvent({ dateTime: '2030-03-15T12:00:00.000Z' })] } });
    open();

    const card = await screen.findByRole('article', { name: 'Arijit Live' });
    expect(card).toHaveTextContent('DY Patil Stadium, Mumbai');
    expect(card).toHaveTextContent('Concert');
    expect(card).toHaveTextContent('15 Mar 2030');
    expect(card).toHaveTextContent('₹1,500');
    expect(card).toHaveTextContent('42 seats left');
  });

  it('shows a loading state, then an empty state when there are no events', async () => {
    fakeApi({ ...me, 'GET /api/events': { body: [] } });
    open();

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
    expect(await screen.findByText('No upcoming events')).toBeInTheDocument();
  });

  it('shows an error state with a retry', async () => {
    let attempts = 0;
    fakeApi({
      ...me,
      'GET /api/events': () =>
        ++attempts === 1 ? { status: 500, body: { message: 'Internal server error' } } : { body: [anEvent()] },
    });
    const { user } = open();

    expect(await screen.findByRole('alert')).toHaveTextContent('Internal server error');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('article', { name: 'Arijit Live' })).toBeInTheDocument();
  });
});

describe('search and filters', () => {
  const routes = {
    ...me,
    'GET /api/events': { body: [anEvent()] },
    'GET /api/events/search': { body: [anEvent({ id: 'e2', name: 'Tech Summit', category: 'CONFERENCE' })] },
  };

  it('searches by name, venue and category', async () => {
    const calls = fakeApi(routes);
    const { user } = open();
    await screen.findByRole('article', { name: 'Arijit Live' });

    await user.type(screen.getByLabelText('Search events'), 'summit');
    await user.click(screen.getByRole('button', { name: /More filters/ }));
    await user.type(screen.getByLabelText('Venue'), 'pune');
    await user.click(screen.getByRole('button', { name: 'Conference' }));

    expect(await screen.findByRole('article', { name: 'Tech Summit' })).toBeInTheDocument();
    await waitFor(() =>
      expect(Object.fromEntries(calls.at(-1)!.query)).toEqual({
        name: 'summit',
        venue: 'pune',
        category: 'CONFERENCE',
      }),
    );
  });

  it("filters by whole local days and by price, converting rupees to paise", async () => {
    const calls = fakeApi(routes);
    const { user } = open();
    await screen.findByRole('article', { name: 'Arijit Live' });

    await user.click(screen.getByRole('button', { name: /More filters/ }));
    await user.type(screen.getByLabelText('From date'), '2030-01-01');
    await user.type(screen.getByLabelText('To date'), '2030-01-31');
    await user.type(screen.getByLabelText('Min price (₹)'), '100');
    await user.type(screen.getByLabelText('Max price (₹)'), '2500.50');

    await waitFor(() =>
      expect(Object.fromEntries(calls.at(-1)!.query)).toEqual({
        from: new Date('2030-01-01T00:00:00').toISOString(),
        to: new Date('2030-01-31T23:59:59.999').toISOString(),
        minPrice: '10000',
        maxPrice: '250050',
      }),
    );
  });

  it('explains an impossible price range', async () => {
    fakeApi(routes);
    const { user } = open();

    await user.click(await screen.findByRole('button', { name: /More filters/ }));
    await user.type(screen.getByLabelText('Min price (₹)'), '500');
    await user.type(screen.getByLabelText('Max price (₹)'), '100');

    expect(await screen.findByText('Min price cannot be more than max price')).toBeInTheDocument();
  });

  it('says when nothing matches, and can clear the filters', async () => {
    fakeApi({ ...routes, 'GET /api/events/search': { body: [] } });
    const { user } = open();
    await screen.findByRole('article', { name: 'Arijit Live' });

    await user.type(screen.getByLabelText('Search events'), 'zzz');
    const empty = (await screen.findByText('No events match your filters')).parentElement!;
    await user.click(within(empty).getByRole('button', { name: 'Clear filters' }));

    expect(await screen.findByRole('article', { name: 'Arijit Live' })).toBeInTheDocument();
    expect(screen.getByLabelText('Search events')).toHaveValue('');
  });
});

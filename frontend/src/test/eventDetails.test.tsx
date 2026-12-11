import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, guests } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const NAMES = ['Aarav Mehta', 'Diya Kulkarni', 'Kabir Rao', 'Meera Iyer', 'Rohan Das'];
const me = { 'GET /api/auth/me': { body: USER } };

function serve(overrides: Record<string, unknown> = {}) {
  fakeApi({ ...me, 'GET /api/events': { body: [anEvent({ guests: guests(...NAMES), ...overrides })] } });
}

async function openDetails(overrides: Record<string, unknown> = {}) {
  serve(overrides);
  const view = renderApp('/events/e1', { token: 'abc' });
  await screen.findByRole('heading', { level: 1, name: 'Arijit Live' });
  return view;
}

describe('opening the details page', () => {
  it('happens when an event card is clicked', async () => {
    serve();
    const { user } = renderApp('/', { token: 'abc' });

    const card = within(await screen.findByRole('article', { name: 'Arijit Live' }));
    await user.click(card.getByRole('link', { name: 'Arijit Live' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Arijit Live' })).toBeInTheDocument();
  });

  it.each([
    ['', {}],
    [' sold-out', { seatsAvailable: 0 }],
  ])('covers the whole%s card with the link', async (_case, overrides) => {
    serve(overrides);
    renderApp('/', { token: 'abc' });

    const card = await screen.findByRole('article', { name: 'Arijit Live' });
    const link = within(card).getByTestId('card-link');
    // Directly inside the card, so no filtered wrapper can shrink its reach.
    expect(link.parentElement).toBe(card);
    expect(link).toHaveAttribute('href', '/events/e1');
  });

  it('does not happen when the card\'s Book button is clicked', async () => {
    serve();
    const { user } = renderApp('/', { token: 'abc' });

    const card = within(await screen.findByRole('article', { name: 'Arijit Live' }));
    await user.click(card.getByRole('button', { name: 'Book' }));

    expect(screen.getByRole('dialog', { name: 'Book Arijit Live' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1, name: 'Arijit Live' })).not.toBeInTheDocument();
  });
});

describe('event details page', () => {
  it('shows the category cover and all the details', async () => {
    await openDetails();

    const main = screen.getByRole('main');
    expect(within(main).getByTestId('event-cover')).toHaveAttribute('data-category', 'CONCERT');
    for (const text of ['DY Patil Stadium, Mumbai', 'Concert', 'CON-1', '₹1,500', '42 seats left']) {
      expect(main).toHaveTextContent(text);
    }
  });

  it('lists every guest in order with an avatar, name and role', async () => {
    await openDetails();

    const items = within(screen.getByRole('region', { name: 'Artists' })).getAllByRole('listitem');
    expect(items).toHaveLength(5);
    items.forEach((item, i) => {
      expect(item).toHaveTextContent(NAMES[i]);
      expect(item).toHaveTextContent(i === 0 ? 'Headliner' : 'Vocalist');
      expect(within(item).getByTestId('guest-avatar')).toBeInTheDocument();
    });
  });

  it.each([
    ['CONCERT', 'Artists'],
    ['CONFERENCE', 'Speakers'],
    ['SPORTS', 'Athletes'],
    ['THEATRE', 'Cast'],
  ])('titles the lineup of a %s "%s"', async (category, title) => {
    await openDetails({ category });

    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
  });

  it('says so when no lineup has been announced', async () => {
    await openDetails({ guests: [] });

    expect(screen.getByRole('region', { name: 'Artists' })).toHaveTextContent('Lineup to be announced');
  });

  it('can book from the page', async () => {
    const { user } = await openDetails();

    await user.click(screen.getByRole('button', { name: 'Book' }));

    expect(screen.getByRole('dialog', { name: 'Book Arijit Live' })).toBeInTheDocument();
  });

  it('disables Book and says why when sold out', async () => {
    await openDetails({ seatsAvailable: 0 });

    expect(screen.getByRole('button', { name: 'Book' })).toBeDisabled();
    expect(screen.getByRole('main')).toHaveTextContent('Sold out');
  });

  it('says when the event is not among the upcoming ones', async () => {
    serve();
    renderApp('/events/nope', { token: 'abc' });

    expect(await screen.findByText('Event not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'All events' })).toHaveAttribute('href', '/');
  });
});

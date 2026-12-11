import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, guests } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const NAMES = ['Aarav Mehta', 'Diya Kulkarni', 'Kabir Rao', 'Meera Iyer', 'Rohan Das'];

async function cardWith(count: number) {
  fakeApi({
    'GET /api/auth/me': { body: USER },
    'GET /api/events': { body: [anEvent({ guests: guests(...NAMES.slice(0, count)) })] },
  });
  renderApp('/', { token: 'abc' });
  return within(await screen.findByRole('article', { name: 'Arijit Live' }));
}

describe('"Featuring" row on an event card', () => {
  it('shows three avatars with initials and "+2 more" for five guests', async () => {
    const card = await cardWith(5);

    const avatars = card.getAllByTestId('guest-avatar');
    expect(avatars.map((a) => a.textContent)).toEqual(['AM', 'DK', 'KR']);
    expect(card.getByText('+2 more')).toBeInTheDocument();
    expect(card.getByText('Featuring Aarav Mehta & 4 more')).toBeInTheDocument();
  });

  it('shows "+1 more" for four guests', async () => {
    const card = await cardWith(4);

    expect(card.getByText('+1 more')).toBeInTheDocument();
    expect(card.getByText('Featuring Aarav Mehta & 3 more')).toBeInTheDocument();
  });

  it('has no "+N more" bubble when all three fit', async () => {
    const card = await cardWith(3);

    expect(card.getAllByTestId('guest-avatar')).toHaveLength(3);
    expect(card.queryByText(/^\+\d+ more$/)).not.toBeInTheDocument();
    expect(card.getByText('Featuring Aarav Mehta & 2 more')).toBeInTheDocument();
  });

  it('names a single guest alone', async () => {
    const card = await cardWith(1);

    expect(card.getByText('Featuring Aarav Mehta')).toBeInTheDocument();
  });

  it('colours the avatars by category', async () => {
    const card = await cardWith(1);

    expect(card.getByTestId('guest-avatar')).toHaveClass('bg-concert');
  });

  it('is left out when there are no guests', async () => {
    const card = await cardWith(0);

    expect(card.queryByText(/Featuring/)).not.toBeInTheDocument();
    expect(card.queryByTestId('guest-avatar')).not.toBeInTheDocument();
  });
});

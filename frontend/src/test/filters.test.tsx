import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

async function openDashboard() {
  const calls = fakeApi({
    'GET /api/auth/me': { body: USER },
    'GET /api/events': { body: [anEvent()] },
    'GET /api/events/search': { body: [anEvent()] },
  });
  const view = renderApp('/', { token: 'abc' });
  await screen.findByRole('article', { name: 'Arijit Live' });
  const chips = within(screen.getByRole('group', { name: 'Category' }));
  return { ...view, calls, chip: (name: string) => chips.getByRole('button', { name }) };
}

describe('category chips', () => {
  it('offers All and the four categories, with All selected', async () => {
    const { chip } = await openDashboard();

    expect(chip('All')).toHaveAttribute('aria-pressed', 'true');
    for (const name of ['Concert', 'Conference', 'Sports', 'Theatre']) {
      expect(chip(name)).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('filters by the chosen category, and All removes the filter', async () => {
    const { user, chip, calls } = await openDashboard();

    await user.click(chip('Sports'));
    expect(chip('Sports')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('All')).toHaveAttribute('aria-pressed', 'false');
    await waitFor(() => expect(calls.at(-1)?.query.get('category')).toBe('SPORTS'));

    await user.click(chip('All'));
    expect(chip('All')).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('More filters', () => {
  it('keeps the date and price filters tucked away until asked for', async () => {
    const { user } = await openDashboard();
    const toggle = screen.getByRole('button', { name: /More filters/ });

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByLabelText('From date')).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    for (const label of ['Venue', 'From date', 'To date', 'Min price (₹)', 'Max price (₹)']) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
  });

  it('shows how many are set, and keeps them when closed', async () => {
    const { user } = await openDashboard();
    const toggle = screen.getByRole('button', { name: /More filters/ });

    await user.click(toggle);
    await user.type(screen.getByLabelText('Min price (₹)'), '100');
    await user.click(toggle);

    expect(toggle).toHaveTextContent('1');
    await user.click(toggle);
    expect(screen.getByLabelText('Min price (₹)')).toHaveValue(100);
  });
});

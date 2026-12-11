import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { anEvent } from './fixtures';
import { USER, fakeApi, renderApp } from './utils';

const loggedIn = { 'GET /api/auth/me': { body: USER }, 'GET /api/events': { body: [anEvent()] } };
const isDark = () => document.documentElement.classList.contains('dark');

describe('loading', () => {
  it.each(['/', '/bookings'])('shows placeholder shapes rather than a spinner on %s', (path) => {
    fakeApi(loggedIn);
    renderApp(path, { token: 'abc' });

    const loading = screen.getByRole('status');
    expect(loading).toHaveTextContent('Loading');
    expect(within(loading).getAllByTestId('skeleton').length).toBeGreaterThan(0);
  });
});

describe('dark mode', () => {
  it('toggles, and remembers the choice', async () => {
    fakeApi(loggedIn);
    const { user } = renderApp('/', { token: 'abc' });
    expect(isDark()).toBe(false);

    await user.click(await screen.findByRole('button', { name: 'Switch to dark mode' }));

    expect(isDark()).toBe(true);
    expect(localStorage.getItem('theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(isDark()).toBe(false);
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('starts in the remembered theme, on the login page too', () => {
    localStorage.setItem('theme', 'dark');
    fakeApi({});
    renderApp('/login');

    expect(isDark()).toBe(true);
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument();
  });

  it("follows the device's setting until the user chooses", () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    fakeApi({});
    renderApp('/login');

    expect(isDark()).toBe(true);
    expect(localStorage.getItem('theme')).toBeNull();
  });
});

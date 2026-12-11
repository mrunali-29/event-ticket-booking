import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { USER, fakeApi, renderApp } from './utils';

const loggedIn = {
  'GET /api/auth/me': { body: USER },
  'GET /api/events': { body: [] },
};

describe('protected routes', () => {
  it.each(['/', '/bookings', '/admin'])('sends a visitor to the login page from %s', async (path) => {
    fakeApi({});
    renderApp(path);

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('sends the stored token with API requests', async () => {
    const calls = fakeApi(loggedIn);
    renderApp('/', { token: 'abc' });

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(calls.find((c) => c.path === '/api/auth/me')?.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('logs out when the API rejects the token as expired', async () => {
    fakeApi({ 'GET /api/auth/me': { status: 401, body: { message: 'Invalid or expired token' } } });
    renderApp('/', { token: 'stale' });

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});

describe('login', () => {
  it('shows validation errors and sends nothing', async () => {
    const calls = fakeApi({});
    const { user } = renderApp('/login');

    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password is required')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it("shows the server's error for wrong credentials", async () => {
    fakeApi({ 'POST /api/auth/login': { status: 401, body: { message: 'Invalid email or password' } } });
    const { user } = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('stores the token and opens the dashboard', async () => {
    const calls = fakeApi({ ...loggedIn, 'POST /api/auth/login': { body: { token: 'new-token' } } });
    const { user } = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBe('new-token');
    expect(calls[0].body).toEqual({ email: 'asha@example.com', password: 'password123' });
  });
});

describe('register', () => {
  it('shows validation errors and sends nothing', async () => {
    const calls = fakeApi({});
    const { user } = renderApp('/register');

    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it("shows the server's error for a taken email", async () => {
    fakeApi({ 'POST /api/auth/register': { status: 409, body: { message: 'Email is already registered' } } });
    const { user } = renderApp('/register');

    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email is already registered');
  });

  it('creates the account, logs in and opens the dashboard', async () => {
    const calls = fakeApi({
      ...loggedIn,
      'POST /api/auth/register': { status: 201, body: USER },
      'POST /api/auth/login': { body: { token: 'new-token' } },
    });
    const { user } = renderApp('/register');

    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), 'asha@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(calls[0].body).toEqual({ name: 'Asha', email: 'asha@example.com', password: 'password123' });
  });
});

describe('logout', () => {
  it('forgets the token and returns to the login page', async () => {
    fakeApi(loggedIn);
    const { user } = renderApp('/', { token: 'abc' });

    await user.click(await screen.findByRole('button', { name: 'Log out' }));

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    await waitFor(() => expect(localStorage.getItem('token')).toBeNull());
  });
});

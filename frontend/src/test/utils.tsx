import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { App } from '../App';
import { AppProviders } from '../AppProviders';

export interface ApiCall {
  method: string;
  path: string;
  query: URLSearchParams;
  headers: Headers;
  body: unknown;
}

type Reply = { status?: number; body?: unknown };
type Route = Reply | ((call: ApiCall) => Reply);

/**
 * Replaces fetch with a fake backend. Routes are keyed "METHOD /path"; an
 * unlisted request gets a 404 that names it. Returns every call made.
 */
export function fakeApi(routes: Record<string, Route>): ApiCall[] {
  const calls: ApiCall[] = [];

  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input);
    const call: ApiCall = {
      method: init.method ?? 'GET',
      path: url.pathname,
      query: url.searchParams,
      headers: new Headers(init.headers),
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
    };
    calls.push(call);

    const key = `${call.method} ${call.path}`;
    const route = routes[key] ?? { status: 404, body: { message: `No fake for ${key}` } };
    const { status = 200, body } = typeof route === 'function' ? route(call) : route;
    return new Response(status === 204 ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  return calls;
}

export const USER = { id: 'u1', name: 'Asha', email: 'asha@example.com', role: 'USER' };
export const ADMIN = { id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'ADMIN' };

/** Renders the whole app at `path`, logged in if a token is given. */
export function renderApp(path = '/', { token }: { token?: string } = {}) {
  if (token) localStorage.setItem('token', token);
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter initialEntries={[path]}>
      <AppProviders>
        <App />
      </AppProviders>
    </MemoryRouter>,
  );
  return { user, ...view };
}

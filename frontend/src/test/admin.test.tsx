import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent } from './fixtures';
import { ADMIN, USER, fakeApi, renderApp } from './utils';

const asAdmin = { 'GET /api/auth/me': { body: ADMIN }, 'GET /api/events': { body: [anEvent()] } };
const asUser = { 'GET /api/auth/me': { body: USER }, 'GET /api/events': { body: [anEvent()] } };

const openAdmin = () => renderApp('/admin', { token: 'abc' });
const row = () => screen.findByRole('row', { name: /Arijit Live/ });

describe('admin access', () => {
  it('shows an admin the Manage events link', async () => {
    fakeApi(asAdmin);
    renderApp('/', { token: 'abc' });

    expect(await screen.findByRole('link', { name: 'Manage events' })).toBeInTheDocument();
  });

  it('hides it from a USER', async () => {
    fakeApi(asUser);
    renderApp('/', { token: 'abc' });

    await screen.findByRole('article', { name: 'Arijit Live' });
    expect(screen.queryByRole('link', { name: 'Manage events' })).not.toBeInTheDocument();
  });

  it('redirects a USER who types the admin URL', async () => {
    fakeApi(asUser);
    openAdmin();

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add event|Delete|Edit|Add seats/ })).not.toBeInTheDocument();
  });
});

describe('events table', () => {
  it('lists events in a table with their details', async () => {
    fakeApi(asAdmin);
    openAdmin();

    const event = await row();
    for (const name of ['Event', 'Date', 'Price', 'Seats left', 'Actions']) {
      expect(screen.getByRole('columnheader', { name })).toBeInTheDocument();
    }
    expect(event).toHaveTextContent('CON-1');
    expect(event).toHaveTextContent('₹1,500');
    expect(event).toHaveTextContent('42 / 100');
  });

  it.each([
    ['Add event', 'Add event'],
    ['Edit', 'Edit event'],
  ])('opens "%s" as a slide-over form', async (button, title) => {
    fakeApi(asAdmin);
    const { user } = openAdmin();
    await row();

    await user.click(screen.getByRole('button', { name: button }));

    expect(screen.getByRole('dialog', { name: title })).toHaveAttribute('data-variant', 'side');
  });
});

describe('adding an event', () => {
  it('shows validation errors and sends nothing', async () => {
    const calls = fakeApi(asAdmin);
    const { user } = openAdmin();

    await user.click(await screen.findByRole('button', { name: 'Add event' }));
    await user.click(screen.getByRole('button', { name: 'Create event' }));

    for (const message of [
      'Event code is required',
      'Name is required',
      'Venue is required',
      'Pick a date and time',
      'Enter a price of 0 or more',
      'Enter a whole number of seats, 0 or more',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument();
    }
    expect(calls.some((c) => c.method === 'POST')).toBe(false);
  });

  it('creates the event, sending the price in paise', async () => {
    const calls = fakeApi({ ...asAdmin, 'POST /api/events': { status: 201, body: anEvent() } });
    const { user } = openAdmin();

    await user.click(await screen.findByRole('button', { name: 'Add event' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Add event' }));
    await user.type(dialog.getByLabelText('Event code'), 'SPO-7');
    await user.type(dialog.getByLabelText('Name'), 'City Marathon');
    await user.type(dialog.getByLabelText('Venue'), 'Pune');
    await user.selectOptions(dialog.getByLabelText('Category'), 'SPORTS');
    await user.type(dialog.getByLabelText('Date and time'), '2030-05-01T06:30');
    await user.type(dialog.getByLabelText('Ticket price (₹)'), '499.50');
    await user.type(dialog.getByLabelText('Seats'), '300');
    await user.click(dialog.getByRole('button', { name: 'Create event' }));

    expect(await screen.findByText('Created City Marathon')).toBeInTheDocument();
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({
      eventCode: 'SPO-7',
      name: 'City Marathon',
      venue: 'Pune',
      category: 'SPORTS',
      dateTime: new Date('2030-05-01T06:30').toISOString(),
      ticketPrice: 49950,
      seatsAvailable: 300,
      guests: [],
    });
  });

  it("shows the server's error and keeps the form open", async () => {
    fakeApi({
      ...asAdmin,
      'PUT /api/events/e1': { status: 409, body: { message: 'An event with code CON-1 already exists' } },
    });
    const { user } = openAdmin();

    await user.click(within(await row()).getByRole('button', { name: 'Edit' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('An event with code CON-1 already exists');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

describe('editing, seats and deleting', () => {
  it('edits an event from its current values, without touching seats', async () => {
    const calls = fakeApi({ ...asAdmin, 'PUT /api/events/e1': { body: anEvent({ name: 'Arijit Live 2' }) } });
    const { user } = openAdmin();

    await user.click(within(await row()).getByRole('button', { name: 'Edit' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Edit event' }));
    expect(dialog.getByLabelText('Ticket price (₹)')).toHaveValue(1500);
    expect(dialog.queryByLabelText('Seats')).not.toBeInTheDocument();

    await user.type(dialog.getByLabelText('Name'), ' 2');
    await user.click(dialog.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Saved Arijit Live 2')).toBeInTheDocument();
    const body = calls.find((c) => c.method === 'PUT')?.body as Record<string, unknown>;
    expect(body).toMatchObject({ eventCode: 'CON-1', name: 'Arijit Live 2', ticketPrice: 150000 });
    expect(body).not.toHaveProperty('seatsAvailable');
  });

  it('adds seats', async () => {
    const calls = fakeApi({ ...asAdmin, 'POST /api/events/e1/add-seats': { body: anEvent({ seatsAvailable: 67 }) } });
    const { user } = openAdmin();

    await user.click(within(await row()).getByRole('button', { name: 'Add seats' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.type(dialog.getByLabelText('Seats to add'), '25');
    await user.click(dialog.getByRole('button', { name: 'Add seats' }));

    expect(await screen.findByText('Added 25 seats to Arijit Live')).toBeInTheDocument();
    expect(calls.find((c) => c.method === 'POST')?.body).toEqual({ seats: 25 });
  });

  it('deletes only after a confirmation', async () => {
    const calls = fakeApi({ ...asAdmin, 'DELETE /api/events/e1': { status: 204 } });
    const { user } = openAdmin();

    await user.click(within(await row()).getByRole('button', { name: 'Delete' }));
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByText('Deleted Arijit Live')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('explains why an event with bookings cannot be deleted', async () => {
    fakeApi({
      ...asAdmin,
      'DELETE /api/events/e1': { status: 409, body: { message: 'Cannot delete an event that has bookings' } },
    });
    const { user } = openAdmin();

    await user.click(within(await row()).getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Delete event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Cannot delete an event that has bookings');
  });
});

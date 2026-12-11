import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, guests } from './fixtures';
import { ADMIN, ApiCall, fakeApi, renderApp } from './utils';

const lineup = guests('Aarav Mehta', 'Diya Kulkarni', 'Kabir Rao');

async function openEditor(list = lineup) {
  const event = anEvent({ guests: list });
  const calls = fakeApi({
    'GET /api/auth/me': { body: ADMIN },
    'GET /api/events': { body: [event] },
    'PUT /api/events/e1': { body: event },
  });
  const { user } = renderApp('/admin', { token: 'abc' });
  const row = await screen.findByRole('row', { name: /Arijit Live/ });
  await user.click(within(row).getByRole('button', { name: 'Edit' }));
  const dialog = within(screen.getByRole('dialog', { name: 'Edit event' }));
  return { user, calls, dialog };
}

const sentGuests = (calls: ApiCall[]) => (calls.find((c) => c.method === 'PUT')?.body as { guests: unknown }).guests;
const names = (dialog: Awaited<ReturnType<typeof openEditor>>['dialog']) =>
  dialog.queryAllByLabelText(/^Guest \d+ name$/).map((input) => (input as HTMLInputElement).value);

describe('guests in the admin event form', () => {
  it("starts with the event's guests in order", async () => {
    const { dialog } = await openEditor();

    expect(names(dialog)).toEqual(['Aarav Mehta', 'Diya Kulkarni', 'Kabir Rao']);
    expect(dialog.getByLabelText('Guest 1 role')).toHaveValue('Headliner');
  });

  it('adds a guest and saves the whole list', async () => {
    const { user, calls, dialog } = await openEditor([]);

    await user.click(dialog.getByRole('button', { name: 'Add guest' }));
    await user.type(dialog.getByLabelText('Guest 1 name'), '  Meera Iyer ');
    await user.type(dialog.getByLabelText('Guest 1 role'), 'Keynote speaker');
    await user.click(dialog.getByRole('button', { name: 'Save changes' }));

    await screen.findByText('Saved Arijit Live');
    expect(sentGuests(calls)).toEqual([{ name: 'Meera Iyer', role: 'Keynote speaker' }]);
  });

  it('removes a guest', async () => {
    const { user, calls, dialog } = await openEditor();

    await user.click(dialog.getByRole('button', { name: 'Remove guest 2' }));
    expect(names(dialog)).toEqual(['Aarav Mehta', 'Kabir Rao']);
    await user.click(dialog.getByRole('button', { name: 'Save changes' }));

    await screen.findByText('Saved Arijit Live');
    expect(sentGuests(calls)).toEqual([
      { name: 'Aarav Mehta', role: 'Headliner' },
      { name: 'Kabir Rao', role: 'Vocalist' },
    ]);
  });

  it('reorders guests with the up and down buttons', async () => {
    const { user, calls, dialog } = await openEditor();

    await user.click(dialog.getByRole('button', { name: 'Move guest 3 up' }));
    await user.click(dialog.getByRole('button', { name: 'Move guest 1 down' }));
    expect(names(dialog)).toEqual(['Kabir Rao', 'Aarav Mehta', 'Diya Kulkarni']);
    await user.click(dialog.getByRole('button', { name: 'Save changes' }));

    await screen.findByText('Saved Arijit Live');
    expect((sentGuests(calls) as { name: string }[]).map((g) => g.name)).toEqual(['Kabir Rao', 'Aarav Mehta', 'Diya Kulkarni']);
  });

  it('cannot move the first guest up or the last one down', async () => {
    const { dialog } = await openEditor();

    expect(dialog.getByRole('button', { name: 'Move guest 1 up' })).toBeDisabled();
    expect(dialog.getByRole('button', { name: 'Move guest 3 down' })).toBeDisabled();
  });

  it('asks for a name and a role before sending anything', async () => {
    const { user, calls, dialog } = await openEditor([]);

    await user.click(dialog.getByRole('button', { name: 'Add guest' }));
    await user.click(dialog.getByRole('button', { name: 'Save changes' }));

    expect(dialog.getByText('Enter a name')).toBeInTheDocument();
    expect(dialog.getByText('Enter a role')).toBeInTheDocument();
    expect(calls.some((c) => c.method === 'PUT')).toBe(false);
  });

  it('allows no more than 10 guests', async () => {
    const { dialog } = await openEditor(guests(...Array.from({ length: 10 }, (_, i) => `Guest ${i}`)));

    expect(dialog.getByRole('button', { name: 'Add guest' })).toBeDisabled();
  });
});

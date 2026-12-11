import { FormEvent, useState } from 'react';
import { useSaveEvent } from '../api/adminEvents';
import { CATEGORIES, Category, Event } from '../api/types';
import { categoryLabel, rupeesToPaise, toDateTimeInput } from '../lib/format';
import { hasErrors } from '../lib/validation';
import { Field, SelectField } from './Field';
import { GuestDraft, GuestEditor } from './GuestEditor';
import { Modal } from './Modal';
import { FormError } from './states';

const isWholeNumber = (value: string) => /^\d+$/.test(value);

/** Add a new event, or edit `event`. Seats are only set when creating. */
export function EventFormDialog({ event, onClose }: { event?: Event; onClose: () => void }) {
  const [form, setForm] = useState({
    eventCode: event?.eventCode ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? CATEGORIES[0],
    dateTime: event ? toDateTimeInput(event.dateTime) : '',
    price: event ? String(event.ticketPrice / 100) : '',
    seats: '',
  });
  const [guests, setGuests] = useState<GuestDraft[]>(
    () => event?.guests.map(({ id, name, role }) => ({ key: id, name, role })) ?? [],
  );
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const save = useSaveEvent(event, onClose);

  const bind = (key: keyof typeof form) => ({
    value: form[key],
    error: errors[key],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }),
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = {
      eventCode: form.eventCode.trim() ? undefined : 'Event code is required',
      name: form.name.trim() ? undefined : 'Name is required',
      venue: form.venue.trim() ? undefined : 'Venue is required',
      dateTime: form.dateTime ? undefined : 'Pick a date and time',
      price: form.price && Number(form.price) >= 0 ? undefined : 'Enter a price of 0 or more',
      seats: event || isWholeNumber(form.seats) ? undefined : 'Enter a whole number of seats, 0 or more',
    };
    setErrors(found);
    setSubmitted(true);
    const lineup = guests.map(({ name, role }) => ({ name: name.trim(), role: role.trim() }));
    if (hasErrors(found) || lineup.some((g) => !g.name || !g.role)) return;

    save.mutate({
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category as Category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: rupeesToPaise(form.price),
      ...(event ? {} : { seatsAvailable: Number(form.seats) }),
      guests: lineup,
    });
  }

  return (
    <Modal variant="side" title={event ? 'Edit event' : 'Add event'} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError message={save.error?.message} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Event code" placeholder="CON-101" {...bind('eventCode')} />
          <SelectField label="Category" {...bind('category')}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {categoryLabel(category)}
              </option>
            ))}
          </SelectField>
        </div>
        <Field label="Name" {...bind('name')} />
        <Field label="Venue" {...bind('venue')} />
        <Field label="Date and time" type="datetime-local" {...bind('dateTime')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ticket price (₹)" type="number" min="0" step="0.01" inputMode="decimal" {...bind('price')} />
          {!event && <Field label="Seats" type="number" min="0" step="1" inputMode="numeric" {...bind('seats')} />}
        </div>
        <GuestEditor guests={guests} onChange={setGuests} showErrors={submitted} />
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="btn-primary" disabled={save.isPending}>
            {save.isPending ? 'Saving…' : event ? 'Save changes' : 'Create event'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

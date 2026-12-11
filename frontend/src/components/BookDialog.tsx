import { FormEvent, useId, useState } from 'react';
import { useBookTickets } from '../api/bookings';
import type { Event } from '../api/types';
import { formatDateTime, formatPrice } from '../lib/format';
import { Modal } from './Modal';

export function BookDialog({ event, onClose }: { event: Event; onClose: () => void }) {
  const [value, setValue] = useState('1');
  const book = useBookTickets(event, onClose);
  const inputId = useId();

  const max = event.seatsAvailable;
  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= max;
  const step = (by: number) => setValue(String(Math.min(max, Math.max(1, (Math.trunc(tickets) || 0) + by))));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (valid) book.mutate(tickets);
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <p className="text-sm text-slate-600">
        {event.venue} · {formatDateTime(event.dateTime)}
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-slate-700">
            Number of tickets
          </label>
          <div className="flex items-center gap-2">
            <button type="button" className="btn-secondary size-10" aria-label="Fewer tickets" disabled={tickets <= 1} onClick={() => step(-1)}>
              −
            </button>
            <input id={inputId} type="number" min="1" max={max} inputMode="numeric" className="input w-24 text-center"
              value={value} onChange={(e) => setValue(e.target.value)} />
            <button type="button" className="btn-secondary size-10" aria-label="More tickets" disabled={tickets >= max} onClick={() => step(1)}>
              +
            </button>
          </div>
          {!valid && (
            <p className="mt-1 text-sm text-red-700">
              Choose between 1 and {max} {max === 1 ? 'ticket' : 'tickets'}
            </p>
          )}
        </div>
        <div className="flex items-center justify-between rounded-lg bg-brand-50 px-4 py-3">
          <span className="text-sm text-slate-600">Total</span>
          <span className="text-xl font-bold text-brand-700">{valid ? formatPrice(event.ticketPrice * tickets) : '—'}</span>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="btn-primary" disabled={!valid || book.isPending}>
            {book.isPending ? 'Booking…' : 'Confirm booking'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

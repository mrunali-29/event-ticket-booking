import { CircleCheck, Minus, Plus } from 'lucide-react';
import { FormEvent, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBookTickets } from '../api/bookings';
import type { Booking, Event } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { bookingCode, formatDateTime, formatPrice, ticketCount } from '../lib/format';
import { Modal } from './Modal';
import { Ticket } from './Ticket';

/** The success screen: the booking, drawn as the ticket you now hold. */
function Confirmation({ event, booking, onClose }: { event: Event; booking: Pick<Booking, 'id' | 'tickets' | 'totalPrice'>; onClose: () => void }) {
  const { icon: Icon } = CATEGORY_STYLES[event.category];

  return (
    <div className="animate-rise space-y-5 text-center">
      <div>
        <CircleCheck className="mx-auto size-10 text-green-600" aria-hidden="true" />
        <p className="mt-2 text-sm text-muted">Your tickets are booked.</p>
      </div>
      <Ticket
        notch="bg-surface"
        className="text-left"
        stub={
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-xs text-muted uppercase">Booking ID</p>
              <p className="font-mono font-semibold">{bookingCode(booking.id)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted uppercase">{ticketCount(booking.tickets)}</p>
              <p className="text-lg font-semibold">{formatPrice(booking.totalPrice)}</p>
            </div>
          </div>
        }
      >
        <div className="flex items-start gap-4 bg-subtle px-6 py-5">
          <Icon className="mt-1 size-6 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-semibold break-words">{event.name}</p>
            <p className="text-sm break-words text-muted">{event.venue}</p>
            <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
          </div>
        </div>
      </Ticket>
      <div className="flex justify-center gap-2">
        <Link to="/bookings" className="btn-secondary">
          View my bookings
        </Link>
        <button type="button" className="btn-primary px-8" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}

export function BookDialog({ event, onClose }: { event: Event; onClose: () => void }) {
  const [value, setValue] = useState('1');
  const book = useBookTickets(event);
  const inputId = useId();

  const max = event.seatsAvailable;
  const tickets = Number(value);
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= max;
  const step = (by: number) => setValue(String(Math.min(max, Math.max(1, (Math.trunc(tickets) || 0) + by))));

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (valid) book.mutate(tickets);
  }

  if (book.data) {
    return (
      <Modal title="Booking confirmed" onClose={onClose}>
        <Confirmation event={event} booking={book.data} onClose={onClose} />
      </Modal>
    );
  }

  const stepper = 'btn-secondary size-11 p-0';

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <p className="text-sm text-muted">
        {event.venue} · {formatDateTime(event.dateTime)}
      </p>
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
        <div className="text-center">
          <label htmlFor={inputId} className="mb-2 block text-sm font-semibold">
            Number of tickets
          </label>
          <div className="flex items-center justify-center gap-4">
            <button type="button" className={stepper} aria-label="Fewer tickets" disabled={tickets <= 1} onClick={() => step(-1)}>
              <Minus className="size-5" aria-hidden="true" />
            </button>
            <input id={inputId} type="number" min="1" max={max} inputMode="numeric"
              className="input w-24 py-2 text-center text-xl font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              value={value} onChange={(e) => setValue(e.target.value)} />
            <button type="button" className={stepper} aria-label="More tickets" disabled={tickets >= max} onClick={() => step(1)}>
              <Plus className="size-5" aria-hidden="true" />
            </button>
          </div>
          {valid ? (
            <p className="mt-2 text-xs text-muted">{max} available</p>
          ) : (
            <p className="mt-2 text-sm text-red-600">
              Choose between 1 and {ticketCount(max)}
            </p>
          )}
        </div>
        <div className="rounded-lg bg-subtle px-4 py-4 text-center">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Total</p>
          <p data-testid="booking-total" aria-live="polite" className="mt-1 text-lg">
            {valid ? (
              <>
                {tickets} × {formatPrice(event.ticketPrice)} ={' '}
                <strong className="text-xl font-semibold">{formatPrice(event.ticketPrice * tickets)}</strong>
              </>
            ) : (
              '—'
            )}
          </p>
        </div>
        <button type="submit" className="btn-primary w-full py-2.5" disabled={!valid || book.isPending}>
          {book.isPending ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </Modal>
  );
}

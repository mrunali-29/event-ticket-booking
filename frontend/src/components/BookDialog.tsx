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
  const { gradient, icon: Icon } = CATEGORY_STYLES[event.category];

  return (
    <div className="animate-rise space-y-5 text-center">
      <div>
        <CircleCheck className="mx-auto size-14 text-emerald-500" aria-hidden="true" />
        <p className="mt-2 text-muted">You're going! Here's your ticket.</p>
      </div>
      <Ticket
        notch="bg-surface"
        className="text-left"
        stub={
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-xs text-muted uppercase">Booking ID</p>
              <p className="font-mono font-bold">{bookingCode(booking.id)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted uppercase">{ticketCount(booking.tickets)}</p>
              <p className="text-xl font-extrabold text-accent">{formatPrice(booking.totalPrice)}</p>
            </div>
          </div>
        }
      >
        <div className={`flex items-center gap-4 bg-linear-to-br px-6 py-5 text-white ${gradient}`}>
          <Icon className="size-10 shrink-0 opacity-80" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-lg font-bold break-words">{event.name}</p>
            <p className="text-sm break-words text-white/85">{event.venue}</p>
            <p className="text-sm text-white/85">{formatDateTime(event.dateTime)}</p>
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

  const stepper = 'btn-secondary size-12 rounded-full p-0';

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
              className="input w-24 py-2 text-center text-2xl font-bold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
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
        <div className="rounded-2xl bg-subtle px-4 py-4 text-center">
          <p className="text-xs font-semibold tracking-wide text-muted uppercase">Total</p>
          <p data-testid="booking-total" aria-live="polite" className="mt-1 text-lg">
            {valid ? (
              <>
                {tickets} × {formatPrice(event.ticketPrice)} ={' '}
                <strong className="text-2xl text-accent">{formatPrice(event.ticketPrice * tickets)}</strong>
              </>
            ) : (
              '—'
            )}
          </p>
        </div>
        <button type="submit" className="btn-primary w-full py-3 text-base" disabled={!valid || book.isPending}>
          {book.isPending ? 'Booking…' : 'Confirm booking'}
        </button>
      </form>
    </Modal>
  );
}

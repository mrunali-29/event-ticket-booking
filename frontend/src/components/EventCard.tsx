import { Clock, Flame, MapPin, Ticket } from 'lucide-react';
import { useId, useState } from 'react';
import type { Event } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { bookingBlockedReason } from '../lib/eventStatus';
import { formatDateTime, formatPrice } from '../lib/format';
import { BookDialog } from './BookDialog';
import { SeatsMeter } from './SeatsMeter';

function DateBadge({ iso }: { iso: string }) {
  const date = new Date(iso);
  return (
    // Decorative: the full date is written out in the card body.
    <div data-testid="date-badge" aria-hidden="true" className="w-14 overflow-hidden rounded-xl bg-white text-center shadow-md">
      <div className="text-2xl leading-9 font-extrabold text-slate-900">{date.getDate()}</div>
      <div className="bg-slate-900 py-0.5 text-xs font-bold tracking-wider text-white uppercase">
        {date.toLocaleString('en-IN', { month: 'short' })}
      </div>
    </div>
  );
}

export function EventCard({ event }: { event: Event }) {
  const titleId = useId();
  const reasonId = useId();
  const [booking, setBooking] = useState(false);
  const seats = event.seatsAvailable;
  const blocked = bookingBlockedReason(event);
  const { label, icon: Icon, gradient } = CATEGORY_STYLES[event.category];

  return (
    <article
      aria-labelledby={titleId}
      className="card group flex animate-rise flex-col overflow-hidden transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
    >
      <div className={`relative h-32 bg-linear-to-br ${gradient}`}>
        <Icon aria-hidden="true" className="absolute -right-3 -bottom-4 size-32 rotate-12 text-white/20 transition duration-500 group-hover:scale-110 group-hover:rotate-0" />
        <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 rounded-full bg-black/25 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          <Icon className="size-3.5" aria-hidden="true" />
          {label}
        </span>
        <div className="absolute top-3 left-4">
          <DateBadge iso={event.dateTime} />
        </div>
        {seats > 0 && seats < 10 && !blocked && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white shadow-lg">
            <Flame className="size-3.5" aria-hidden="true" />
            Only {seats} left!
          </span>
        )}
        {blocked && (
          <div data-testid="card-overlay" className="absolute inset-0 flex items-center justify-center bg-slate-900/70 backdrop-blur-[2px]">
            <span id={reasonId} className="-rotate-6 rounded-lg border-2 border-white px-4 py-1 text-lg font-extrabold tracking-wide text-white uppercase">
              {blocked}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 id={titleId} className="text-lg leading-snug font-bold break-words">
          {event.name}
        </h3>
        <div className="space-y-1.5 text-sm text-muted">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>
          </p>
        </div>
        <div className="mt-auto space-y-4 pt-1">
          <SeatsMeter event={event} />
          <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
            <p>
              <span className="text-xl font-extrabold text-accent">{formatPrice(event.ticketPrice)}</span>
              <span className="text-xs text-muted"> / ticket</span>
            </p>
            <button
              type="button"
              className="btn-primary px-6"
              disabled={blocked !== null}
              aria-describedby={blocked ? reasonId : undefined}
              onClick={() => setBooking(true)}
            >
              <Ticket className="size-4" aria-hidden="true" />
              Book
            </button>
          </div>
        </div>
      </div>
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </article>
  );
}

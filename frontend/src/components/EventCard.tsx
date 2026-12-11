import { Clock, MapPin } from 'lucide-react';
import { useId, useState } from 'react';
import type { Event } from '../api/types';
import { bookingBlockedReason } from '../lib/eventStatus';
import { formatDateTime, formatPrice } from '../lib/format';
import { BookDialog } from './BookDialog';
import { CategoryBadge } from './CategoryBadge';
import { SeatsMeter } from './SeatsMeter';

function DateBadge({ iso }: { iso: string }) {
  const date = new Date(iso);
  return (
    // Decorative: the full date is written out in the card body.
    <div data-testid="date-badge" aria-hidden="true" className="w-12 shrink-0 rounded-lg border border-line py-1 text-center">
      <div className="text-lg leading-6 font-semibold">{date.getDate()}</div>
      <div className="text-[11px] font-medium tracking-wide text-muted uppercase">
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

  return (
    <article aria-labelledby={titleId} className="card flex animate-rise flex-col transition-shadow hover:shadow-md">
      <div className="relative flex flex-1 flex-col gap-5 p-6">
        <div className="flex items-start gap-4">
          <DateBadge iso={event.dateTime} />
          <div className="min-w-0 space-y-1.5">
            <h2 id={titleId} className="leading-snug font-semibold break-words">
              {event.name}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <CategoryBadge category={event.category} />
              {seats > 0 && seats < 10 && !blocked && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                  Only {seats} left!
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="space-y-2 text-sm text-muted">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="size-4 shrink-0" aria-hidden="true" />
            <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>
          </p>
        </div>
        <div className="mt-auto">
          <SeatsMeter event={event} />
        </div>
        {blocked && (
          <div data-testid="card-overlay" className="absolute inset-0 flex items-center justify-center rounded-t-xl bg-surface/75">
            <span
              id={reasonId}
              className={`rounded-md px-3 py-1.5 text-sm font-semibold text-white shadow-sm ${
                blocked === 'Sold out' ? 'bg-red-600' : 'bg-slate-600'
              }`}
            >
              {blocked}
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4">
        <p>
          <span className="text-lg font-semibold">{formatPrice(event.ticketPrice)}</span>
          <span className="text-sm text-muted"> / ticket</span>
        </p>
        <button
          type="button"
          className="btn-primary px-5"
          disabled={blocked !== null}
          aria-describedby={blocked ? reasonId : undefined}
          onClick={() => setBooking(true)}
        >
          Book
        </button>
      </div>
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </article>
  );
}

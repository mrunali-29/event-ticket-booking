import { Clock, MapPin } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Event } from '../api/types';
import { bookingBlockedReason } from '../lib/eventStatus';
import { formatDateTime, formatPrice } from '../lib/format';
import { BookDialog } from './BookDialog';
import { CategoryBadge } from './CategoryBadge';
import { EventCover } from './EventCover';
import { FeaturingRow } from './FeaturingRow';
import { SeatsMeter } from './SeatsMeter';
import { StartsSoon } from './StartsSoon';

function DateBadge({ iso }: { iso: string }) {
  const date = new Date(iso);
  return (
    // Decorative: the full date is written out in the card body.
    <div data-testid="date-badge" aria-hidden="true" className="w-14 rounded-lg border border-line bg-surface py-1.5 text-center shadow-md">
      <div className="text-xl leading-6 font-bold">{date.getDate()}</div>
      <div className="text-[11px] font-semibold tracking-wide text-muted uppercase">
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
  const soldOut = blocked === 'Sold out';

  return (
    <article
      aria-labelledby={titleId}
      className={`card group relative flex animate-rise flex-col transition duration-300 ${blocked ? '' : 'hover:-translate-y-1 hover:shadow-lg'}`}
    >
      <div className="relative">
        <EventCover category={event.category} className={`h-[140px] rounded-t-xl ${soldOut ? 'grayscale' : ''}`} />
        {!blocked && <StartsSoon iso={event.dateTime} className="absolute top-3 left-3" />}
        {soldOut && (
          // Clipped to the cover's corner; outside it so it stays red.
          <div data-testid="sold-out-ribbon" className="pointer-events-none absolute top-0 right-0 size-28 overflow-hidden rounded-tr-xl">
            <span id={reasonId} className="absolute top-6 -right-9 w-40 rotate-45 bg-red-600 py-1 text-center text-xs font-bold tracking-wider text-white uppercase shadow">
              Sold out
            </span>
          </div>
        )}
        {blocked && !soldOut && (
          <span id={reasonId} className="absolute top-3 right-3 rounded-md bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            {blocked}
          </span>
        )}
        <div className="absolute bottom-0 left-5 translate-y-1/2">
          <DateBadge iso={event.dateTime} />
        </div>
      </div>

      <div className={`flex flex-1 flex-col gap-4 px-5 pt-10 pb-5 ${soldOut ? 'opacity-60 grayscale' : ''}`}>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            <CategoryBadge category={event.category} />
            {seats > 0 && seats < 10 && !blocked && (
              <span className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                Only {seats} left!
              </span>
            )}
          </div>
          <h3 id={titleId} className="text-lg leading-snug font-semibold break-words">
            <Link to={`/events/${event.id}`} className="hover:underline focus-visible:outline-2 focus-visible:outline-link">
              {event.name}
            </Link>
          </h3>
        </div>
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
        <FeaturingRow event={event} />
        <div className="mt-auto">
          <SeatsMeter event={event} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
        <p>
          <span className="text-lg font-semibold">{formatPrice(event.ticketPrice)}</span>
          <span className="text-sm text-muted"> / ticket</span>
        </p>
        <button
          type="button"
          className="btn-primary relative z-10 px-5"
          disabled={blocked !== null}
          aria-describedby={blocked ? reasonId : undefined}
          onClick={() => setBooking(true)}
        >
          Book
        </button>
      </div>
      {/* Makes the whole card clickable; the title is the link for keyboards and screen readers.
          A direct child of the card, because the sold-out filters would otherwise trap it. */}
      <Link to={`/events/${event.id}`} data-testid="card-link" aria-hidden="true" tabIndex={-1} className="absolute inset-0 rounded-xl" />
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </article>
  );
}

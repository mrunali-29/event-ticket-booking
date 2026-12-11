import { useId, useState } from 'react';
import type { Category, Event } from '../api/types';
import { bookingBlockedReason } from '../lib/eventStatus';
import { categoryLabel, formatDateTime, formatPrice } from '../lib/format';
import { BookDialog } from './BookDialog';

const BADGE: Record<Category, string> = {
  CONCERT: 'bg-pink-100 text-pink-800',
  CONFERENCE: 'bg-sky-100 text-sky-800',
  SPORTS: 'bg-emerald-100 text-emerald-800',
  THEATRE: 'bg-amber-100 text-amber-800',
};

export function seatsLabel(seats: number): string {
  if (seats === 0) return 'No seats left';
  return `${seats} ${seats === 1 ? 'seat' : 'seats'} left`;
}

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${BADGE[category]}`}>
      {categoryLabel(category)}
    </span>
  );
}

export function EventCard({ event }: { event: Event }) {
  const titleId = useId();
  const reasonId = useId();
  const [booking, setBooking] = useState(false);
  const seats = event.seatsAvailable;
  const blocked = bookingBlockedReason(event);

  return (
    <article aria-labelledby={titleId} className="card flex flex-col p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <CategoryBadge category={event.category} />
        <span className="text-lg font-bold text-brand-700">{formatPrice(event.ticketPrice)}</span>
      </div>
      <h3 id={titleId} className="mt-3 text-lg font-semibold break-words">
        {event.name}
      </h3>
      <p className="mt-1 text-sm break-words text-slate-600">
        <span aria-hidden="true">📍 </span>
        {event.venue}
      </p>
      <p className="mt-1 text-sm text-slate-600">
        <span aria-hidden="true">🗓️ </span>
        <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>
      </p>
      <p className={`mt-3 text-sm font-medium ${seats === 0 ? 'text-red-700' : seats <= 10 ? 'text-amber-700' : 'text-slate-500'}`}>
        {seatsLabel(seats)}
      </p>
      <div className="mt-auto flex items-center gap-3 pt-4">
        <button
          type="button"
          className="btn-primary flex-1"
          disabled={blocked !== null}
          aria-describedby={blocked ? reasonId : undefined}
          onClick={() => setBooking(true)}
        >
          Book
        </button>
        {blocked && (
          <span id={reasonId} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
            {blocked}
          </span>
        )}
      </div>
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </article>
  );
}

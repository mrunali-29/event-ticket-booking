import { useId } from 'react';
import type { Category, Event } from '../api/types';
import { categoryLabel, formatDateTime, formatPrice } from '../lib/format';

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
  const seats = event.seatsAvailable;

  return (
    <article aria-labelledby={titleId} className="card flex flex-col p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <CategoryBadge category={event.category} />
        <span className="text-lg font-bold text-brand-700">{formatPrice(event.ticketPrice)}</span>
      </div>
      <h2 id={titleId} className="mt-3 text-lg font-semibold break-words">
        {event.name}
      </h2>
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
    </article>
  );
}

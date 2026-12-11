import { Flame } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Event } from '../api/types';
import { formatDateTime, formatPrice } from '../lib/format';
import { bookedPercent } from '../lib/highlights';
import { BookDialog } from './BookDialog';
import { EventCover } from './EventCover';

function SellingFastItem({ event }: { event: Event }) {
  const [booking, setBooking] = useState(false);

  return (
    <li className="card group w-72 shrink-0 snap-start overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <EventCover category={event.category} className="h-24" iconClass="size-10">
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950 shadow">
          <Flame className="size-3.5" aria-hidden="true" />
          {Math.round(bookedPercent(event))}% booked
        </span>
      </EventCover>
      <div className="space-y-1 p-4">
        <h3 className="truncate font-semibold" title={event.name}>
          <Link to={`/events/${event.id}`} className="hover:underline">
            {event.name}
          </Link>
        </h3>
        <p className="text-sm text-muted">{formatDateTime(event.dateTime)}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="font-semibold">{formatPrice(event.ticketPrice)}</span>
          <button type="button" className="btn-primary px-4 py-1.5" aria-label={`Book ${event.name}`} onClick={() => setBooking(true)}>
            Book
          </button>
        </div>
      </div>
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </li>
  );
}

/** A sideways-scrolling row of events that are nearly full. */
export function SellingFast({ events }: { events: Event[] }) {
  if (events.length === 0) return null;
  return (
    <section aria-label="Selling fast" className="space-y-4">
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        <Flame className="size-5 text-amber-500" aria-hidden="true" />
        Selling fast
      </h2>
      {/* The padding leaves room for the hover lift inside the scroll box. */}
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pt-1 pb-4">
        {events.map((event) => (
          <SellingFastItem key={event.id} event={event} />
        ))}
      </ul>
    </section>
  );
}

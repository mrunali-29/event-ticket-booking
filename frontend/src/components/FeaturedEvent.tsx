import { CalendarDays, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Event } from '../api/types';
import { formatDateTime, formatPrice, seatsLabel } from '../lib/format';
import { BookDialog } from './BookDialog';
import { CategoryBadge } from './CategoryBadge';
import { EventCover } from './EventCover';
import { StartsSoon } from './StartsSoon';

/** The large banner for one event. */
export function FeaturedEvent({ event }: { event: Event }) {
  const [booking, setBooking] = useState(false);

  return (
    <section aria-label="Featured event" className="card group grid animate-rise overflow-hidden transition-shadow duration-300 hover:shadow-lg md:grid-cols-[2fr_3fr]">
      <EventCover category={event.category} className="h-44 md:h-full md:min-h-72" iconClass="size-24">
        <StartsSoon iso={event.dateTime} className="absolute top-4 left-4" />
      </EventCover>
      <div className="flex flex-col justify-center gap-4 p-6 md:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold tracking-widest text-muted uppercase">Featured</span>
          <CategoryBadge category={event.category} />
        </div>
        <h2 className="text-2xl font-bold tracking-tight break-words md:text-4xl">
          <Link to={`/events/${event.id}`} className="hover:underline">
            {event.name}
          </Link>
        </h2>
        <div className="space-y-1.5 text-muted">
          <p className="flex items-start gap-2">
            <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
            <span className="break-words">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
            {formatDateTime(event.dateTime)}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p>
            <span className="text-2xl font-bold">{formatPrice(event.ticketPrice)}</span>
            <span className="text-sm text-muted"> / ticket · {seatsLabel(event.seatsAvailable)}</span>
          </p>
          <button type="button" className="btn-primary px-8 py-3 text-base" onClick={() => setBooking(true)}>
            Book now
          </button>
        </div>
      </div>
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </section>
  );
}

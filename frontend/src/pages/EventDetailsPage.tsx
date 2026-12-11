import { ArrowLeft, CalendarDays, MapPin, Tag } from 'lucide-react';
import { useId, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useEvents } from '../api/events';
import type { Event } from '../api/types';
import { BookDialog } from '../components/BookDialog';
import { CategoryBadge } from '../components/CategoryBadge';
import { EventCover } from '../components/EventCover';
import { GuestAvatar } from '../components/GuestAvatar';
import { SeatsMeter } from '../components/SeatsMeter';
import { StartsSoon } from '../components/StartsSoon';
import { EmptyState, ErrorState, Skeleton } from '../components/states';
import { CATEGORY_STYLES } from '../lib/categories';
import { bookingBlockedReason } from '../lib/eventStatus';
import { formatDateTime, formatPrice } from '../lib/format';

function Lineup({ event }: { event: Event }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="text-xl font-semibold">
        {CATEGORY_STYLES[event.category].lineupTitle}
      </h2>
      {event.guests.length === 0 ? (
        <p className="text-muted">Lineup to be announced.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {event.guests.map((guest) => (
            <li key={guest.id} className="card flex items-center gap-4 p-4">
              <GuestAvatar name={guest.name} category={event.category} className="size-12 text-base" />
              <div className="min-w-0">
                <p className="font-medium break-words">{guest.name}</p>
                <p className="text-sm break-words text-muted">{guest.role}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Details({ event }: { event: Event }) {
  const reasonId = useId();
  const [booking, setBooking] = useState(false);
  const blocked = bookingBlockedReason(event);

  return (
    <article className="space-y-8">
      <EventCover category={event.category} className={`h-48 rounded-xl sm:h-64 ${blocked === 'Sold out' ? 'grayscale' : ''}`} iconClass="size-24">
        <StartsSoon iso={event.dateTime} className="absolute top-4 left-4" />
      </EventCover>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-4">
          <CategoryBadge category={event.category} />
          <h1 className="text-3xl font-bold tracking-tight break-words sm:text-4xl">{event.name}</h1>
          <div className="space-y-2 text-muted">
            <p className="flex items-start gap-2">
              <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
              <span className="break-words">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              <time dateTime={event.dateTime}>{formatDateTime(event.dateTime)}</time>
            </p>
            <p className="flex items-center gap-2">
              <Tag className="size-4 shrink-0" aria-hidden="true" />
              Event code {event.eventCode}
            </p>
          </div>
        </div>

        <div className="card space-y-4 p-5 lg:row-span-2">
          <p>
            <span className="text-3xl font-bold">{formatPrice(event.ticketPrice)}</span>
            <span className="text-sm text-muted"> / ticket</span>
          </p>
          <SeatsMeter event={event} />
          {blocked && (
            <p id={reasonId} className={`text-sm font-semibold ${blocked === 'Sold out' ? 'text-red-600 dark:text-red-400' : 'text-muted'}`}>
              {blocked}
            </p>
          )}
          <button
            type="button"
            className="btn-primary w-full py-3 text-base"
            disabled={blocked !== null}
            aria-describedby={blocked ? reasonId : undefined}
            onClick={() => setBooking(true)}
          >
            Book
          </button>
        </div>

        <Lineup event={event} />
      </div>
      {booking && <BookDialog event={event} onClose={() => setBooking(false)} />}
    </article>
  );
}

/** One upcoming event, found in the same list the dashboard shows. */
export function EventDetailsPage() {
  const { id } = useParams();
  const events = useEvents();
  const event = events.data?.find((e) => e.id === id);

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-link hover:underline">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All events
      </Link>
      {events.isPending ? (
        <Skeleton label="Loading event…" layout="cards" />
      ) : events.isError ? (
        <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />
      ) : event ? (
        <Details event={event} />
      ) : (
        <EmptyState title="Event not found">It may have already taken place or been removed.</EmptyState>
      )}
    </div>
  );
}

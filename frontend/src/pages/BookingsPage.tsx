import { CalendarDays, CircleCheck, CircleX, MapPin, Ticket as TicketIcon } from 'lucide-react';
import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCancelBooking, useMyBookings } from '../api/bookings';
import type { Booking } from '../api/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, ErrorState, Skeleton } from '../components/states';
import { Ticket } from '../components/Ticket';
import { bookingSummary } from '../lib/bookingSummary';
import { CATEGORY_STYLES } from '../lib/categories';
import { canCancel, hasStarted } from '../lib/eventStatus';
import { bookingCode, formatDateTime, formatPrice, ticketCount } from '../lib/format';

function StatusBadge({ confirmed }: { confirmed: boolean }) {
  const Icon = confirmed ? CircleCheck : CircleX;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${
        confirmed
          ? 'bg-green-100 text-green-800 dark:bg-green-400/15 dark:text-green-300'
          : 'bg-subtle text-muted'
      }`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {confirmed ? 'Confirmed' : 'Cancelled'}
    </span>
  );
}

function BookingTicket({ booking }: { booking: Booking }) {
  const titleId = useId();
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelBooking(booking, () => setConfirming(false));
  const { event, tickets, status } = booking;
  const confirmed = status === 'CONFIRMED';
  const { icon: Icon, fill, iconColour } = CATEGORY_STYLES[event.category];

  return (
    <>
      <Ticket
        wide
        aria-labelledby={titleId}
        className="animate-rise transition-shadow hover:shadow-md"
        stub={
          <div className="flex h-full flex-wrap items-center justify-between gap-3 p-5 sm:flex-col sm:justify-center sm:text-center">
            <div>
              <p className="text-xs tracking-wide text-muted uppercase">Booking ID</p>
              <p className="font-mono text-sm font-semibold">{bookingCode(booking.id)}</p>
            </div>
            <div>
              <p className="text-xs text-muted">{ticketCount(tickets)}</p>
              <p className="text-lg font-semibold">{formatPrice(booking.totalPrice)}</p>
            </div>
            {canCancel(booking) && (
              <button type="button" className="btn-danger" onClick={() => setConfirming(true)}>
                Cancel booking
              </button>
            )}
          </div>
        }
      >
        <div className="flex h-full">
          <div data-testid="category-stripe" className={`w-2 shrink-0 ${fill} ${confirmed ? '' : 'opacity-40'}`} />
          <div className="hidden w-16 shrink-0 items-center justify-center border-r border-line sm:flex">
            <Icon className={`size-7 ${confirmed ? iconColour : 'text-muted'}`} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1 space-y-2 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge confirmed={confirmed} />
              {hasStarted(event) && (
                <span className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-muted">
                  Event started
                </span>
              )}
            </div>
            <h2 id={titleId} className={`font-semibold break-words ${confirmed ? '' : 'text-muted line-through'}`}>
              {event.name}
            </h2>
            <p className="flex items-start gap-2 text-sm text-muted">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="break-words">{event.venue}</span>
            </p>
            <p className="flex items-center gap-2 text-sm text-muted">
              <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
              {formatDateTime(event.dateTime)}
            </p>
            <p className="text-xs text-muted">Booked {formatDateTime(booking.bookedAt)}</p>
          </div>
        </div>
      </Ticket>
      {confirming && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${ticketCount(tickets)} for ${event.name} will be released. This can't be undone.`}
          confirmLabel="Yes, cancel it"
          pending={cancel.isPending}
          onConfirm={() => cancel.mutate()}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}

export function BookingsPage() {
  const bookings = useMyBookings();
  const summary = bookings.data && bookingSummary(bookings.data);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">My bookings</h1>
        <p className="mt-1 text-sm text-muted">Newest first</p>
        {summary && <p className="mt-3 font-medium">{summary}</p>}
      </div>
      {bookings.isPending ? (
        <Skeleton label="Loading your bookings…" />
      ) : bookings.isError ? (
        <ErrorState message={bookings.error.message} onRetry={() => void bookings.refetch()} />
      ) : bookings.data.length === 0 ? (
        <EmptyState title="No bookings yet">
          <p className="mb-4">Your tickets will appear here.</p>
          <Link to="/" className="btn-primary">
            <TicketIcon className="size-4" aria-hidden="true" />
            Browse events
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {bookings.data.map((booking) => (
            <BookingTicket key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
}

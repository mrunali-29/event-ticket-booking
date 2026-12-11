import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCancelBooking, useMyBookings } from '../api/bookings';
import type { Booking } from '../api/types';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, ErrorState, Spinner } from '../components/states';
import { canCancel, hasStarted } from '../lib/eventStatus';
import { formatDateTime, formatPrice } from '../lib/format';

function BookingRow({ booking }: { booking: Booking }) {
  const titleId = useId();
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelBooking(booking, () => setConfirming(false));
  const { event, tickets, status } = booking;
  const confirmed = status === 'CONFIRMED';
  const ticketsText = `${tickets} ${tickets === 1 ? 'ticket' : 'tickets'}`;

  return (
    <article aria-labelledby={titleId} className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${confirmed ? '' : 'opacity-70'}`}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id={titleId} className="text-lg font-semibold break-words">
            {event.name}
          </h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${confirmed ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
            {confirmed ? 'Confirmed' : 'Cancelled'}
          </span>
          {hasStarted(event) && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">Event started</span>
          )}
        </div>
        <p className="mt-1 text-sm break-words text-slate-600">
          {event.venue} · {formatDateTime(event.dateTime)}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {ticketsText} · <span className="font-semibold text-slate-800">{formatPrice(booking.totalPrice)}</span> · booked{' '}
          {formatDateTime(booking.bookedAt)}
        </p>
      </div>
      {canCancel(booking) && (
        <button type="button" className="btn-danger" onClick={() => setConfirming(true)}>
          Cancel booking
        </button>
      )}
      {confirming && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={`Your ${ticketsText} for ${event.name} will be released. This can't be undone.`}
          confirmLabel="Yes, cancel it"
          pending={cancel.isPending}
          onConfirm={() => cancel.mutate()}
          onClose={() => setConfirming(false)}
        />
      )}
    </article>
  );
}

export function BookingsPage() {
  const bookings = useMyBookings();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My bookings</h1>
      {bookings.isPending ? (
        <Spinner label="Loading your bookings…" />
      ) : bookings.isError ? (
        <ErrorState message={bookings.error.message} onRetry={() => void bookings.refetch()} />
      ) : bookings.data.length === 0 ? (
        <EmptyState title="No bookings yet">
          <Link to="/" className="btn-primary">
            Browse events
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {bookings.data.map((booking) => (
            <BookingRow key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  );
}

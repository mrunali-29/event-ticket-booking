import { useId, useState } from 'react';
import { useDeleteEvent } from '../api/adminEvents';
import { useEvents } from '../api/events';
import type { Event } from '../api/types';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CategoryBadge } from '../components/CategoryBadge';
import { EventFormDialog } from '../components/EventFormDialog';
import { EmptyState, ErrorState, Spinner } from '../components/states';
import { formatDateTime, formatPrice, seatsLabel } from '../lib/format';

type Action = 'edit' | 'seats' | 'delete' | null;

function AdminRow({ event }: { event: Event }) {
  const titleId = useId();
  const [action, setAction] = useState<Action>(null);
  const close = () => setAction(null);
  const remove = useDeleteEvent(event, close);

  return (
    <article aria-labelledby={titleId} className="card flex flex-col gap-4 p-5 md:flex-row md:items-center">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id={titleId} className="text-lg font-semibold break-words">
            {event.name}
          </h2>
          <CategoryBadge category={event.category} />
        </div>
        <p className="mt-1 text-sm break-words text-slate-600">
          {event.eventCode} · {event.venue} · {formatDateTime(event.dateTime)}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {formatPrice(event.ticketPrice)} · {seatsLabel(event.seatsAvailable)}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={() => setAction('edit')}>
          Edit
        </button>
        <button type="button" className="btn-secondary" onClick={() => setAction('seats')}>
          Add seats
        </button>
        <button type="button" className="btn-danger" onClick={() => setAction('delete')}>
          Delete
        </button>
      </div>
      {action === 'edit' && <EventFormDialog event={event} onClose={close} />}
      {action === 'seats' && <AddSeatsDialog event={event} onClose={close} />}
      {action === 'delete' && (
        <ConfirmDialog
          title={`Delete ${event.name}?`}
          message="This can't be undone. Events that have bookings can't be deleted."
          confirmLabel="Delete event"
          pending={remove.isPending}
          onConfirm={() => remove.mutate()}
          onClose={close}
        />
      )}
    </article>
  );
}

export function AdminPage() {
  const events = useEvents();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Manage events</h1>
          <p className="text-sm text-slate-500">Upcoming events only.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          Add event
        </button>
      </div>
      {events.isPending ? (
        <Spinner label="Loading events…" />
      ) : events.isError ? (
        <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />
      ) : events.data.length === 0 ? (
        <EmptyState title="No upcoming events">Use “Add event” to create the first one.</EmptyState>
      ) : (
        <div className="space-y-3">
          {events.data.map((event) => (
            <AdminRow key={event.id} event={event} />
          ))}
        </div>
      )}
      {adding && <EventFormDialog onClose={() => setAdding(false)} />}
    </div>
  );
}

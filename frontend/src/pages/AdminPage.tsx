import { Armchair, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useDeleteEvent } from '../api/adminEvents';
import { useEvents } from '../api/events';
import type { Event } from '../api/types';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { CategoryBadge } from '../components/CategoryBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { EmptyState, ErrorState, Skeleton } from '../components/states';
import { formatDateTime, formatPrice } from '../lib/format';

type Action = 'edit' | 'seats' | 'delete' | null;

const iconButton = 'cursor-pointer rounded-lg p-2 text-muted transition hover:bg-subtle focus-visible:outline-2 focus-visible:outline-brand-500';

function AdminRow({ event }: { event: Event }) {
  const [action, setAction] = useState<Action>(null);
  const close = () => setAction(null);
  const remove = useDeleteEvent(event, close);
  const actions = [
    { action: 'edit', label: 'Edit', icon: Pencil, hover: 'hover:text-accent' },
    { action: 'seats', label: 'Add seats', icon: Armchair, hover: 'hover:text-emerald-600' },
    { action: 'delete', label: 'Delete', icon: Trash2, hover: 'hover:text-red-600' },
  ] as const;

  // On phones each row stacks into a block; from md up it is an ordinary table row.
  const cell = 'block px-4 py-1 md:table-cell md:py-3 md:align-middle';

  return (
    <tr className="block border-t border-line py-3 transition hover:bg-subtle/60 md:table-row md:py-0">
      <td className={cell}>
        <p className="font-semibold break-words">{event.name}</p>
        <p className="text-xs break-words text-muted">
          {event.eventCode} · {event.venue}
        </p>
        <div className="mt-1">
          <CategoryBadge category={event.category} />
        </div>
      </td>
      <td className={`${cell} text-sm md:whitespace-nowrap`}>{formatDateTime(event.dateTime)}</td>
      <td className={`${cell} text-sm font-semibold`}>{formatPrice(event.ticketPrice)}</td>
      <td className={`${cell} text-sm md:whitespace-nowrap`}>
        <span className={event.seatsAvailable === 0 ? 'font-semibold text-red-600' : ''}>
          {event.seatsAvailable} / {event.totalSeats}
        </span>
        <span className="text-muted md:hidden"> seats left</span>
      </td>
      <td className={cell}>
        <div className="-ml-2 flex gap-1 md:ml-0 md:justify-end">
          {actions.map(({ action, label, icon: Icon, hover }) => (
            <button key={action} type="button" aria-label={label} title={label} className={`${iconButton} ${hover}`} onClick={() => setAction(action)}>
              <Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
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
      </td>
    </tr>
  );
}

export function AdminPage() {
  const events = useEvents();
  const [adding, setAdding] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Manage events</h1>
          <p className="text-sm text-muted">Upcoming events only.</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden="true" />
          Add event
        </button>
      </div>
      {events.isPending ? (
        <Skeleton label="Loading events…" />
      ) : events.isError ? (
        <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />
      ) : events.data.length === 0 ? (
        <EmptyState title="No upcoming events">Use “Add event” to create the first one.</EmptyState>
      ) : (
        <div className="card overflow-hidden">
          <table className="block w-full text-left md:table">
            {/* Hidden visually on phones, still read out by screen readers. */}
            <thead className="sr-only md:not-sr-only md:table-header-group">
              <tr className="bg-subtle text-xs tracking-wide text-muted uppercase">
                {['Event', 'Date', 'Price', 'Seats left'].map((heading) => (
                  <th key={heading} scope="col" className="px-4 py-3 font-semibold">
                    {heading}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {events.data.map((event) => (
                <AdminRow key={event.id} event={event} />
              ))}
            </tbody>
          </table>
        </div>
      )}
      {adding && <EventFormDialog onClose={() => setAdding(false)} />}
    </div>
  );
}

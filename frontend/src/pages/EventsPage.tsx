import { useState } from 'react';
import { useEvents } from '../api/events';
import { DashboardHeader } from '../components/DashboardHeader';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { EmptyState, ErrorState, Skeleton } from '../components/states';
import { NO_FILTERS, filterError, toSearchQuery } from '../lib/eventFilters';
import { useDebounced } from '../lib/useDebounced';

export function EventsPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  // While the filters make no sense, keep showing unfiltered results.
  const search = useDebounced(filterError(filters) ? '' : toSearchQuery(filters));
  const events = useEvents(search);

  return (
    <div className="space-y-8">
      <DashboardHeader search={filters.name} onSearch={(name) => setFilters({ ...filters, name })} />
      <EventFilters filters={filters} onChange={setFilters} />

      {events.isPending ? (
        <Skeleton label="Loading events…" layout="cards" />
      ) : events.isError ? (
        <ErrorState message={events.error.message} onRetry={() => void events.refetch()} />
      ) : events.data.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.data.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : search ? (
        <EmptyState title="No events match your filters">
          <p className="mb-4">Try a different search or category.</p>
          <button type="button" className="btn-secondary" onClick={() => setFilters(NO_FILTERS)}>
            Clear filters
          </button>
        </EmptyState>
      ) : (
        <EmptyState title="No upcoming events">Check back soon.</EmptyState>
      )}
    </div>
  );
}

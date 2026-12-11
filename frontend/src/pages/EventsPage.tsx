import { useRef, useState } from 'react';
import { useEvents } from '../api/events';
import type { Category } from '../api/types';
import { CategoryTiles } from '../components/CategoryTiles';
import { DashboardHeader } from '../components/DashboardHeader';
import { EventCard } from '../components/EventCard';
import { EventFilters } from '../components/EventFilters';
import { FeaturedEvent } from '../components/FeaturedEvent';
import { SellingFast } from '../components/SellingFast';
import { EmptyState, ErrorState, Skeleton } from '../components/states';
import { NO_FILTERS, filterError, toSearchQuery } from '../lib/eventFilters';
import { featuredEvent, sellingFast } from '../lib/highlights';
import { useDebounced } from '../lib/useDebounced';

export function EventsPage() {
  const [filters, setFilters] = useState(NO_FILTERS);
  // While the filters make no sense, keep showing unfiltered results.
  const search = useDebounced(filterError(filters) ? '' : toSearchQuery(filters));
  const events = useEvents(search);
  // The highlights are drawn from everything upcoming, whatever the filters say.
  const { data: upcoming } = useEvents();
  const results = useRef<HTMLElement>(null);

  // Someone typing a name wants the results, not the highlights above them.
  const browsing = filters.name.trim() === '';
  const featured = upcoming && featuredEvent(upcoming);

  function pickCategory(category: Category) {
    const clearing = filters.category === category;
    setFilters({ ...filters, category: clearing ? '' : category });
    if (!clearing) results.current?.scrollIntoView?.({ behavior: 'smooth' });
  }

  return (
    <div className="space-y-12">
      <DashboardHeader search={filters.name} onSearch={(name) => setFilters({ ...filters, name })} />

      {browsing && upcoming && upcoming.length > 0 && (
        <>
          {featured && <FeaturedEvent event={featured} />}
          <SellingFast events={sellingFast(upcoming)} />
          <CategoryTiles events={upcoming} selected={filters.category} onSelect={pickCategory} />
        </>
      )}

      {/* scroll-mt keeps the heading clear of the sticky top bar. */}
      <section ref={results} aria-labelledby="all-events" className="scroll-mt-28 space-y-6">
        <h2 id="all-events" className="text-xl font-semibold">
          All events
        </h2>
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
      </section>
    </div>
  );
}

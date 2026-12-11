import { Search } from 'lucide-react';
import { useEvents } from '../api/events';
import { cityOf } from '../lib/city';

function QuickStats() {
  // Counts everything upcoming, whatever the filters below are set to.
  const { data } = useEvents();
  if (!data) return <div className="h-5" />;
  const cities = new Set(data.map((event) => cityOf(event.venue).toLowerCase())).size;

  return (
    <section aria-label="Quick stats" className="text-sm text-muted">
      {data.length} upcoming {data.length === 1 ? 'event' : 'events'} · {cities} {cities === 1 ? 'city' : 'cities'}
    </section>
  );
}

/** The page title with the name search beside it. */
export function DashboardHeader({ search, onSearch }: { search: string; onSearch: (value: string) => void }) {
  return (
    <header className="flex flex-col gap-5 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Upcoming events</h1>
        <p className="text-muted">Book tickets for events near you</p>
        <QuickStats />
      </div>
      <div className="relative w-full md:max-w-sm">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search events"
          placeholder="Search events by name"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className="input py-2.5 pl-9"
        />
      </div>
    </header>
  );
}

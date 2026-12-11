import { CalendarDays, MapPin, Search } from 'lucide-react';
import { useEvents } from '../api/events';
import { cityOf } from '../lib/city';

function QuickStats() {
  // Counts everything upcoming, whatever the filters below are set to.
  const { data } = useEvents();
  if (!data) return <div className="h-9" />;
  const cities = new Set(data.map((event) => cityOf(event.venue).toLowerCase())).size;

  const stats = [
    { icon: CalendarDays, value: data.length, label: data.length === 1 ? 'upcoming event' : 'upcoming events' },
    { icon: MapPin, value: cities, label: cities === 1 ? 'city' : 'cities' },
  ];

  return (
    <section aria-label="Quick stats" className="flex animate-fade-in flex-wrap justify-center gap-3">
      {stats.map(({ icon: Icon, value, label }) => (
        <p key={label} className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm backdrop-blur">
          <Icon className="size-4" aria-hidden="true" />
          <strong className="text-base">{value}</strong> {label}
        </p>
      ))}
    </section>
  );
}

export function Hero({ search, onSearch }: { search: string; onSearch: (value: string) => void }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-brand-700 via-violet-600 to-fuchsia-600 px-5 py-10 text-center text-white shadow-lg sm:py-14">
      <div aria-hidden="true" className="absolute -top-20 -left-16 size-64 rounded-full bg-white/10 blur-2xl" />
      <div aria-hidden="true" className="absolute -right-10 -bottom-24 size-72 rounded-full bg-amber-300/20 blur-2xl" />
      <div className="relative mx-auto max-w-2xl space-y-5">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">Find your next great night out</h1>
        <p className="text-base text-white/85 sm:text-lg">
          Concerts, conferences, sports and theatre across India. Book in seconds.
        </p>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search events"
            placeholder="Search events by name…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full rounded-2xl bg-white py-4 pr-4 pl-12 text-base text-slate-900 shadow-xl placeholder:text-slate-400 focus:ring-4 focus:ring-white/50 focus:outline-none"
          />
        </div>
        <QuickStats />
      </div>
    </div>
  );
}

import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { useId, useState } from 'react';
import { Filters, NO_FILTERS, filterError } from '../lib/eventFilters';
import { CategoryChips } from './CategoryChips';
import { Field } from './Field';
import { FormError } from './states';

const ADVANCED = ['venue', 'from', 'to', 'minPrice', 'maxPrice'] as const;

export function EventFilters({ filters, onChange }: { filters: Filters; onChange: (filters: Filters) => void }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const bind = (key: keyof Filters) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) => onChange({ ...filters, [key]: e.target.value }),
  });
  const active = Object.values(filters).some(Boolean);
  const advancedCount = ADVANCED.filter((key) => filters[key]).length;

  return (
    <form role="search" aria-label="Filter events" className="space-y-3" onSubmit={(e) => e.preventDefault()}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <CategoryChips value={filters.category} onChange={(category) => onChange({ ...filters, category })} />
        <div className="flex gap-2">
          {active && (
            <button type="button" className="btn-secondary rounded-full" onClick={() => onChange(NO_FILTERS)}>
              <X className="size-4" aria-hidden="true" />
              Clear filters
            </button>
          )}
          <button type="button" className="btn-secondary rounded-full" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            More filters
            {advancedCount > 0 && (
              <span className="rounded-full bg-brand-600 px-1.5 text-xs text-white">{advancedCount}</span>
            )}
            <ChevronDown className={`size-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
      </div>

      {open && (
        <div id={panelId} className="card grid animate-rise grid-cols-2 gap-3 p-4 lg:grid-cols-5">
          <div className="col-span-2 lg:col-span-1">
            <Field label="Venue" type="search" placeholder="City or venue" {...bind('venue')} />
          </div>
          <Field label="From date" type="date" {...bind('from')} />
          <Field label="To date" type="date" {...bind('to')} />
          <Field label="Min price (₹)" type="number" min="0" step="any" inputMode="decimal" {...bind('minPrice')} />
          <Field label="Max price (₹)" type="number" min="0" step="any" inputMode="decimal" {...bind('maxPrice')} />
        </div>
      )}
      <FormError message={filterError(filters)} />
    </form>
  );
}

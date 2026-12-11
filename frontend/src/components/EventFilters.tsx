import { CATEGORIES } from '../api/types';
import { Filters, NO_FILTERS, filterError } from '../lib/eventFilters';
import { categoryLabel } from '../lib/format';
import { Field, SelectField } from './Field';
import { FormError } from './states';

export function EventFilters({ filters, onChange }: { filters: Filters; onChange: (filters: Filters) => void }) {
  const bind = (key: keyof Filters) => ({
    value: filters[key],
    onChange: (e: { target: { value: string } }) => onChange({ ...filters, [key]: e.target.value }),
  });
  const active = Object.values(filters).some(Boolean);

  return (
    <form role="search" aria-label="Filter events" className="card p-4" onSubmit={(e) => e.preventDefault()}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Name" type="search" placeholder="Search by name" {...bind('name')} />
        <Field label="Venue" type="search" placeholder="Search by venue" {...bind('venue')} />
        <SelectField label="Category" {...bind('category')}>
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {categoryLabel(category)}
            </option>
          ))}
        </SelectField>
        <div className="hidden lg:block" />
        <Field label="From date" type="date" {...bind('from')} />
        <Field label="To date" type="date" {...bind('to')} />
        <Field label="Min price (₹)" type="number" min="0" step="any" inputMode="decimal" {...bind('minPrice')} />
        <Field label="Max price (₹)" type="number" min="0" step="any" inputMode="decimal" {...bind('maxPrice')} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 empty:hidden">
        <FormError message={filterError(filters)} />
        {active && (
          <button type="button" className="btn-secondary ml-auto" onClick={() => onChange(NO_FILTERS)}>
            Clear filters
          </button>
        )}
      </div>
    </form>
  );
}

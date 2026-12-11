import { rupeesToPaise } from './format';

/** The filter form as typed: every value is a string, '' meaning "not set". */
export const NO_FILTERS = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };
export type Filters = typeof NO_FILTERS;

export function filterError({ from, to, minPrice, maxPrice }: Filters): string | null {
  if (Number(minPrice) < 0 || Number(maxPrice) < 0) return 'Prices cannot be negative';
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) return 'Min price cannot be more than max price';
  if (from && to && from > to) return '"From date" cannot be after "To date"';
  return null;
}

/** The query string for /api/events/search; '' when no filter is set. */
export function toSearchQuery({ name, venue, category, from, to, minPrice, maxPrice }: Filters): string {
  const query = new URLSearchParams();
  if (name.trim()) query.set('name', name.trim());
  if (venue.trim()) query.set('venue', venue.trim());
  if (category) query.set('category', category);
  // A picked date means that whole day where the user is, not in UTC.
  if (from) query.set('from', new Date(`${from}T00:00:00`).toISOString());
  if (to) query.set('to', new Date(`${to}T23:59:59.999`).toISOString());
  if (minPrice) query.set('minPrice', String(rupeesToPaise(minPrice)));
  if (maxPrice) query.set('maxPrice', String(rupeesToPaise(maxPrice)));
  return query.toString();
}

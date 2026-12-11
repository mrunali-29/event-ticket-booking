import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from './client';
import type { Event } from './types';

/** Upcoming events, soonest first, narrowed by `search` (a query string) if given. */
export function useEvents(search = '') {
  return useQuery({
    queryKey: ['events', search],
    queryFn: () => api<Event[]>(search ? `/api/events/search?${search}` : '/api/events'),
    // Keep the old results on screen while a new search loads.
    placeholderData: keepPreviousData,
  });
}

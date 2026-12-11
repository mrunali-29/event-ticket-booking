import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/Toast';
import { api } from './client';
import type { Event, Guest } from './types';

export type EventDetails = Pick<Event, 'eventCode' | 'name' | 'venue' | 'category' | 'dateTime' | 'ticketPrice'> & {
  /** The whole lineup, in order; it replaces the old one. */
  guests: Pick<Guest, 'name' | 'role'>[];
};

function useRefreshEvents() {
  const queryClient = useQueryClient();
  return () => void queryClient.invalidateQueries({ queryKey: ['events'] });
}

/** Creates (POST, with starting seats) or, given an event, updates it (PUT, never seats). */
export function useSaveEvent(existing: Event | undefined, onSaved: () => void) {
  const refresh = useRefreshEvents();
  const toast = useToast();

  return useMutation({
    mutationFn: (body: EventDetails & { seatsAvailable?: number }) =>
      existing
        ? api(`/api/events/${existing.id}`, { method: 'PUT', body })
        : api('/api/events', { method: 'POST', body }),
    // Errors are shown inside the form, which stays open.
    onSuccess: (_result, body) => {
      toast('success', `${existing ? 'Saved' : 'Created'} ${body.name}`);
      refresh();
      onSaved();
    },
  });
}

export function useAddSeats(event: Event, onAdded: () => void) {
  const refresh = useRefreshEvents();
  const toast = useToast();

  return useMutation({
    mutationFn: (seats: number) => api(`/api/events/${event.id}/add-seats`, { method: 'POST', body: { seats } }),
    onSuccess: (_result, seats) => {
      toast('success', `Added ${seats} ${seats === 1 ? 'seat' : 'seats'} to ${event.name}`);
      refresh();
      onAdded();
    },
  });
}

export function useDeleteEvent(event: Event, onDone: () => void) {
  const refresh = useRefreshEvents();
  const toast = useToast();

  return useMutation({
    mutationFn: () => api(`/api/events/${event.id}`, { method: 'DELETE' }),
    onSuccess: () => toast('success', `Deleted ${event.name}`),
    onError: (error) => toast('error', error.message),
    onSettled: () => {
      refresh();
      onDone();
    },
  });
}

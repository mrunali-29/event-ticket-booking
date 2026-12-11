import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/Toast';
import { api } from './client';
import type { Event } from './types';

export function useBookTickets(event: Event, onSuccess: () => void) {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (tickets: number) => api(`/api/events/${event.id}/book`, { method: 'POST', body: { tickets } }),
    onSuccess: (_booking, tickets) => {
      toast('success', `Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${event.name}`);
      onSuccess();
    },
    onError: (error) => toast('error', error.message),
    // Success or not, the seat count may have changed.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['events'] });
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

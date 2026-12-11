import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/Toast';
import { api } from './client';
import type { Booking, Event } from './types';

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

export function useMyBookings() {
  return useQuery({ queryKey: ['bookings'], queryFn: () => api<Booking[]>('/api/bookings/me') });
}

export function useCancelBooking(booking: Booking, onDone: () => void) {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: () => api(`/api/bookings/${booking.id}/cancel`, { method: 'POST' }),
    onSuccess: () => toast('success', `Booking for ${booking.event.name} cancelled`),
    onError: (error) => toast('error', error.message),
    onSettled: () => {
      onDone();
      void queryClient.invalidateQueries({ queryKey: ['bookings'] });
      void queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });
}

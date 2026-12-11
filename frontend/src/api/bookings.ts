import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/Toast';
import { ticketCount } from '../lib/format';
import { api } from './client';
import type { Booking, Event } from './types';

/** What the API returns for a new booking. */
type NewBooking = Pick<Booking, 'id' | 'tickets' | 'totalPrice'>;

export function useBookTickets(event: Event) {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (tickets: number) =>
      api<NewBooking>(`/api/events/${event.id}/book`, { method: 'POST', body: { tickets } }),
    onSuccess: (_booking, tickets) => toast('success', `Booked ${ticketCount(tickets)} for ${event.name}`),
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

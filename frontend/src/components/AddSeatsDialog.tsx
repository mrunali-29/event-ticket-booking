import { FormEvent, useState } from 'react';
import { useAddSeats } from '../api/adminEvents';
import type { Event } from '../api/types';
import { Field } from './Field';
import { Modal } from './Modal';
import { FormError } from './states';

export function AddSeatsDialog({ event, onClose }: { event: Event; onClose: () => void }) {
  const [seats, setSeats] = useState('');
  const [error, setError] = useState<string>();
  const add = useAddSeats(event, onClose);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const valid = /^\d+$/.test(seats) && Number(seats) >= 1;
    setError(valid ? undefined : 'Enter a whole number of at least 1');
    if (valid) add.mutate(Number(seats));
  }

  return (
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormError message={add.error?.message} />
        <p className="text-sm text-slate-600">Seats available now: {event.seatsAvailable}</p>
        <Field label="Seats to add" type="number" min="1" step="1" inputMode="numeric" value={seats} error={error}
          onChange={(e) => setSeats(e.target.value)} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="submit" className="btn-primary" disabled={add.isPending}>
            {add.isPending ? 'Adding…' : 'Add seats'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

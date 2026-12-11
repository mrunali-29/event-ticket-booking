import type { Event } from '../api/types';
import { seatsLabel } from '../lib/format';

/** How full the event is: green, then amber from 70% booked, red from 90%. */
export function SeatsMeter({ event }: { event: Event }) {
  const { seatsAvailable: left, totalSeats: total } = event;
  const booked = total > 0 ? Math.round(((total - left) / total) * 100) : 100;
  const colour = booked >= 90 ? 'bg-red-500' : booked >= 70 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs">
        <span className="font-semibold">{seatsLabel(left)}</span>
        <span className="text-muted">{booked}% booked</span>
      </div>
      <div
        role="progressbar"
        aria-label="Seats booked"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={booked}
        aria-valuetext={`${left} of ${total} seats left`}
        className="h-2 overflow-hidden rounded-full bg-subtle"
      >
        <div className={`h-full rounded-full transition-all duration-500 ${colour}`} style={{ width: `${booked}%` }} />
      </div>
    </div>
  );
}

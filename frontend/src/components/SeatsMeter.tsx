import type { Event } from '../api/types';
import { seatsLabel } from '../lib/format';
import { bookedPercent } from '../lib/highlights';

/** How full the event is; red once there is nothing left. */
export function SeatsMeter({ event }: { event: Event }) {
  const { seatsAvailable: left, totalSeats: total } = event;
  const booked = Math.round(bookedPercent(event));
  const colour = left === 0 ? 'bg-red-600' : 'bg-accent';

  return (
    <div>
      <div className="mb-2 flex justify-between text-xs">
        <span className="font-medium">{seatsLabel(left)}</span>
        <span className="text-muted">{booked}% booked</span>
      </div>
      <div
        role="progressbar"
        aria-label="Seats booked"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={booked}
        aria-valuetext={`${left} of ${total} seats left`}
        className="h-1.5 overflow-hidden rounded-full bg-subtle"
      >
        <div className={`h-full rounded-full transition-all duration-500 ${colour}`} style={{ width: `${booked}%` }} />
      </div>
    </div>
  );
}

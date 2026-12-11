import type { Event } from '../api/types';
import { GuestAvatar } from './GuestAvatar';

const SHOWN = 3;

/** Overlapping avatars and the first guest's name; nothing for an event with no guests. */
export function FeaturingRow({ event: { guests, category } }: { event: Event }) {
  if (guests.length === 0) return null;
  const hidden = guests.length - SHOWN;
  const others = guests.length - 1;

  return (
    <div className="flex items-center gap-3">
      <div className="flex shrink-0 items-center -space-x-2">
        {guests.slice(0, SHOWN).map((guest) => (
          <GuestAvatar key={guest.id} name={guest.name} category={category} className="size-8 text-xs ring-2 ring-surface" />
        ))}
        {hidden > 0 && (
          <span className="relative inline-flex h-8 items-center rounded-full bg-subtle px-2 text-xs font-medium whitespace-nowrap text-muted ring-2 ring-surface">
            +{hidden} more
          </span>
        )}
      </div>
      <p className="min-w-0 truncate text-sm text-muted">
        {`Featuring ${guests[0].name}${others > 0 ? ` & ${others} more` : ''}`}
      </p>
    </div>
  );
}

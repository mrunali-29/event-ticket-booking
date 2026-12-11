import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useId, useRef } from 'react';

export const MAX_GUESTS = 10;
const ROLE_IDEAS = ['Headliner', 'Keynote speaker', 'Speaker', 'Lead actor', 'Director', 'Team captain'];

/** A guest being edited; `key` keeps each row's inputs together while reordering. */
export interface GuestDraft {
  key: string;
  name: string;
  role: string;
}

interface Props {
  guests: GuestDraft[];
  onChange: (guests: GuestDraft[]) => void;
  /** Point out empty fields, once the form has been submitted. */
  showErrors: boolean;
}

const iconButton =
  'cursor-pointer rounded-lg p-1.5 text-muted transition hover:bg-subtle hover:text-ink focus-visible:outline-2 focus-visible:outline-link disabled:cursor-default disabled:opacity-30';

/** Add, remove and reorder an event's guests. */
export function GuestEditor({ guests, onChange, showErrors }: Props) {
  const roleListId = useId();
  const added = useRef(0);

  const add = () => onChange([...guests, { key: `new-${added.current++}`, name: '', role: '' }]);
  const set = (index: number, field: 'name' | 'role', value: string) =>
    onChange(guests.map((guest, i) => (i === index ? { ...guest, [field]: value } : guest)));
  const move = (index: number, by: -1 | 1) => {
    const next = [...guests];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };

  function input(index: number, field: 'name' | 'role') {
    const missing = showErrors && !guests[index][field].trim();
    const errorId = `${roleListId}-${index}-${field}`;
    return (
      <div className="min-w-0 flex-1">
        <input
          className="input"
          aria-label={`Guest ${index + 1} ${field}`}
          placeholder={field === 'name' ? 'Name' : 'Role'}
          list={field === 'role' ? roleListId : undefined}
          value={guests[index][field]}
          onChange={(e) => set(index, field, e.target.value)}
          aria-invalid={missing || undefined}
          aria-describedby={missing ? errorId : undefined}
        />
        {missing && (
          <p id={errorId} className="mt-1 text-sm text-red-600 dark:text-red-400">
            Enter a {field}
          </p>
        )}
      </div>
    );
  }

  return (
    <fieldset className="space-y-3">
      <legend className="mb-1 text-sm font-medium">
        Guests <span className="font-normal text-muted">(up to {MAX_GUESTS})</span>
      </legend>
      <datalist id={roleListId}>
        {ROLE_IDEAS.map((role) => (
          <option key={role} value={role} />
        ))}
      </datalist>

      {guests.map((guest, i) => (
        <div key={guest.key} className="space-y-2 rounded-lg border border-line p-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            {input(i, 'name')}
            {input(i, 'role')}
          </div>
          <div className="flex justify-end gap-1">
            <button type="button" className={iconButton} aria-label={`Move guest ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
              <ArrowUp className="size-4" aria-hidden="true" />
            </button>
            <button type="button" className={iconButton} aria-label={`Move guest ${i + 1} down`} disabled={i === guests.length - 1} onClick={() => move(i, 1)}>
              <ArrowDown className="size-4" aria-hidden="true" />
            </button>
            <button type="button" className={`${iconButton} hover:text-red-600`} aria-label={`Remove guest ${i + 1}`} onClick={() => onChange(guests.filter((_, j) => j !== i))}>
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}

      <button type="button" className="btn-secondary" disabled={guests.length >= MAX_GUESTS} onClick={add}>
        <Plus className="size-4" aria-hidden="true" />
        Add guest
      </button>
    </fieldset>
  );
}

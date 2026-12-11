import { CalendarSearch, CircleAlert, RotateCw } from 'lucide-react';
import { ReactNode } from 'react';

const Bone = ({ className }: { className: string }) => (
  <div data-testid="skeleton" className={`animate-pulse rounded-lg bg-subtle ${className}`} />
);

/** Grey shapes where the content will be: event cards in a grid, or a list of rows. */
export function Skeleton({ label, layout = 'list' }: { label: string; layout?: 'cards' | 'list' }) {
  const items = [0, 1, 2, 3, 4, 5].slice(0, layout === 'cards' ? 6 : 3);
  return (
    <div role="status" className={layout === 'cards' ? 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-4'}>
      <span className="sr-only">{label}</span>
      {items.map((i) =>
        layout === 'cards' ? (
          <div key={i} aria-hidden="true" className="card overflow-hidden">
            <Bone className="h-32 rounded-none" />
            <div className="space-y-3 p-5">
              <Bone className="h-5 w-3/4" />
              <Bone className="h-4 w-1/2" />
              <Bone className="h-2 w-full" />
              <Bone className="h-9 w-full" />
            </div>
          </div>
        ) : (
          <div key={i} aria-hidden="true" className="card flex items-center gap-4 p-5">
            <Bone className="size-16 shrink-0" />
            <div className="flex-1 space-y-3">
              <Bone className="h-5 w-1/2" />
              <Bone className="h-4 w-3/4" />
            </div>
          </div>
        ),
      )}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card animate-rise border-dashed px-6 py-14 text-center">
      <div aria-hidden="true" className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-linear-to-br from-brand-500/20 to-fuchsia-500/20">
        <CalendarSearch className="size-9 text-accent" />
      </div>
      <p className="text-lg font-bold">{title}</p>
      {children && <div className="mt-3 text-sm text-muted">{children}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="animate-rise rounded-2xl border border-red-500/30 bg-red-500/10 px-6 py-10 text-center">
      <CircleAlert className="mx-auto mb-3 size-10 text-red-500" aria-hidden="true" />
      <p className="font-semibold">{message}</p>
      <button type="button" className="btn-secondary mt-4" onClick={onRetry}>
        <RotateCw className="size-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}

/** An inline error above a form. */
export function FormError({ message }: { message: string | null | undefined }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

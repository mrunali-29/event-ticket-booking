import { Ticket } from 'lucide-react';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-semibold tracking-tight ${className}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-ink text-surface">
        <Ticket className="size-4" aria-hidden="true" />
      </span>
      EventHub
    </span>
  );
}

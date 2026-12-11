import { Ticket } from 'lucide-react';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-xl font-extrabold tracking-tight ${className}`}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-linear-to-br from-brand-600 to-fuchsia-600 text-white">
        <Ticket className="size-5 -rotate-12" aria-hidden="true" />
      </span>
      EventHub
    </span>
  );
}

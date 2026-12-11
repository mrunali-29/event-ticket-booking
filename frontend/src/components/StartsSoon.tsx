import { startsInLabel } from '../lib/highlights';

/** A pill for events within a week; renders nothing otherwise. */
export function StartsSoon({ iso, className = '' }: { iso: string; className?: string }) {
  const label = startsInLabel(iso);
  if (!label) return null;
  return (
    <span className={`rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 shadow ${className}`}>{label}</span>
  );
}

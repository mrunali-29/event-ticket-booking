import { Armchair, CalendarDays, LucideIcon, Ticket, Zap } from 'lucide-react';
import { ReactNode } from 'react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const PERKS: { icon: LucideIcon; text: string }[] = [
  { icon: CalendarDays, text: 'Concerts, conferences, sports and theatre in one place' },
  { icon: Zap, text: 'Book your tickets in a few seconds' },
  { icon: Armchair, text: 'See live seat counts before they sell out' },
];

/** Split screen: what you get on the left, the form on the right. Stacks on phones. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative overflow-hidden bg-linear-to-br from-brand-700 via-violet-600 to-fuchsia-600 px-6 py-8 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div aria-hidden="true" className="absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-20 size-96 rounded-full bg-amber-300/20 blur-3xl" />
        <Ticket aria-hidden="true" className="absolute right-6 bottom-24 hidden size-56 -rotate-12 text-white/10 lg:block" />
        <Logo className="relative" />
        <div className="relative mt-4 max-w-md lg:mt-0">
          <p className="text-2xl leading-tight font-extrabold lg:text-5xl">Your next unforgettable evening starts here.</p>
          <ul className="mt-8 hidden space-y-4 lg:block">
            {PERKS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/90">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative hidden text-sm text-white/60 lg:block">Event ticket booking, made simple.</p>
      </aside>
      <main className="relative flex items-start justify-center px-4 py-16 lg:items-center">
        <ThemeToggle className="absolute top-3 right-4" />
        <div className="w-full max-w-sm animate-rise">
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 mb-7 text-muted">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}

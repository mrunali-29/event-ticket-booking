import { ReactNode } from 'react';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

/** A centred card with the logo above it, for logging in and registering. */
export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <ThemeToggle className="absolute top-4 right-4" />
      <Logo className="mb-8" />
      <div className="card w-full max-w-sm p-8">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-muted">Book tickets for events near you</p>
        {children}
      </div>
    </main>
  );
}

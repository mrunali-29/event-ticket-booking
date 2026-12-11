import { CalendarDays, LogOut, LucideIcon, Settings, Ticket } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
    isActive ? 'bg-accent/10 text-link' : 'text-muted hover:bg-subtle hover:text-ink'
  }`;

export function Layout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const links: { to: string; label: string; icon: LucideIcon }[] = [
    { to: '/', label: 'Events', icon: CalendarDays },
    { to: '/bookings', label: 'My bookings', icon: Ticket },
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Manage events', icon: Settings }] : []),
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/">
            <Logo />
          </Link>
          <nav aria-label="Main" className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
                <Icon className="hidden size-4 sm:block" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-sm text-muted lg:inline">{user?.name}</span>
            <ThemeToggle />
            <button type="button" className="btn-secondary" onClick={logout}>
              <LogOut className="size-4" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </header>
      {/* Keyed by path so each page fades in. */}
      <main key={pathname} className="mx-auto max-w-6xl animate-fade-in px-4 py-8 sm:py-12">
        <Outlet />
      </main>
    </div>
  );
}

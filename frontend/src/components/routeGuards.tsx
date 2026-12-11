import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ErrorState, Skeleton } from './states';

/** Pages for logged-in users only; everyone else goes to the login page. */
export function ProtectedRoute() {
  const { token, user, userError, retryUser } = useAuth();
  const location = useLocation();

  if (!token) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user) return <Outlet />;
  return (
    <main className="mx-auto max-w-lg px-4 py-16">
      {userError ? <ErrorState message={userError.message} onRetry={retryUser} /> : <Skeleton label="Loading…" />}
    </main>
  );
}

/** Login and register: once logged in, go back to where the user was headed. */
export function PublicOnlyRoute() {
  const { token } = useAuth();
  const location = useLocation();

  if (token) return <Navigate to={location.state?.from ?? '/'} replace />;
  return <Outlet />;
}

/** Admin pages. Hiding them is a courtesy; the API is what refuses a USER (403). */
export function AdminRoute() {
  const { user } = useAuth();
  return user?.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />;
}

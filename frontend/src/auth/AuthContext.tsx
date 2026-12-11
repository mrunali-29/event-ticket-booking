import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ReactNode, createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from '../api/client';
import type { User } from '../api/types';

interface Auth {
  token: string | null;
  /** The logged-in user; undefined while loading or logged out. */
  user: User | undefined;
  userError: Error | null;
  retryUser: () => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState(tokenStore.get);
  const queryClient = useQueryClient();

  const me = useQuery({
    queryKey: ['me', token],
    queryFn: () => api<User>('/api/auth/me'),
    enabled: token !== null,
    staleTime: Infinity,
  });

  const logout = useCallback(() => {
    tokenStore.clear();
    setToken(null);
    // The next person to log in on this browser must not see cached data.
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  const login = async (email: string, password: string) => {
    const result = await api<{ token: string }>('/api/auth/login', { method: 'POST', body: { email, password } });
    tokenStore.set(result.token);
    setToken(result.token);
  };

  return (
    <AuthContext.Provider
      value={{ token, user: me.data, userError: me.error, retryUser: () => void me.refetch(), login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}

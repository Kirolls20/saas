import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { api } from './api-service';
import type { AuthState, AuthContextValue } from './types';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    isOnboardingCompleted: false,
  });

  useEffect(() => {
    const user = api.getUser();
    const hasTokens = api.hasTokens();
    if (user && hasTokens) {
      setState({ user, isAuthenticated: true, isLoading: false, isOnboardingCompleted: user.is_onboarding_completed });
    } else {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  const login = useCallback(async (credentials: { email: string; password: string }) => {
    const res = await api.login(credentials);
    api.setTokens({ access: res.access, refresh: res.refresh });
    api.setUser(res.user);
    setState({ user: res.user, isAuthenticated: true, isLoading: false, isOnboardingCompleted: res.user.is_onboarding_completed });
  }, []);

  const register = useCallback(async (data: { provisioning_token: string; username: string; admin_email: string; admin_password: string; admin_first_name: string; admin_last_name?: string; admin_phone?: string }) => { await api.register(data); }, []);

  const logout = useCallback(async () => {
    const refresh = api.getRefreshToken();
    if (refresh) { try { await api.logout(refresh); } catch {} }
    api.clearTokens();
    setState({ user: null, isAuthenticated: false, isLoading: false, isOnboardingCompleted: false });
  }, []);

  const refreshUser = useCallback(async () => {
    const user = await api.fetchCurrentUser();
    api.setUser(user);
    setState(prev => ({ ...prev, user, isOnboardingCompleted: user.is_onboarding_completed }));
  }, []);

  return <AuthContext.Provider value={{ ...state, login, register, logout, refreshUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

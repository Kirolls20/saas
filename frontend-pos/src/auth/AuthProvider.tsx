import { createContext, useContext, useState, useCallback } from 'react';
import { api } from './api-service';
import type { AuthState, AuthContextValue, RegisterData } from './types';

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const user = api.getUser();
    const hasTokens = api.hasTokens();
    if (user && hasTokens) {
      return { user, isAuthenticated: true, isLoading: false, isOnboardingCompleted: user.is_onboarding_completed };
    }
    return { user: null, isAuthenticated: false, isLoading: false, isOnboardingCompleted: false };
  });

  const login = useCallback(async (credentials: { email: string; password: string }) => {
    const res = await api.login(credentials);
    api.setTokens({ access: res.access, refresh: res.refresh });
    api.setUser(res.user);
    setState({ user: res.user, isAuthenticated: true, isLoading: false, isOnboardingCompleted: res.user.is_onboarding_completed });
  }, []);

  const register = useCallback(async (data: RegisterData) => { await api.register(data); }, []);

  const completeOnboarding = useCallback(async (payload: unknown) => {
    const res = await api.completeOnboarding(payload);
    const completedUser = { ...res.user, is_onboarding_completed: true };
    api.setUser(completedUser);
    setState({ user: completedUser, isAuthenticated: true, isLoading: false, isOnboardingCompleted: true });
  }, []);

  const logout = useCallback(async () => {
    const refresh = api.getRefreshToken();
    if (refresh) { try { await api.logout(refresh); } catch { /* Local session is still cleared below. */ } }
    api.clearTokens();
    setState({ user: null, isAuthenticated: false, isLoading: false, isOnboardingCompleted: false });
  }, []);

  const refreshUser = useCallback(async () => {
    const user = await api.fetchCurrentUser();
    api.setUser(user);
    setState(prev => ({ ...prev, user, isOnboardingCompleted: user.is_onboarding_completed }));
  }, []);

  return <AuthContext.Provider value={{ ...state, login, register, completeOnboarding, logout, refreshUser }}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}

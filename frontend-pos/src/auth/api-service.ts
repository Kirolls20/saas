import type { AuthUser, AuthTokens, LoginCredentials, RegisterData } from './types';
import type { BusinessTypeOption, CountryOption, OnboardingProfile } from '../businessProfiles';

export class AuthApiError extends Error {
  status: number;
  data?: Record<string, unknown>;

  constructor(message: string, status: number, data?: Record<string, unknown>) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.data = data;
  }
}

class AuthApiService {
  private accessToken: string | null = null;
  private refreshTokenValue: string | null = null;
  private refreshPromise: Promise<string> | null = null;

  constructor() { this.loadTokens(); }

  setTokens(tokens: AuthTokens) {
    this.accessToken = tokens.access;
    this.refreshTokenValue = tokens.refresh;
    this.persistItem('access_token', tokens.access);
    this.persistItem('refresh_token', tokens.refresh);
  }

  loadTokens() {
    this.accessToken = this.getStoredItem('access_token');
    this.refreshTokenValue = this.getStoredItem('refresh_token');
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshTokenValue = null;
    this.removeItem('access_token');
    this.removeItem('refresh_token');
    this.removeItem('user');
    this.removeItem('onboarding_profile');
    this.removeItem('pending_registration_profile');
  }

  setUser(user: AuthUser) { this.persistItem('user', JSON.stringify(user)); }

  getUser(): AuthUser | null {
    const raw = this.getStoredItem('user');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }

  hasTokens(): boolean { this.loadTokens(); return !!this.refreshTokenValue; }
  getAccessToken(): string | null { this.loadTokens(); return this.accessToken; }
  getRefreshToken(): string | null { this.loadTokens(); return this.refreshTokenValue; }

  private getBaseUrl(): string {
    const envUrl = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL;
    return (envUrl || 'http://localhost:8000').replace(/\/$/, '');
  }

  async request<T>(endpoint: string, options: RequestInit = {}, requireAuth = true): Promise<T> {
    const url = `${this.getBaseUrl()}${endpoint}`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as Record<string, string>) };
    if (requireAuth && this.accessToken) headers['Authorization'] = `Bearer ${this.accessToken}`;

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401 && this.refreshTokenValue) {
      const newToken = await this.refreshAccess();
      headers['Authorization'] = `Bearer ${newToken}`;
      const retry = await fetch(url, { ...options, headers });
      if (!retry.ok) {
        const errData = await retry.json().catch(() => ({}));
        throw new AuthApiError(errData.detail || retry.statusText, retry.status, errData);
      }
      return retry.json() as Promise<T>;
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const message = errData.detail || errData.non_field_errors?.[0] || errData.email?.[0] || errData.password?.[0] || Object.values(errData).flat()[0] || response.statusText;
      throw new AuthApiError(message, response.status, errData);
    }

    return response.json() as Promise<T>;
  }

  async refreshAccess(): Promise<string> {
    if (this.refreshPromise) return this.refreshPromise;
    this.refreshPromise = (async () => {
      try {
        const res = await fetch(`${this.getBaseUrl()}/api/token/refresh/`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: this.refreshTokenValue }),
        });
        if (!res.ok) throw new AuthApiError('Session expired. Please log in again.', 401);
        const data = await res.json();
        this.accessToken = data.access;
        this.persistItem('access_token', data.access);
        return data.access as string;
      } finally { this.refreshPromise = null; }
    })();
    return this.refreshPromise;
  }

  async register(data: RegisterData) {
    const { company_name, subdomain, ...backendData } = data;
    if (company_name || subdomain) {
      this.persistItem('pending_registration_profile', JSON.stringify({ company_name, subdomain }));
    }
    return this.request<{ message: string; tenant_id: string; user_id: string }>('/api/auth/register/', { method: 'POST', body: JSON.stringify(backendData) }, false);
  }

  async login(credentials: LoginCredentials) {
    return this.request<{ access: string; refresh: string; user: AuthUser }>('/api/auth/login/', { method: 'POST', body: JSON.stringify(credentials) }, false);
  }

  async logout(refresh: string) {
    return this.request<{ message: string }>('/api/auth/logout/', { method: 'POST', body: JSON.stringify({ refresh }) }, false);
  }

  async verifyEmail(token: string) {
    return this.request<{ message: string }>('/api/auth/verify-email/', { method: 'POST', body: JSON.stringify({ token }) }, false);
  }

  async completeOnboarding(payload: unknown) {
    return this.request<{ message: string; tenant_id: string; user: AuthUser }>('/api/onboarding/complete/', { method: 'POST', body: JSON.stringify(payload) });
  }

  async fetchCurrentUser() {
    return this.request<AuthUser>('/api/auth/me/');
  }

  async listBusinessTypes() {
    return this.request<BusinessTypeOption[]>('/api/public/business-types/', {}, false);
  }

  async listCountries() {
    return this.request<CountryOption[]>('/api/public/countries/', {}, false);
  }

  setOnboardingProfile(profile: OnboardingProfile) {
    this.persistItem('onboarding_profile', JSON.stringify(profile));
  }

  getOnboardingProfile(): OnboardingProfile | null {
    const raw = this.getStoredItem('onboarding_profile');
    if (!raw) return null;
    try { return JSON.parse(raw) as OnboardingProfile; } catch { return null; }
  }

  getPendingRegistrationProfile(): { company_name?: string; subdomain?: string } | null {
    const raw = this.getStoredItem('pending_registration_profile');
    if (!raw) return null;
    try { return JSON.parse(raw) as { company_name?: string; subdomain?: string }; } catch { return null; }
  }

  private persistItem(key: string, value: string) { try { if (typeof window !== 'undefined') localStorage.setItem(key, value); } catch { return undefined; } }
  private getStoredItem(key: string): string | null { try { if (typeof window !== 'undefined') return localStorage.getItem(key); } catch { return null; } return null; }
  private removeItem(key: string) { try { if (typeof window !== 'undefined') localStorage.removeItem(key); } catch { return undefined; } }
}

export const api = new AuthApiService();

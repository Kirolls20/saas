import { getAuthConfig } from './config';
import type { AuthUser, AuthTokens, LoginCredentials, RegisterData, RegisterResponse } from './types';

export class AuthApiError extends Error {
  status: number;
  data?: Record<string, unknown>;
  constructor(message: string, status: number, data?: Record<string, unknown>) {
    super(message); this.name = 'AuthApiError'; this.status = status; this.data = data;
  }
}

class AuthApiService {
  private accessToken: string | null = null;
  private refreshTokenValue: string | null = null;
  private refreshPromise: Promise<string> | null = null;
  constructor() { this.loadTokens(); }
  setTokens(t: AuthTokens) { this.accessToken = t.access; this.refreshTokenValue = t.refresh; this.p('access_token', t.access); this.p('refresh_token', t.refresh); }
  loadTokens() { this.accessToken = this.g('access_token'); this.refreshTokenValue = this.g('refresh_token'); }
  clearTokens() { this.accessToken = null; this.refreshTokenValue = null; this.r('access_token'); this.r('refresh_token'); this.r('user'); }
  setUser(u: AuthUser) { this.p('user', JSON.stringify(u)); }
  getUser(): AuthUser | null { const raw = this.g('user'); if (!raw) return null; try { return JSON.parse(raw); } catch { return null; } }
  hasTokens(): boolean { this.loadTokens(); return !!this.refreshTokenValue; }
  getRefreshToken(): string | null { this.loadTokens(); return this.refreshTokenValue; }
  private baseUrl(): string {
    return getAuthConfig().apiBaseUrl.replace(/\/$/, '');
  }
  private p(k: string, v: string) { try { if (typeof window !== 'undefined') localStorage.setItem(k, v); } catch {} }
  private g(k: string): string | null { try { if (typeof window !== 'undefined') return localStorage.getItem(k); } catch {} return null; }
  private r(k: string) { try { if (typeof window !== 'undefined') localStorage.removeItem(k); } catch {} }

  async request<T>(ep: string, opts: RequestInit = {}, auth = true): Promise<T> {
    const url = this.baseUrl() + ep;
    const h: Record<string, string> = { 'Content-Type': 'application/json', ...(opts.headers as Record<string, string>) };
    if (auth && this.accessToken) h['Authorization'] = 'Bearer ' + this.accessToken;

    let res: Response;
    try {
      res = await fetch(url, { ...opts, headers: h });
    } catch {
      throw new AuthApiError(
        'Unable to reach the server. Make sure the backend is running (python manage.py runserver).',
        0,
      );
    }

    if (res.status === 401 && this.refreshTokenValue) {
      const nt = await this.refreshAccess();
      h['Authorization'] = 'Bearer ' + nt;
      let r2: Response;
      try {
        r2 = await fetch(url, { ...opts, headers: h });
      } catch {
        throw new AuthApiError(
          'Unable to reach the server. Make sure the backend is running (python manage.py runserver).',
          0,
        );
      }
      if (!r2.ok) { const d = await r2.json().catch(() => ({})); throw new AuthApiError(d.detail || r2.statusText, r2.status, d); }
      return r2.json() as Promise<T>;
    }
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      const msg = d.detail || d.non_field_errors?.[0] || d.email?.[0] || d.password?.[0] || Object.values(d).flat()[0] || res.statusText;
      throw new AuthApiError(String(msg), res.status, d);
    }
    return res.json() as Promise<T>;
  }

  async refreshAccess(): Promise<string> {
    if (this.refreshPromise) return this.refreshPromise;
    this.refreshPromise = (async () => {
      try {
        const r = await fetch(this.baseUrl() + '/api/token/refresh/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh: this.refreshTokenValue }) });
        if (!r.ok) throw new AuthApiError('Session expired.', 401);
        const d = await r.json(); this.accessToken = d.access; this.p('access_token', d.access); return d.access as string;
      } finally { this.refreshPromise = null; }
    })();
    return this.refreshPromise;
  }

  async register(data: RegisterData): Promise<RegisterResponse> { return this.request<RegisterResponse>('/api/accounts/register/', { method: 'POST', body: JSON.stringify(data) }, false); }
  async login(c: LoginCredentials) { return this.request<{ access: string; refresh: string; user: AuthUser }>('/api/accounts/login/', { method: 'POST', body: JSON.stringify(c) }, false); }
  async logout(refresh: string) { return this.request<{ message: string }>('/api/auth/logout/', { method: 'POST', body: JSON.stringify({ refresh }) }, false); }
  async verifyEmail(token: string) { return this.request<{ message: string; email: string }>('/api/accounts/verify-email/?token=' + encodeURIComponent(token), {}, false); }
  async resendVerification(email: string) { return this.request<{ message: string }>('/api/accounts/send-verification/', { method: 'POST', body: JSON.stringify({ email }) }, false); }
}

export const api = new AuthApiService();

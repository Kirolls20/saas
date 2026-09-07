export type UserStatus = 'pending' | 'active' | 'suspended' | 'disabled';
export type TenantStatus = 'pending' | 'active' | 'suspended' | 'trial' | 'cancelled' | 'archived';

export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_superuser: boolean;
  tenant_id: string | null;
  is_email_verified: boolean;
  is_onboarding_completed: boolean;
  user_status: UserStatus;
  tenant_status: TenantStatus | null;
}
export interface AuthTokens { access: string; refresh: string; }
export interface LoginCredentials { email: string; password: string; }
export interface RegisterData {
  email: string; password: string; first_name: string; last_name: string;
  tenant_name: string; business_type: string; country: string;
}
export interface RegisterResponse {
  message: string; user_id: string; tenant_id: string;
  tenant_name: string; tenant_slug: string; api_key?: string;
}
export interface VerifyEmailResponse { message: string; email: string; }
export interface ResendVerificationResponse { message: string; }
export interface AuthState {
  user: AuthUser | null; isAuthenticated: boolean;
  isLoading: boolean; isOnboardingCompleted: boolean;
}
export interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<RegisterResponse>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

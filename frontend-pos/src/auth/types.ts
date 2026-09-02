export interface AuthUser {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_superuser: boolean;
  tenant_id: string | null;
  firstname?: string;
  is_email_verified: boolean;
  is_onboarding_completed: boolean;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  provisioning_token: string;
  username: string;
  admin_email: string;
  admin_password: string;
  //admin_first_name: string;
  //admin_last_name?: string;
  //admin_phone?: string;
  //company_name?: string;
  //subdomain?: string;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isOnboardingCompleted: boolean;
}

export interface AuthContextValue extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  completeOnboarding: (payload: unknown) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

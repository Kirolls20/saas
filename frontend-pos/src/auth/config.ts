export interface AuthConfig {
  apiBaseUrl: string;
}

let config: AuthConfig = { apiBaseUrl: 'http://localhost:8000' };

export function configureAuth(newConfig: Partial<AuthConfig>) {
  config = { ...config, ...newConfig };
}

export function getAuthConfig(): AuthConfig {
  return config;
}

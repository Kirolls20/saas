export interface AuthConfig { apiBaseUrl: string; }

/** Empty string = same-origin requests (Vite dev proxy forwards /api → backend). */
let config: AuthConfig = { apiBaseUrl: '' };

export function configureAuth(newConfig: Partial<AuthConfig>) {
  config = { ...config, ...newConfig };
}

export function getAuthConfig(): AuthConfig {
  return config;
}

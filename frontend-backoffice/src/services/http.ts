import { api } from '../auth';

/**
 * Thin wrapper over the existing auth api client so dashboard services
 * inherit token storage, 401 refresh, and error shaping for free.
 */

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

export function buildQueryString(params: QueryParams): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    search.append(key, String(value));
  }
  const query = search.toString();
  return query ? `?${query}` : '';
}

export async function apiGet<T>(path: string, params: QueryParams = {}, signal?: AbortSignal): Promise<T> {
  return api.request<T>(`${path}${buildQueryString(params)}`, signal ? { signal } : {});
}

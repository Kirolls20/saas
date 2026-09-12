import type { DashboardPayload, DashboardQuery } from '../types/dashboard';
import { apiGet } from './http';
import { buildMockDashboard } from './mock/mock-dashboard';

/**
 * Dashboard data access.
 *
 * `getDashboard` returns the same shape from either implementation, so the
 * UI never knows which one is active. Set `VITE_USE_MOCK_API=false` to hit
 * `GET /api/backoffice/dashboard/` instead of the mock.
 */

export interface DashboardService {
  getDashboard(query: DashboardQuery, signal?: AbortSignal): Promise<DashboardPayload>;
}

/** Realistic latency so skeleton loaders are exercised in development. */
const MOCK_LATENCY_MS = 320;

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export const mockDashboardService: DashboardService = {
  async getDashboard(query, signal) {
    await delay(MOCK_LATENCY_MS, signal);
    return buildMockDashboard(query);
  },
};

export const httpDashboardService: DashboardService = {
  async getDashboard(query, signal) {
    const payload = await apiGet<DashboardPayload>(
      '/api/backoffice/dashboard/',
      {
        // The server must re-derive tenant/branch scope from the token; these
        // are a selection hint only, never an authorization decision.
        tenant: query.tenantId,
        branch: query.branchId,
        start_date: query.range.startDate,
        end_date: query.range.endDate,
      },
      signal,
    );

    return payload;
  },
};

const useMockApi = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const dashboardService: DashboardService = useMockApi ? mockDashboardService : httpDashboardService;

export function isMockApiEnabled(): boolean {
  return useMockApi;
}

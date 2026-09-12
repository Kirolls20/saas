import { useCallback, useEffect, useMemo, useState } from 'react';
import { useWorkspace } from '../context/WorkspaceProvider';
import { dashboardService } from '../services/dashboard-service';
import type { DashboardPayload, DashboardQuery, SectionKey } from '../types/dashboard';

export type DashboardStatus = 'loading' | 'ready' | 'error';

export interface DashboardState {
  data: DashboardPayload | null;
  status: DashboardStatus;
  /** Set when a refetch fails after a successful load; the data stays on screen. */
  error: string | null;
  /** Serving cached data while the new selection loads. */
  isRefreshing: boolean;
  retry: () => void;
  /** True when the payload has nothing to show for a section. */
  isEmpty: (section: SectionKey) => boolean;
}

/**
 * Dashboard data for the current workspace selection.
 *
 * Requests are aborted when the selection changes (no stale overwrite),
 * and results are cached per selection so flipping back to a previous
 * date range or branch is instant while it revalidates.
 */
const cache = new Map<string, DashboardPayload>();

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Unable to load dashboard data.';
}

export function useDashboard(): DashboardState {
  const { activeTenant, activeBranch, activeBranchId, branches, range, profile } = useWorkspace();

  const query = useMemo<DashboardQuery>(
    () => ({
      tenantId: activeTenant.id,
      tenantName: activeTenant.name,
      businessType: activeTenant.businessType,
      branchId: activeBranchId,
      branchName: activeBranch?.name ?? 'All Branches',
      branches: branches.map((branch) => ({ id: branch.id, name: branch.name, code: branch.code })),
      range,
      trialEndsInDays: profile.trialEndsInDays,
    }),
    [
      activeTenant.id,
      activeTenant.name,
      activeTenant.businessType,
      activeBranchId,
      activeBranch?.name,
      branches,
      range,
      profile.trialEndsInDays,
    ],
  );

  const cacheKey = `${query.tenantId}|${query.branchId ?? 'all'}|${query.range.startDate}|${query.range.endDate}`;

  const [data, setData] = useState<DashboardPayload | null>(() => cache.get(cacheKey) ?? null);
  const [status, setStatus] = useState<DashboardStatus>(() => (cache.has(cacheKey) ? 'ready' : 'loading'));
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const cached = cache.get(cacheKey);

    if (cached) {
      setData(cached);
      setStatus('ready');
      setIsRefreshing(true);
    } else {
      setStatus('loading');
      setIsRefreshing(false);
    }
    setError(null);

    dashboardService
      .getDashboard(query, controller.signal)
      .then((payload) => {
        cache.set(cacheKey, payload);
        setData(payload);
        setStatus('ready');
        setError(null);
        setIsRefreshing(false);
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === 'AbortError') return;
        if (cause instanceof Error && cause.name === 'AbortError') return;
        setError(errorMessage(cause));
        setIsRefreshing(false);
        // Keep showing cached data when a background refresh fails.
        setStatus(cache.has(cacheKey) ? 'ready' : 'error');
      });

    return () => controller.abort();
  }, [cacheKey, query, attempt]);

  const retry = useCallback(() => {
    cache.delete(cacheKey);
    setData(null);
    setStatus('loading');
    setAttempt((value) => value + 1);
  }, [cacheKey]);

  const isEmpty = useCallback(
    (section: SectionKey): boolean => {
      if (!data) return false;
      switch (section) {
        case 'sales':
          return !data.meta.hasSalesData || data.sales.points.length === 0;
        case 'channels':
          return data.channels.length === 0;
        case 'branches':
          return data.branches.length === 0;
        case 'topProducts':
          return data.topProducts.length === 0;
        case 'inventory':
          return data.inventory.skuCount === 0;
        case 'alerts':
          return data.alerts.length === 0;
        case 'transactions':
          return data.transactions.length === 0;
        case 'cashbox':
          return data.cashbox.openingBalance === 0 && data.cashbox.cashSales === 0;
        case 'foodCost':
          return data.foodCost === null;
        case 'kpis':
        case 'quickActions':
        default:
          return false;
      }
    },
    [data],
  );

  return { data, status, error, isRefreshing, retry, isEmpty };
}

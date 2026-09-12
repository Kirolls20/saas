import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth';
import { createMockWorkspaceProfile } from '../services/mock/mock-workspace';
import type { DateRange, RangePreset } from '../types/dashboard';
import { RANGE_PRESETS } from '../types/dashboard';
import type { RoleCode } from '../types/permissions';
import { isRoleCode } from '../types/permissions';
import type { Branch, TenantSummary, WorkspaceProfile } from '../types/workspace';
import { buildDateRange } from '../utils/format';

/**
 * "Where am I?" state: which tenant, which branch, which date range, and
 * under which role.
 *
 * Tenant/branch/range live in the URL so a dashboard view is shareable and
 * survives a refresh. Role comes from the mock workspace (or the dev
 * switcher) until `/api/accounts/me/` exists.
 */

const ROLE_STORAGE_KEY = 'ff.role';
const DEFAULT_PRESET: RangePreset = 'last7';

interface WorkspaceContextValue {
  profile: WorkspaceProfile;
  tenants: TenantSummary[];
  activeTenant: TenantSummary;
  /** Branches this user is allowed to see, for the active tenant. */
  branches: Branch[];
  activeBranch: Branch | null;
  activeBranchId: string | null;
  isAllBranches: boolean;
  range: DateRange;
  /** True while a dev role override is active (development only). */
  roleOverride: boolean;
  setTenant: (tenantId: string) => void;
  setBranch: (branchId: string | null) => void;
  setRangePreset: (preset: RangePreset, custom?: { startDate: string; endDate: string }) => void;
  setRole: (role: RoleCode) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function readStoredRole(): RoleCode {
  try {
    const stored = localStorage.getItem(ROLE_STORAGE_KEY);
    if (stored && isRoleCode(stored)) return stored;
  } catch {
    /* ignore storage failures */
  }
  return 'owner';
}

function isRangePreset(value: string | null): value is RangePreset {
  return value !== null && (RANGE_PRESETS as readonly string[]).includes(value);
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [storedRole, setStoredRole] = useState<RoleCode>(() => readStoredRole());

  // The role switcher is a development affordance; a real deployment takes
  // the role from the server-side profile.
  const role: RoleCode = import.meta.env.DEV ? storedRole : 'owner';

  const tenantParam = searchParams.get('tenant');
  const activeTenantId = tenantParam ?? user?.tenant_id ?? 'demo-tenant-primary';

  const profile = useMemo(
    () =>
      createMockWorkspaceProfile({
        tenantId: activeTenantId,
        role,
        user: user
          ? {
              id: user.id,
              email: user.email,
              firstName: user.first_name,
              lastName: user.last_name,
            }
          : null,
      }),
    // Rebuild only when the identity actually changes.
    [activeTenantId, role, user?.id, user?.email, user?.first_name, user?.last_name],
  );

  const branches = useMemo(
    () => profile.branches.filter((branch) => profile.allowedBranchIds.includes(branch.id)),
    [profile],
  );

  const branchParam = searchParams.get('branch');
  const activeBranch = branches.find((branch) => branch.id === branchParam) ?? null;
  const activeBranchId = activeBranch?.id ?? null;

  const presetParam = searchParams.get('range');
  const preset: RangePreset = isRangePreset(presetParam) ? presetParam : DEFAULT_PRESET;
  const from = searchParams.get('from') ?? undefined;
  const to = searchParams.get('to') ?? undefined;

  const range = useMemo(
    () => buildDateRange(preset, new Date(), from && to ? { startDate: from, endDate: to } : undefined),
    [preset, from, to],
  );

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(updates)) {
            if (value === null) next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setTenant = useCallback(
    (tenantId: string) => {
      // Branch ids are tenant-scoped, so the selection cannot carry over.
      updateParams({ tenant: tenantId, branch: null });
    },
    [updateParams],
  );

  const setBranch = useCallback(
    (branchId: string | null) => {
      updateParams({ branch: branchId });
    },
    [updateParams],
  );

  const setRangePreset = useCallback(
    (nextPreset: RangePreset, custom?: { startDate: string; endDate: string }) => {
      if (nextPreset === 'custom' && custom) {
        updateParams({ range: 'custom', from: custom.startDate, to: custom.endDate });
        return;
      }
      updateParams({ range: nextPreset, from: null, to: null });
    },
    [updateParams],
  );

  const setRole = useCallback((next: RoleCode) => {
    setStoredRole(next);
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, next);
    } catch {
      /* ignore storage failures */
    }
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      profile,
      tenants: profile.tenants,
      activeTenant: profile.tenant,
      branches,
      activeBranch,
      activeBranchId,
      isAllBranches: activeBranchId === null,
      range,
      roleOverride: import.meta.env.DEV && storedRole !== 'owner',
      setTenant,
      setBranch,
      setRangePreset,
      setRole,
    }),
    [profile, branches, activeBranch, activeBranchId, range, storedRole, setTenant, setBranch, setRangePreset, setRole],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within a WorkspaceProvider');
  return context;
}

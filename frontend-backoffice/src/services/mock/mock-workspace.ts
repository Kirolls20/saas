import type { RoleCode } from '../../types/permissions';
import type { Branch, TenantSummary, WorkspaceProfile, WorkspaceUser } from '../../types/workspace';
import { initialsFor } from '../../types/workspace';

/**
 * Demo workspace fixtures.
 *
 * The real API does not expose tenant names, branches, or the caller's
 * role yet (the login payload only carries `tenant_id`), so the shell is
 * driven by these fixtures. They are shaped exactly like the eventual
 * `/api/accounts/me/` response, which is the only file that has to
 * change when that endpoint lands.
 */

export const MOCK_TENANTS: TenantSummary[] = [
  {
    id: 'demo-tenant-primary',
    name: 'Freebuff Restaurant',
    slug: 'freebuff-restaurant',
    businessType: 'restaurant',
    initials: 'FR',
  },
  {
    id: 'demo-tenant-market',
    name: 'Freebuff Market',
    slug: 'freebuff-market',
    businessType: 'supermarket',
    initials: 'FM',
  },
];

export const MOCK_BRANCHES: Record<string, Branch[]> = {
  'demo-tenant-primary': [
    { id: 'br-main', name: 'Main Branch', code: 'MAIN', isDefault: true },
    { id: 'br-downtown', name: 'Downtown', code: 'DTN', isDefault: false },
    { id: 'br-airport', name: 'Airport', code: 'AIR', isDefault: false },
  ],
  'demo-tenant-market': [
    { id: 'br-market-main', name: 'Zamalek Store', code: 'ZMK', isDefault: true },
    { id: 'br-market-east', name: 'Nasr City Store', code: 'NSC', isDefault: false },
  ],
};

export const ALL_BRANCHES = '__all__';

export interface MockProfileInput {
  tenantId: string | null;
  role: RoleCode;
  user: { id: string; email: string; firstName: string; lastName: string } | null;
}

function demoUser(input: MockProfileInput): WorkspaceUser {
  const firstName = input.user?.firstName || 'Kiro';
  const lastName = input.user?.lastName || 'Adel';
  return {
    id: input.user?.id ?? 'demo-user',
    email: input.user?.email ?? 'owner@freebuff.app',
    firstName,
    lastName,
    role: input.role,
    initials: initialsFor(`${firstName} ${lastName}`),
  };
}

/**
 * Builds the active workspace. When a real `tenant_id` is available it
 * replaces the primary demo tenant's id so tenant-scoped requests still
 * target the signed-in tenant.
 */
export function createMockWorkspaceProfile(input: MockProfileInput): WorkspaceProfile {
  const tenants = MOCK_TENANTS.map((tenant, index) =>
    index === 0 && input.tenantId ? { ...tenant, id: input.tenantId } : tenant,
  );

  const active = tenants.find((tenant) => tenant.id === input.tenantId) ?? tenants[0];
  const branches = MOCK_BRANCHES[active.slug === 'freebuff-market' ? 'demo-tenant-market' : 'demo-tenant-primary'];

  return {
    user: demoUser(input),
    tenant: active,
    tenants,
    branches,
    // Branch-scoped roles only see their branch; the demo exposes all.
    allowedBranchIds: branches.map((branch) => branch.id),
    trialEndsInDays: 5,
  };
}

import type { RoleCode } from './permissions';

export const BUSINESS_TYPES = [
  'restaurant',
  'cafe',
  'supermarket',
  'retail',
  'bakery',
  'grocery',
  'wholesale',
  'pharmacy',
] as const;

export type BusinessTypeCode = (typeof BUSINESS_TYPES)[number];

export const BUSINESS_TYPE_LABELS: Record<BusinessTypeCode, string> = {
  restaurant: 'Restaurant',
  cafe: 'Café',
  supermarket: 'Supermarket',
  retail: 'Retail',
  bakery: 'Bakery',
  grocery: 'Grocery',
  wholesale: 'Wholesale',
  pharmacy: 'Pharmacy',
};

/** Business types where recipe costing is meaningful. */
export const FOOD_COST_BUSINESS_TYPES: readonly BusinessTypeCode[] = ['restaurant', 'cafe', 'bakery'];

/** Business types where expiry / shelf life drives the inventory story. */
export const PERISHABLE_BUSINESS_TYPES: readonly BusinessTypeCode[] = ['supermarket', 'grocery', 'pharmacy'];

export interface Branch {
  id: string;
  name: string;
  code: string;
  isDefault: boolean;
}

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  businessType: BusinessTypeCode;
  /** Fallback mark when the tenant has no logo asset. */
  initials: string;
}

export interface WorkspaceUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: RoleCode;
  initials: string;
}

/**
 * Everything the UI needs to know about "where am I": who, which tenant,
 * which branches, and under what role. Populated from the mock workspace
 * today; a real `/api/accounts/me/` payload drops in here unchanged.
 */
export interface WorkspaceProfile {
  user: WorkspaceUser;
  tenant: TenantSummary;
  /** Tenants the user can switch between. */
  tenants: TenantSummary[];
  branches: Branch[];
  /** Branch ids visible to this user (roles can be branch-scoped). */
  allowedBranchIds: string[];
  /** Tenant trial/subscription state, used by the subscription alert. */
  trialEndsInDays: number | null;
}

export function isBusinessTypeCode(value: string): value is BusinessTypeCode {
  return (BUSINESS_TYPES as readonly string[]).includes(value);
}

export function fullName(user: Pick<WorkspaceUser, 'firstName' | 'lastName'>): string {
  return [user.firstName, user.lastName].filter(Boolean).join(' ') || 'there';
}

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

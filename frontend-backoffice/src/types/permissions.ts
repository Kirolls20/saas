/**
 * Permission model.
 *
 * These codes mirror `DEFAULT_PERMISSIONS` in the backend
 * (`backend/apps/accounts/serializers.py`) exactly, so a future
 * `/api/accounts/me/` endpoint can hydrate them without renames.
 *
 * Frontend permission checks are UX only. The backend must stay the
 * enforcement point — the UI never assumes visibility equals authority.
 */

export const PERMISSION_CODES = [
  // Dashboard
  'dashboard.view',
  // Products
  'products.view',
  'products.create',
  'products.update',
  'products.delete',
  // Inventory
  'inventory.view',
  'inventory.adjust',
  'inventory.transfer',
  // Orders / POS
  'orders.view',
  'orders.create',
  'orders.cancel',
  'orders.refund',
  // Customers
  'customers.view',
  'customers.create',
  'customers.update',
  'customers.delete',
  // Suppliers
  'suppliers.view',
  'suppliers.create',
  'suppliers.update',
  'suppliers.delete',
  // Reports
  'reports.view',
  'reports.export',
  // Users
  'users.view',
  'users.create',
  'users.update',
  'users.delete',
  // Settings
  'settings.view',
  'settings.update',
  // Billing
  'billing.view',
  'billing.manage',
  // Branches
  'branches.view',
  'branches.create',
  'branches.update',
  'branches.delete',
] as const;

export type PermissionCode = (typeof PERMISSION_CODES)[number];

export const ROLES = [
  'owner',
  'admin',
  'manager',
  'cashier',
  'inventory_manager',
  'accountant',
  'waiter',
] as const;

export type RoleCode = (typeof ROLES)[number];

export interface RoleMeta {
  code: RoleCode;
  label: string;
  /** Short description shown in the role switcher / user menu. */
  description: string;
}

export const ROLE_META: Record<RoleCode, RoleMeta> = {
  owner: { code: 'owner', label: 'Owner', description: 'Full access to everything.' },
  admin: { code: 'admin', label: 'Admin', description: 'Operational and administrative access.' },
  manager: { code: 'manager', label: 'Manager', description: 'Sales, inventory, purchasing, staff, reports.' },
  cashier: { code: 'cashier', label: 'Cashier', description: 'Sales, orders, customers, cashbox.' },
  inventory_manager: {
    code: 'inventory_manager',
    label: 'Inventory Manager',
    description: 'Inventory, warehouses, purchasing, transfers.',
  },
  accountant: { code: 'accountant', label: 'Accountant', description: 'Finance, cashboxes, payments, accounting.' },
  waiter: { code: 'waiter', label: 'Waiter', description: 'Orders, customers, tables.' },
};

/* Module-level shorthand so the role matrix below stays readable. */
const PRODUCTS_VIEW: readonly PermissionCode[] = ['products.view'];

export const ROLE_PERMISSIONS: Record<RoleCode, readonly PermissionCode[]> = {
  owner: PERMISSION_CODES,

  // Everything except the most destructive tenant-level actions.
  admin: PERMISSION_CODES.filter(
    (code) => code !== 'billing.manage' && code !== 'branches.delete' && code !== 'users.delete',
  ),

  manager: [
    'dashboard.view',
    'products.view',
    'products.create',
    'products.update',
    'inventory.view',
    'inventory.adjust',
    'inventory.transfer',
    'orders.view',
    'orders.create',
    'orders.cancel',
    'customers.view',
    'customers.create',
    'customers.update',
    'suppliers.view',
    'suppliers.create',
    'suppliers.update',
    'reports.view',
    'users.view',
    'branches.view',
    'settings.view',
  ],

  cashier: [
    'dashboard.view',
    'orders.view',
    'orders.create',
    'orders.refund',
    'customers.view',
    'customers.create',
    ...PRODUCTS_VIEW,
  ],

  inventory_manager: [
    'dashboard.view',
    'products.view',
    'products.create',
    'products.update',
    'inventory.view',
    'inventory.adjust',
    'inventory.transfer',
    'suppliers.view',
    'suppliers.create',
    'suppliers.update',
    'reports.view',
    'branches.view',
  ],

  accountant: [
    'dashboard.view',
    'orders.view',
    'customers.view',
    'suppliers.view',
    'reports.view',
    'reports.export',
    'billing.view',
    'settings.view',
    'branches.view',
  ],

  waiter: [
    'dashboard.view',
    'orders.view',
    'orders.create',
    'customers.view',
    'customers.create',
    ...PRODUCTS_VIEW,
  ],
};

export function permissionsForRole(role: RoleCode): readonly PermissionCode[] {
  return ROLE_PERMISSIONS[role] ?? [];
}

export function roleHasPermission(role: RoleCode, code: PermissionCode): boolean {
  return permissionsForRole(role).includes(code);
}

export function isRoleCode(value: string): value is RoleCode {
  return (ROLES as readonly string[]).includes(value);
}

export function isPermissionCode(value: string): value is PermissionCode {
  return (PERMISSION_CODES as readonly string[]).includes(value);
}

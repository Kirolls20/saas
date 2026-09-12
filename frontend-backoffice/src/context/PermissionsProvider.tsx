import { createContext, useContext, useMemo } from 'react';
import type { PermissionCode, RoleCode } from '../types/permissions';
import { ROLE_META, permissionsForRole } from '../types/permissions';
import { useWorkspace } from './WorkspaceProvider';

/**
 * UX-only authorization.
 *
 * Hiding a link is not protection — the Django backend enforces the same
 * codes. This exists so a cashier is not shown accounting pages that would
 * fail on load.
 */

interface PermissionsContextValue {
  role: RoleCode;
  roleLabel: string;
  permissions: readonly PermissionCode[];
  can: (code: PermissionCode) => boolean;
  canAny: (codes: readonly PermissionCode[]) => boolean;
}

const PermissionsContext = createContext<PermissionsContextValue | null>(null);

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useWorkspace();
  const role = profile.user.role;

  const value = useMemo<PermissionsContextValue>(() => {
    const permissions = permissionsForRole(role);
    const granted = new Set<PermissionCode>(permissions);
    return {
      role,
      roleLabel: ROLE_META[role]?.label ?? role,
      permissions,
      can: (code) => granted.has(code),
      canAny: (codes) => codes.some((code) => granted.has(code)),
    };
  }, [role]);

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
}

export function usePermissions(): PermissionsContextValue {
  const context = useContext(PermissionsContext);
  if (!context) throw new Error('usePermissions must be used within a PermissionsProvider');
  return context;
}

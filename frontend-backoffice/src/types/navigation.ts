import type { LucideIcon } from 'lucide-react';
import type { PermissionCode } from './permissions';

export type NavBadgeKey = 'lowStock' | 'pendingApprovals' | 'posOffline';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  icon: LucideIcon;
  /** Item is hidden when the current role lacks this permission. */
  permission?: PermissionCode;
  badgeKey?: NavBadgeKey;
  /** Used by the module placeholder page while a module is not built yet. */
  description?: string;
}

export interface NavSection {
  id: string;
  label: string;
  items: NavItem[];
}

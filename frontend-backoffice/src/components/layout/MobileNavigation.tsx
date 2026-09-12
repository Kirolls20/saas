import { NavLink } from 'react-router-dom';
import { Boxes, ChartColumn, LayoutDashboard, Menu, ShoppingCart } from 'lucide-react';
import { usePermissions } from '../../context/PermissionsProvider';
import type { PermissionCode } from '../../types/permissions';
import { cn } from '../../utils/cn';

interface MobileNavItem {
  label: string;
  path: string;
  icon: typeof LayoutDashboard;
  permission?: PermissionCode;
}

const ITEMS: MobileNavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, permission: 'dashboard.view' },
  { label: 'Sales', path: '/sales', icon: ShoppingCart, permission: 'orders.view' },
  { label: 'Inventory', path: '/inventory', icon: Boxes, permission: 'inventory.view' },
  { label: 'Reports', path: '/reports/sales', icon: ChartColumn, permission: 'reports.view' },
];

/** Bottom bar on phones — not a shrunken desktop sidebar. */
export function MobileNavigation({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { can } = usePermissions();
  const items = ITEMS.filter((item) => !item.permission || can(item.permission));

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t border-line bg-surface/95 backdrop-blur lg:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.path}
            to={item.path}
            end
            className={({ isActive }) =>
              cn(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors duration-150',
                isActive ? 'text-accent' : 'text-ink-muted',
              )
            }
          >
            <Icon className="size-4.5" aria-hidden />
            {item.label}
          </NavLink>
        );
      })}
      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-ink-muted transition-colors duration-150 hover:text-ink"
      >
        <Menu className="size-4.5" aria-hidden />
        More
      </button>
    </nav>
  );
}

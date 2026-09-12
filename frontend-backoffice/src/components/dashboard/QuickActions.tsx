import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { usePermissions } from '../../context/PermissionsProvider';
import type { PermissionCode } from '../../types/permissions';
import { buttonClass } from '../ui/Button';

interface QuickAction {
  label: string;
  path: string;
  permission: PermissionCode;
}

/**
 * Quick actions follow the permission matrix exactly: a cashier does not
 * see stock adjustments or accounting shortcuts.
 */
const ACTIONS: QuickAction[] = [
  { label: 'New Sale', path: '/sales', permission: 'orders.create' },
  { label: 'Add Product', path: '/catalog/products', permission: 'products.create' },
  { label: 'Create Purchase Order', path: '/purchasing/orders', permission: 'inventory.view' },
  { label: 'Stock Adjustment', path: '/inventory/adjustments', permission: 'inventory.adjust' },
  { label: 'Create Transfer', path: '/inventory/transfers', permission: 'inventory.transfer' },
  { label: 'Add Customer', path: '/customers', permission: 'customers.create' },
  { label: 'Add Employee', path: '/workforce/employees', permission: 'users.create' },
  { label: 'Create Recipe', path: '/catalog/recipes', permission: 'products.create' },
];

export function QuickActions() {
  const { can } = usePermissions();
  const navigate = useNavigate();
  const actions = ACTIONS.filter((action) => can(action.permission));

  if (actions.length === 0) {
    return <p className="py-4 text-center text-xs text-ink-muted">No actions available for your role.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {actions.map((action) => (
        <button
          key={action.label}
          type="button"
          onClick={() => navigate(action.path)}
          className={buttonClass(
            'secondary',
            'md',
            'justify-start gap-2 border-dashed px-3 text-xs font-medium',
          )}
        >
          <Plus className="size-3.5 shrink-0 text-accent" aria-hidden />
          <span className="truncate">{action.label}</span>
        </button>
      ))}
    </div>
  );
}

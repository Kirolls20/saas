import { useMemo } from 'react';
import { usePermissions } from '../context/PermissionsProvider';
import { useWorkspace } from '../context/WorkspaceProvider';
import type { DashboardPayload } from '../types/dashboard';
import {
  FOOD_COST_BUSINESS_TYPES,
  PERISHABLE_BUSINESS_TYPES,
  type BusinessTypeCode,
} from '../types/workspace';

/**
 * Which dashboard widgets belong on screen.
 *
 * Two independent reasons to hide a widget: the role cannot use it, or the
 * business type makes it meaningless (a supermarket has no food cost).
 */
export interface WidgetVisibility {
  salesOverview: boolean;
  channels: boolean;
  branchPerformance: boolean;
  topProducts: boolean;
  inventoryHealth: boolean;
  expiringSoon: boolean;
  alerts: boolean;
  transactions: boolean;
  cashbox: boolean;
  foodCost: boolean;
}

export function useWidgetVisibility(data: DashboardPayload | null): WidgetVisibility {
  const { can } = usePermissions();
  const { activeTenant, activeBranchId } = useWorkspace();
  const businessType: BusinessTypeCode = data?.meta.businessType ?? activeTenant.businessType;

  return useMemo(() => {
    const canSeeOrders = can('orders.view');
    const canSeeInventory = can('inventory.view');
    const canSeeProducts = can('products.view');

    return {
      salesOverview: can('dashboard.view'),
      channels: canSeeOrders,
      // Comparing branches only makes sense when every branch is in scope.
      branchPerformance: canSeeOrders && activeBranchId === null && (data?.branches.length ?? 0) > 1,
      topProducts: canSeeProducts,
      inventoryHealth: canSeeInventory,
      expiringSoon: PERISHABLE_BUSINESS_TYPES.includes(businessType),
      alerts: can('dashboard.view'),
      transactions: canSeeOrders,
      cashbox: canSeeOrders,
      foodCost: canSeeProducts && FOOD_COST_BUSINESS_TYPES.includes(businessType),
    };
  }, [can, data?.branches.length, data?.meta.businessType, activeBranchId, businessType]);
}

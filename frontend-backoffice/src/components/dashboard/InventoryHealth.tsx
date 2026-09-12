import { Link } from 'react-router-dom';
import type { InventoryHealth as InventoryHealthData } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatCurrency, formatNumber } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { Skeleton } from '../ui/Skeleton';

type Severity = 'danger' | 'warning' | 'neutral';

const TILE_STYLES: Record<Severity, string> = {
  danger: 'border-danger/25 bg-danger-subtle/60',
  warning: 'border-warning/25 bg-warning-subtle/60',
  neutral: 'border-line bg-sunken/60',
};

const TILE_VALUE: Record<Severity, string> = {
  danger: 'text-danger',
  warning: 'text-warning',
  neutral: 'text-ink',
};

export function InventoryHealth({
  inventory,
  showExpiringSoon,
}: {
  inventory: InventoryHealthData;
  showExpiringSoon: boolean;
}) {
  const tiles: { key: string; label: string; value: number; severity: Severity }[] = [
    { key: 'low', label: 'Low stock', value: inventory.lowStock, severity: 'warning' },
    { key: 'out', label: 'Out of stock', value: inventory.outOfStock, severity: 'danger' },
    { key: 'over', label: 'Overstock', value: inventory.overstock, severity: 'neutral' },
  ];

  if (showExpiringSoon) {
    tiles.push({ key: 'expiring', label: 'Expiring soon', value: inventory.expiringSoon, severity: 'warning' });
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-ink-muted">Total stock value</p>
          <p className="tnum mt-0.5 text-lg font-semibold text-ink">{formatCurrency(inventory.totalStockValue)}</p>
        </div>
        <p className="tnum text-xs text-ink-muted">{formatNumber(inventory.skuCount)} SKUs tracked</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {tiles.map((tile) => (
          <div key={tile.key} className={cn('rounded-md border p-2.5', TILE_STYLES[tile.severity])}>
            <p className="text-[11px] text-ink-secondary">{tile.label}</p>
            <p className={cn('tnum mt-0.5 text-base font-semibold', TILE_VALUE[tile.severity])}>
              {formatNumber(tile.value)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink-muted">Reorder now</p>
        <ul className="space-y-2.5">
          {inventory.criticalItems.slice(0, 4).map((item) => {
            const ratio = item.reorderLevel > 0 ? item.onHand / item.reorderLevel : 0;
            return (
              <li key={item.id}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate text-xs text-ink">{item.name}</span>
                  <span className="tnum shrink-0 text-[11px] text-ink-muted">
                    {formatNumber(item.onHand)} / {formatNumber(item.reorderLevel)} {item.unit}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <ProgressBar
                    ratio={ratio}
                    tone={item.severity === 'critical' ? 'danger' : 'warning'}
                    label={`${item.name} stock level`}
                  />
                  {item.severity === 'critical' ? <Badge tone="danger">Critical</Badge> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-3 border-t border-line pt-3">
        <Link
          to="/inventory/stock"
          className="text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Review inventory
        </Link>
      </div>
    </div>
  );
}

export function InventoryHealthSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-32" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-9/12" />
    </div>
  );
}

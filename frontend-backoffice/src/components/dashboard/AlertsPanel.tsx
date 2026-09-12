import { Link } from 'react-router-dom';
import {
  CircleAlert,
  CircleCheck,
  CreditCard,
  Info,
  MonitorSmartphone,
  PackageX,
  Percent,
  RefreshCw,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { usePermissions } from '../../context/PermissionsProvider';
import { findNavItem } from '../../routes/navigation';
import type { AlertItem, AlertKind, AlertSeverity } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { Skeleton } from '../ui/Skeleton';

const KIND_ICON: Record<AlertKind, LucideIcon> = {
  low_stock: PackageX,
  purchase_order: RefreshCw,
  stock_discrepancy: CircleAlert,
  pos_device: MonitorSmartphone,
  subscription: Info,
  recipe_cost: Percent,
  failed_payment: CreditCard,
};

const SEVERITY_STYLE: Record<AlertSeverity, { ring: string; icon: string }> = {
  critical: { ring: 'border-danger/30', icon: 'bg-danger-subtle text-danger' },
  warning: { ring: 'border-warning/30', icon: 'bg-warning-subtle text-warning' },
  info: { ring: 'border-line', icon: 'bg-accent-subtle text-accent' },
};

export function AlertsPanel({ alerts }: { alerts: AlertItem[] }) {
  const { can } = usePermissions();

  // An alert is only useful if the role can act on it.
  const visible = alerts.filter((alert) => {
    const permission = findNavItem(alert.actionPath)?.permission;
    return !permission || can(permission);
  });

  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1.5 py-6 text-center">
        <span className="flex size-9 items-center justify-center rounded-md bg-success-subtle text-success">
          <CircleCheck className="size-4.5" aria-hidden />
        </span>
        <p className="text-sm font-medium text-ink">Nothing needs your attention</p>
        <p className="text-xs text-ink-muted">Stock, payments, and devices are all within thresholds.</p>
      </div>
    );
  }

  return (
    <ul className="space-y-2.5">
      {visible.map((alert) => {
        const Icon = KIND_ICON[alert.kind];
        const style = SEVERITY_STYLE[alert.severity];
        return (
          <li
            key={alert.id}
            className={cn(
              'flex gap-3 rounded-lg border bg-surface p-3 transition-colors duration-150 hover:bg-sunken/60',
              style.ring,
            )}
          >
            <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-md', style.icon)}>
              <Icon className="size-3.5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="truncate text-sm font-medium text-ink">{alert.title}</p>
                <span className="shrink-0 text-[10px] text-ink-muted">{alert.timestampLabel}</span>
              </div>
              <p className="mt-0.5 text-xs leading-5 text-ink-secondary">{alert.message}</p>
              <Link
                to={alert.actionPath}
                className="mt-1.5 inline-block text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {alert.actionLabel}
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function AlertsPanelSkeleton() {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex gap-3 rounded-lg border border-line p-3">
          <Skeleton className="size-7 shrink-0 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-11/12" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

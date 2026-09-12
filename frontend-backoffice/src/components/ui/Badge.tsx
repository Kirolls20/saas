import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Delta, TransactionStatus } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatDeltaPct } from '../../utils/format';

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'accent';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-sunken text-ink-secondary',
  success: 'bg-success-subtle text-success',
  warning: 'bg-warning-subtle text-warning',
  danger: 'bg-danger-subtle text-danger',
  accent: 'bg-accent-subtle text-accent',
};

export function Badge({
  tone = 'neutral',
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-xs px-1.5 py-0.5 text-[11px] font-medium leading-4',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS_META: Record<TransactionStatus, { label: string; tone: BadgeTone }> = {
  completed: { label: 'Completed', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  refunded: { label: 'Refunded', tone: 'accent' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

export function StatusBadge({ status }: { status: TransactionStatus }) {
  const meta = STATUS_META[status];
  return (
    <Badge tone={meta.tone}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {meta.label}
    </Badge>
  );
}

/**
 * Period-over-period change. `lowerIsBetter` flips the good/bad colouring
 * for metrics where a rise is bad news (low stock, food cost, variance).
 */
export function DeltaBadge({
  delta,
  lowerIsBetter = false,
  showArrow = true,
}: {
  delta: Delta;
  lowerIsBetter?: boolean;
  showArrow?: boolean;
}) {
  const flat = delta.direction === 'flat';
  const improved = lowerIsBetter ? delta.direction === 'down' : delta.direction === 'up';
  const tone: BadgeTone = flat ? 'neutral' : improved ? 'success' : 'danger';

  return (
    <Badge tone={tone} className="tnum">
      {showArrow && !flat ? (
        delta.direction === 'up' ? (
          <ArrowUpRight className="size-3" aria-hidden />
        ) : (
          <ArrowDownRight className="size-3" aria-hidden />
        )
      ) : null}
      {flat && showArrow ? <Minus className="size-3" aria-hidden /> : null}
      {formatDeltaPct(delta.changePct)}
    </Badge>
  );
}

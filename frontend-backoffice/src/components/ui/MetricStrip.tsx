import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import type { Delta, MetricFormat } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatDeltaPct, formatMetric } from '../../utils/format';
import { Skeleton } from './Skeleton';

export interface MetricStripItem {
  label: string;
  value: number | string;
  format?: MetricFormat;
  delta?: Pick<Delta, 'direction' | 'changePct'>;
  lowerIsBetter?: boolean;
  hint?: string;
  href?: string;
}

/**
 * KPI strip — the horizontal metric layout.
 *
 * This is deliberately bordered, flat, and aligned by a shared baseline.
 * It reads as a row in an operating report, not as "cards".
 */
export function MetricStrip({
  items,
  className,
}: {
  items: MetricStripItem[];
  className?: string;
}) {
  return (
    <div
      role="list"
      aria-label="Key metrics"
      className={cn(
        'grid divide-x divide-line rounded-[6px] border border-line bg-surface',
        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
        className,
      )}
    >
      {items.map((item, idx) => (
        <MetricStripCell key={item.label + idx} item={item} />
      ))}
    </div>
  );
}

function MetricStripCell({ item }: { item: MetricStripItem }) {
  const Tag: any = item.href ? 'a' : 'div';
  return (
    <Tag
      role="listitem"
      {...(item.href ? { href: item.href, to: item.href } : {})}
      className={cn(
        'block px-4 py-3.5 transition-colors duration-100',
        item.href && 'hover:bg-sunken/50 cursor-pointer',
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[11px] font-medium uppercase tracking-wide text-ink-muted">
          {item.label}
        </span>
        {item.delta ? <DeltaInline delta={item.delta} lowerIsBetter={item.lowerIsBetter} /> : null}
      </div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="tnum text-[20px] font-semibold tracking-[-0.02em] text-ink">
          {typeof item.value === 'number' ? formatMetric(item.value, item.format ?? 'number') : item.value}
        </span>
        {item.hint ? (
          <span className="tnum text-[11px] text-ink-muted">{item.hint}</span>
        ) : null}
      </div>
    </Tag>
  );
}

function DeltaInline({ delta, lowerIsBetter = false }: { delta: Pick<Delta, 'direction' | 'changePct'>; lowerIsBetter?: boolean }) {
  const flat = delta.direction === 'flat';
  const improved = lowerIsBetter ? delta.direction === 'down' : delta.direction === 'up';
  const tone = flat ? 'text-ink-muted' : improved ? 'text-success' : 'text-danger';
  return (
    <span className={cn('tnum inline-flex items-center gap-0.5 text-[11px] font-medium', tone)}>
      {!flat && delta.direction === 'up' ? <ArrowUpRight className="size-3" aria-hidden /> : null}
      {!flat && delta.direction === 'down' ? <ArrowDownRight className="size-3" aria-hidden /> : null}
      {flat ? <Minus className="size-3" aria-hidden /> : null}
      {formatDeltaPct(delta.changePct)}
    </span>
  );
}

export function MetricStripSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className={cn(
        'grid divide-x divide-line rounded-[6px] border border-line bg-surface',
        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6',
      )}
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="px-4 py-3.5">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="mt-2.5 h-5 w-28" />
        </div>
      ))}
    </div>
  );
}

export function DeltaBadgeInline({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'success' | 'danger' | 'warning' | 'neutral' }) {
  const toneClass =
    tone === 'success'
      ? 'bg-success-subtle text-success'
      : tone === 'danger'
      ? 'bg-danger-subtle text-danger'
      : tone === 'warning'
      ? 'bg-warning-subtle text-warning'
      : 'bg-sunken text-ink-secondary';
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-[3px] px-1.5 py-0.5 text-[11px] font-medium', toneClass)}>
      {children}
    </span>
  );
}

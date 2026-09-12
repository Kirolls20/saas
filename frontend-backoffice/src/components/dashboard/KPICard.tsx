import { Link } from 'react-router-dom';
import { TriangleAlert } from 'lucide-react';
import type { Kpi } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatMetric } from '../../utils/format';
import { DeltaBadge } from '../ui/Badge';
import { Skeleton } from '../ui/Skeleton';
import { Sparkline } from '../ui/Sparkline';

/**
 * KPI card.
 *
 * The alert variant is deliberately different in kind, not just in colour:
 * it carries a warning icon, links to the module that resolves it, and
 * inverts the delta colouring (fewer low-stock items is good news).
 */
export function KPICard({ kpi }: { kpi: Kpi }) {
  const isAlert = kpi.kind === 'alert';

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-ink-muted">{kpi.label}</p>
        {isAlert ? <TriangleAlert className="size-3.5 shrink-0 text-danger" aria-hidden /> : null}
      </div>

      <p className="tnum mt-2 text-xl font-semibold tracking-[-0.02em] text-ink sm:text-[22px]">
        {formatMetric(kpi.value, kpi.format)}
      </p>

      <div className="mt-2 flex items-end justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <DeltaBadge delta={kpi.delta} lowerIsBetter={isAlert} />
          <span className="hidden truncate text-[11px] text-ink-muted sm:inline">{kpi.caption}</span>
        </div>
        <Sparkline
          values={kpi.trend}
          tone={isAlert ? 'danger' : 'accent'}
          className="hidden shrink-0 sm:block"
          ariaLabel={`${kpi.label} trend`}
        />
      </div>
    </>
  );

  const base = cn(
    'rounded-[6px] border bg-surface p-3.5 text-left transition-colors duration-120',
    isAlert ? 'border-danger/30 hover:border-danger/50' : 'border-line hover:border-line-strong',
  );

  if (kpi.href) {
    return (
      <Link
        to={kpi.href}
        className={cn(base, 'block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent')}
      >
        <span className="sr-only">{kpi.label}</span>
        {content}
      </Link>
    );
  }

  return <div className={base}>{content}</div>;
}

export function KPIGrid({ kpis }: { kpis: Kpi[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      {kpis.map((kpi) => (
        <KPICard key={kpi.id} kpi={kpi} />
      ))}
    </div>
  );
}

export function KPIGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-lg border border-line bg-surface p-3.5 shadow-card">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-6 w-24" />
          <div className="mt-3 flex items-center justify-between gap-2">
            <Skeleton className="h-4 w-14" />
            <Skeleton className="hidden h-6 w-20 sm:block" />
          </div>
        </div>
      ))}
    </div>
  );
}
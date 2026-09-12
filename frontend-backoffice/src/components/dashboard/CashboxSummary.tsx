import { Link } from 'react-router-dom';
import type { CashboxSummary as CashboxSummaryData } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatCurrency } from '../../utils/format';
import { Skeleton } from '../ui/Skeleton';

export function CashboxSummaryCard({ cashbox }: { cashbox: CashboxSummaryData }) {
  const rows = [
    { label: 'Opening balance', value: cashbox.openingBalance, tone: 'default' as const },
    { label: 'Cash sales', value: cashbox.cashSales, tone: 'positive' as const },
    { label: 'Expenses', value: -cashbox.expenses, tone: 'negative' as const },
    { label: 'Cash withdrawals', value: -cashbox.withdrawals, tone: 'negative' as const },
  ];

  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-ink-muted">{cashbox.sessionLabel}</p>

      <dl className="mt-3 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline justify-between gap-3 text-sm">
            <dt className="text-ink-secondary">{row.label}</dt>
            <dd
              className={cn(
                'tnum font-medium',
                row.tone === 'negative' ? 'text-ink-muted' : 'text-ink',
              )}
            >
              {formatCurrency(Math.abs(row.value))}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-line pt-3">
        <span className="text-sm font-medium text-ink">Expected closing balance</span>
        <span className="tnum text-base font-semibold text-ink">{formatCurrency(cashbox.expectedClosing)}</span>
      </div>

      <div className="mt-3">
        <Link
          to="/finance/cashboxes"
          className="text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View cashbox
        </Link>
      </div>
    </div>
  );
}

export function CashboxSummarySkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-3 w-32" />
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex items-center justify-between">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
      <Skeleton className="mt-2 h-5 w-full" />
    </div>
  );
}

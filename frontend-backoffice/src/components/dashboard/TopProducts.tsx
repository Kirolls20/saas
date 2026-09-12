import { Link } from 'react-router-dom';
import type { TopProduct } from '../../types/dashboard';
import { formatCurrencyCompact, formatNumber } from '../../utils/format';
import { Avatar } from '../ui/Avatar';
import { Skeleton } from '../ui/Skeleton';
import { TrendPct } from '../ui/TrendPct';

export function TopProducts({ products }: { products: TopProduct[] }) {
  return (
    <div>
      <ul className="divide-y divide-line">
        {products.slice(0, 6).map((product, index) => (
          <li key={product.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <span className="tnum w-4 shrink-0 text-xs text-ink-muted">{index + 1}</span>
            <Avatar name={product.name} size="sm" tone="neutral" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink">{product.name}</span>
              <span className="block truncate text-[11px] text-ink-muted">{product.category}</span>
            </span>
            <span className="shrink-0 text-right">
              <span className="tnum block text-sm text-ink">{formatCurrencyCompact(product.revenue)}</span>
              <span className="tnum block text-[11px] text-ink-muted">{formatNumber(product.unitsSold)} sold</span>
            </span>
            <TrendPct value={product.trendPct} className="w-16 justify-end" />
          </li>
        ))}
      </ul>

      <div className="mt-3 border-t border-line pt-3">
        <Link
          to="/catalog/products"
          className="text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View all products
        </Link>
      </div>
    </div>
  );
}

export function TopProductsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-7 shrink-0 rounded-md" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-2.5 w-20" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  );
}

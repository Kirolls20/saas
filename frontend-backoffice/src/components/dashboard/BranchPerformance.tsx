import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceProvider';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import type { BranchPerformanceRow } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { formatCurrency, formatCurrencyCompact, formatNumber, formatPercent } from '../../utils/format';
import { Skeleton } from '../ui/Skeleton';
import { Table, TBody, Td, Th, THead, Tr } from '../ui/Table';
import { TrendPct } from '../ui/TrendPct';

type SortKey = 'name' | 'sales' | 'orders' | 'profit' | 'margin';

const COLUMNS: { key: SortKey; label: string; align: 'left' | 'right' }[] = [
  { key: 'name', label: 'Branch', align: 'left' },
  { key: 'sales', label: 'Sales', align: 'right' },
  { key: 'orders', label: 'Orders', align: 'right' },
  { key: 'profit', label: 'Profit', align: 'right' },
  { key: 'margin', label: 'Margin', align: 'right' },
];

export function BranchPerformance({ rows }: { rows: BranchPerformanceRow[] }) {
  const { setBranch } = useWorkspace();
  const [sortKey, setSortKey] = useState<SortKey>('sales');
  const [descending, setDescending] = useState(true);
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 200);

  const visible = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    const filtered = needle
      ? rows.filter((row) => `${row.name} ${row.code}`.toLowerCase().includes(needle))
      : rows;

    return [...filtered].sort((a, b) => {
      const direction = descending ? -1 : 1;
      if (sortKey === 'name') return a.name.localeCompare(b.name) * direction;
      return (a[sortKey] - b[sortKey]) * direction;
    });
  }, [rows, debouncedQuery, sortKey, descending]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) {
      setDescending((value) => !value);
      return;
    }
    setSortKey(key);
    setDescending(key !== 'name');
  };

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <div className="relative w-full max-w-56">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" aria-hidden />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search branches"
            aria-label="Search branches"
            className="h-8 w-full rounded-md border border-line bg-surface pl-8 pr-2.5 text-xs text-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="py-6 text-center text-xs text-ink-muted">No branches match “{debouncedQuery}”.</p>
      ) : (
        <Table minWidth="620px" ariaLabel="Branch performance">
          <THead>
            <tr>
              {COLUMNS.map((column) => (
                <Th
                  key={column.key}
                  align={column.align}
                  sortable
                  sorted={sortKey === column.key}
                  sortDirection={descending ? 'desc' : 'asc'}
                  onSort={() => toggleSort(column.key)}
                >
                  {column.label}
                </Th>
              ))}
              <Th align="right">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </THead>
          <TBody>
            {visible.map((row) => (
              <Tr key={row.branchId}>
                <Td>
                  <span className="block text-sm font-medium text-ink">{row.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5">
                    <span className="text-[11px] uppercase tracking-wide text-ink-muted">{row.code}</span>
                    <TrendPct value={row.deltaPct} />
                  </span>
                </Td>
                <Td align="right" className="tnum text-ink" title={formatCurrency(row.sales)}>
                  {formatCurrencyCompact(row.sales)}
                </Td>
                <Td align="right" className="tnum">
                  {formatNumber(row.orders)}
                </Td>
                <Td align="right" className="tnum" title={formatCurrency(row.profit)}>
                  {formatCurrencyCompact(row.profit)}
                </Td>
                <Td align="right" className="tnum">
                  {formatPercent(row.margin)}
                </Td>
                <Td align="right">
                  <button
                    type="button"
                    onClick={() => setBranch(row.branchId)}
                    className="rounded-xs text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    View branch
                  </button>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}

export function BranchPerformanceSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-8 w-56" />
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className={cn('h-10 w-full', index > 0 && 'opacity-70')} />
      ))}
    </div>
  );
}

import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Download, Filter, Search, Settings2 } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button, buttonClass } from './Button';
import { Input } from './Field';
import { Select } from './Select';
import type { SelectOption } from './Select';
import { Skeleton } from './Skeleton';

export interface ToolbarFilter {
  key: string;
  label: string;
  options: SelectOption[];
  value?: string;
  onValueChange?: (v: string) => void;
}

export interface DataTableToolbarProps {
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  filters?: ToolbarFilter[];
  bulkActions?: ReactNode;
  selectedCount?: number;
  totalCount?: number;
  rightActions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/**
 * ERP table toolbar — search on the left, filter chips in the middle,
 * bulk/global actions on the right. Renders as a flat bordered strip,
 * never as a floating card.
 */
export function DataTableToolbar({
  searchPlaceholder = 'Search...',
  searchValue,
  onSearchChange,
  filters,
  bulkActions,
  selectedCount = 0,
  totalCount,
  rightActions,
  children,
  className,
}: DataTableToolbarProps) {
  const hasBulk = selectedCount > 0;
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border border-line border-b-0 rounded-t-[6px] bg-surface px-3 py-3',
        className,
      )}
    >
      <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
          <div className="w-full min-w-0 sm:w-64">
            <Input
              type="search"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              leftIcon={<Search className="size-3.5" aria-hidden />}
              aria-label={searchPlaceholder}
            />
          </div>
          {filters?.length ? (
            <div className="flex flex-wrap items-center gap-2">
              {filters.map((f) => (
                <Select
                  key={f.key}
                  size="sm"
                  aria-label={f.label}
                  value={f.value}
                  onValueChange={f.onValueChange}
                  options={f.options}
                  className="w-36"
                />
              ))}
              <button
                type="button"
                aria-label="More filters"
                className={buttonClass('ghost', 'icon-sm')}
              >
                <Filter className="size-3.5" aria-hidden />
              </button>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 lg:justify-end">
          {hasBulk ? (
            <div className="flex items-center gap-2 rounded-[4px] bg-accent-subtle px-2.5 py-1 text-[12px] font-medium text-accent">
              <span>{selectedCount} selected</span>
              {bulkActions}
            </div>
          ) : typeof totalCount === 'number' ? (
            <span className="text-[12px] text-ink-muted">
              <span className="tnum font-medium text-ink-secondary">{totalCount}</span> results
            </span>
          ) : null}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Export"
              className={buttonClass('ghost', 'icon-sm')}
            >
              <Download className="size-3.5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Columns"
              className={buttonClass('ghost', 'icon-sm')}
            >
              <Settings2 className="size-3.5" aria-hidden />
            </button>
            {rightActions}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

export interface DataTablePaginationProps {
  page: number;
  pageSize: number;
  totalCount: number;
  onPageChange: (p: number) => void;
  onPageSizeChange?: (s: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export function DataTablePagination({
  page,
  pageSize,
  totalCount,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [20, 50, 100],
  className,
}: DataTablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalCount);
  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-b-[6px] border border-t-0 border-line bg-surface px-3 py-2.5',
        'sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div className="flex items-center gap-2 text-[12px] text-ink-muted">
        <span>
          Showing <span className="tnum font-medium text-ink-secondary">{start}</span>
          <span>–</span>
          <span className="tnum font-medium text-ink-secondary">{end}</span>
          <span> of </span>
          <span className="tnum font-medium text-ink-secondary">{totalCount}</span>
        </span>
        {onPageSizeChange ? (
          <Select
            size="sm"
            value={String(pageSize)}
            onValueChange={(v) => onPageSizeChange(Number(v))}
            aria-label="Rows per page"
            options={pageSizeOptions.map((n) => ({
              value: String(n),
              label: `${n} per page`,
            }))}
            className="w-32"
          />
        ) : null}
      </div>

      <div className="flex items-center gap-0.5">
        <Button
          size="icon-sm"
          variant="ghost"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-3.5" aria-hidden />
        </Button>
        {renderPagination(page, totalPages, onPageChange)}
        <Button
          size="icon-sm"
          variant="ghost"
          disabled={page >= totalPages}
          className={page >= totalPages ? '' : ''}
        >
          <ChevronRight className="size-3.5" aria-hidden />
        </Button>
      </div>
    </div>
  );
}

function renderPagination(page: number, totalPages: number, onPageChange: (p: number) => void) {
  const pages: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 4) pages.push('ellipsis');
    const s = Math.max(2, page - 2);
    const e = Math.min(totalPages - 1, page + 2);
    for (let i = s; i <= e; i++) pages.push(i);
    if (page < totalPages - 3) pages.push('ellipsis');
    pages.push(totalPages);
  }
  return pages.map((p, i) =>
    p === 'ellipsis' ? (
      <span key={'e' + i} className="inline-flex w-7 items-center justify-center text-ink-muted">
        …
      </span>
    ) : (
      <button
        key={p}
        type="button"
        onClick={() => onPageChange(p)}
        aria-current={page === p ? 'page' : undefined}
        className={cn(
          'inline-flex h-7 min-w-[28px] items-center justify-center rounded-[4px] px-2 tnum text-[12px] font-medium',
          'transition-colors duration-100',
          page === p
            ? 'bg-accent text-accent-fg'
            : 'text-ink-secondary hover:bg-sunken hover:text-ink',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        )}
      >
        {p}
      </button>
    ),
  );
}

export function DataTableSkeleton({ rows = 8, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div className="scroll-x -mx-0">
      <table className="w-full text-sm" style={{ minWidth: 720 }}>
        <thead>
          <tr className="border-b border-line bg-sunken">
            {Array.from({ length: cols }, (_, i) => (
              <th
                key={i}
                scope="col"
                className="px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-ink-muted"
              >
                <Skeleton className={cn('h-3', i === 0 ? 'w-32' : i === cols - 1 ? 'w-16' : 'w-24')} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r} className="border-b border-line last:border-0">
              {Array.from({ length: cols }, (_, c) => (
                <td key={c} className="px-3 py-2.5">
                  <Skeleton
                    className={cn(
                      'h-3.5',
                      c === 0 ? 'w-52' : c === cols - 1 ? 'w-20' : 'w-32',
                    )}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

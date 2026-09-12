import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type Align = 'left' | 'right' | 'center';

const ALIGN: Record<Align, string> = {
  left: 'text-left',
  right: 'text-right',
  center: 'text-center',
};

/**
 * Tables scroll horizontally rather than squashing columns — an ERP table
 * that wraps currency values is unreadable.
 */
export function Table({
  children,
  minWidth = '640px',
  className,
  ariaLabel,
}: {
  children: ReactNode;
  minWidth?: string;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div className={cn('scroll-x -mx-4', className)}>
      <table
        aria-label={ariaLabel}
        className="w-full border-collapse text-sm"
        style={{ minWidth }}
      >
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function Th({
  children,
  align = 'left',
  sortable = false,
  sorted = false,
  sortDirection = 'asc',
  onSort,
  className,
  style,
  colSpan,
}: {
  children?: ReactNode;
  align?: Align;
  sortable?: boolean;
  sorted?: boolean;
  sortDirection?: 'asc' | 'desc';
  onSort?: () => void;
  className?: string;
  style?: React.CSSProperties;
  colSpan?: number;
}) {
  const content = (
    <span className={cn('inline-flex items-center gap-1', align === 'right' && 'flex-row-reverse')}>
      {children}
      {sortable ? (
        sorted ? (
          sortDirection === 'desc' ? (
            <ArrowDown className="size-3 text-accent" aria-hidden />
          ) : (
            <ArrowUp className="size-3 text-accent" aria-hidden />
          )
        ) : (
          <ChevronsUpDown className="size-3 text-ink-muted/70" aria-hidden />
        )
      ) : null}
    </span>
  );

  return (
    <th
      scope="col"
      aria-sort={sorted ? (sortDirection === 'desc' ? 'descending' : 'ascending') : undefined}
      colSpan={colSpan}
      style={style}
      className={cn(
        'border-b border-line bg-sunken px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-ink-muted',
        ALIGN[align],
        className,
      )}
    >
      {sortable && onSort ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            'inline-flex items-center rounded-xs transition-colors duration-100 hover:text-ink',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          )}
        >
          {content}
        </button>
      ) : (
        content
      )}
    </th>
  );
}

export function Tr({
  children,
  className,
  interactive = true,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <tr
      className={cn(
        'border-b border-line last:border-0',
        interactive && 'transition-colors duration-100 hover:bg-sunken/70',
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function Td({
  children,
  align = 'left',
  className,
  colSpan,
  title,
}: {
  children: ReactNode;
  align?: Align;
  className?: string;
  colSpan?: number;
  title?: string;
}) {
  return (
    <td colSpan={colSpan} title={title} className={cn('px-3 py-2.5 text-ink-secondary', ALIGN[align], className)}>
      {children}
    </td>
  );
}

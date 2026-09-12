import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';

const SIDES = {
  right: 'left-full top-1/2 ml-2 -translate-y-1/2',
  left: 'right-full top-1/2 mr-2 -translate-y-1/2',
  top: 'bottom-full left-1/2 mb-2 -translate-x-1/2',
  bottom: 'top-full left-1/2 mt-2 -translate-x-1/2',
} as const;

/**
 * Tooltip that works on hover *and* keyboard focus. CSS-only so it never
 * costs a re-render in a dense navigation list.
 */
export function Tooltip({
  label,
  children,
  side = 'right',
  className,
}: {
  label: string;
  children: ReactNode;
  side?: keyof typeof SIDES;
  className?: string;
}) {
  return (
    <span className={cn('group/tt relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-50 whitespace-nowrap rounded-sm bg-ink px-2 py-1 text-[11px] font-medium text-surface opacity-0 shadow-pop',
          'transition-opacity duration-100',
          'group-hover/tt:opacity-100 group-focus-within/tt:opacity-100',
          SIDES[side],
        )}
      >
        {label}
      </span>
    </span>
  );
}

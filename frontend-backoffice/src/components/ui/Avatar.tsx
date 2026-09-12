import { cn } from '../../utils/cn';
import { initialsFor } from '../../types/workspace';

const SIZES = {
  xs: 'size-6 text-[10px]',
  sm: 'size-7 text-[11px]',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
} as const;

export function Avatar({
  name,
  size = 'md',
  className,
  tone = 'accent',
}: {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
  tone?: 'accent' | 'neutral';
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-md font-semibold',
        SIZES[size],
        tone === 'accent' ? 'bg-accent-subtle text-accent' : 'bg-sunken text-ink-secondary',
        className,
      )}
    >
      {initialsFor(name)}
    </span>
  );
}

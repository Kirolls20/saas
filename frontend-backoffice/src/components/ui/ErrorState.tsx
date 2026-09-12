import { RefreshCw, TriangleAlert } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from './Button';

/**
 * Section-level failure. Deliberately small: one widget failing should
 * read as a local problem, not a broken dashboard.
 */
export function ErrorState({
  title = 'Unable to load this section.',
  message,
  onRetry,
  className,
  compact = false,
}: {
  title?: string;
  message?: string | null;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-6' : 'py-10', className)}
    >
      <span className="mb-3 flex size-9 items-center justify-center rounded-md bg-danger-subtle text-danger">
        <TriangleAlert className="size-4.5" aria-hidden />
      </span>
      <p className="text-sm font-medium text-ink">{title}</p>
      {message ? <p className="mt-1 max-w-sm text-xs leading-5 text-ink-muted">{message}</p> : null}
      {onRetry ? (
        <Button size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="size-3.5" aria-hidden />
          Try again
        </Button>
      ) : null}
    </div>
  );
}

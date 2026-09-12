import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '../../utils/cn';

/** Signed percentage with a direction arrow; good/bad colouring per intent. */
export function TrendPct({
  value,
  lowerIsBetter = false,
  className,
}: {
  value: number;
  lowerIsBetter?: boolean;
  className?: string;
}) {
  const flat = Math.abs(value) < 0.1;
  const improved = lowerIsBetter ? value < 0 : value > 0;

  return (
    <span
      className={cn(
        'tnum inline-flex items-center gap-0.5 text-xs',
        flat ? 'text-ink-muted' : improved ? 'text-success' : 'text-danger',
        className,
      )}
    >
      {flat ? (
        <Minus className="size-3" aria-hidden />
      ) : value > 0 ? (
        <ArrowUpRight className="size-3" aria-hidden />
      ) : (
        <ArrowDownRight className="size-3" aria-hidden />
      )}
      {`${Math.abs(value).toFixed(1)}%`}
    </span>
  );
}

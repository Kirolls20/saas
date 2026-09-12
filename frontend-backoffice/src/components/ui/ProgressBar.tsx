import { cn } from '../../utils/cn';

export type ProgressTone = 'accent' | 'success' | 'warning' | 'danger' | 'muted';

const TONES: Record<ProgressTone, string> = {
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  muted: 'bg-line-strong',
};

export function ProgressBar({
  /** 0–1; values outside the range are clamped. */
  ratio,
  tone = 'accent',
  className,
  height = 'h-1.5',
  label,
}: {
  ratio: number;
  tone?: ProgressTone;
  className?: string;
  height?: string;
  label?: string;
}) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));

  return (
    <div
      className={cn('w-full overflow-hidden rounded-full bg-sunken', height, className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      aria-label={label}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300', TONES[tone])}
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  );
}

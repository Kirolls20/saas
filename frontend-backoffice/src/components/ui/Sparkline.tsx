import { cn } from '../../utils/cn';

const TONES = {
  accent: 'text-accent',
  success: 'text-success',
  danger: 'text-danger',
  muted: 'text-ink-muted',
} as const;

/**
 * Tiny trend shape for KPI cards.
 *
 * Hand-rolled SVG rather than a chart component: six of these render on
 * every dashboard load, and `currentColor` means it follows the theme
 * tokens without a JS palette lookup.
 */
export function Sparkline({
  values,
  tone = 'accent',
  width = 88,
  height = 26,
  className,
  ariaLabel,
}: {
  values: number[];
  tone?: keyof typeof TONES;
  width?: number;
  height?: number;
  className?: string;
  ariaLabel?: string;
}) {
  if (values.length < 2) {
    return <div className={cn('h-[26px] w-[88px]', className)} aria-hidden />;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const stepX = width / (values.length - 1);
  const padding = 2;

  const points = values.map((value, index) => {
    const x = index * stepX;
    const y = height - padding - ((value - min) / span) * (height - padding * 2);
    return [x, y] as const;
  });

  const line = points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
  const area = `${line} ${width},${height} 0,${height}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn('overflow-visible', TONES[tone], className)}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="none"
    >
      <polygon points={area} fill="currentColor" opacity={0.12} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

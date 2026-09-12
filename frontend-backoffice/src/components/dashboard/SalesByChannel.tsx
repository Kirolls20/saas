import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { useTheme } from '../../hooks/useTheme';
import type { ChannelSlice } from '../../types/dashboard';
import { chartPalette } from '../../utils/chart-colors';
import { formatCurrency, formatNumber } from '../../utils/format';
import { Skeleton } from '../ui/Skeleton';

/** Default export so the page can lazy-load the chart bundle. */
export default function SalesByChannel({ channels }: { channels: ChannelSlice[] }) {
  const { resolvedTheme } = useTheme();
  const palette = chartPalette(resolvedTheme);
  const total = channels.reduce((sum, slice) => sum + slice.value, 0);

  return (
    <div className="flex h-full flex-col items-center gap-4 sm:flex-row sm:items-center">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={channels}
              dataKey="value"
              nameKey="label"
              innerRadius="62%"
              outerRadius="100%"
              paddingAngle={2}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {channels.map((slice, index) => (
                <Cell key={slice.channel} fill={palette.series[index % palette.series.length]} />
              ))}
            </Pie>
            <RechartsTooltip
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const slice = payload[0].payload as ChannelSlice;
                return (
                  <div
                    className="rounded-md border px-2.5 py-2 text-xs shadow-pop"
                    style={{
                      background: palette.tooltipBg,
                      borderColor: palette.tooltipBorder,
                      color: palette.textPrimary,
                    }}
                  >
                    <p className="font-medium">{slice.label}</p>
                    <p className="tnum mt-1">{formatCurrency(slice.value)}</p>
                    <p className="tnum opacity-70">{formatNumber(slice.orders)} orders · {slice.pct}%</p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-wide text-ink-muted">Total</span>
          <span className="tnum text-sm font-semibold text-ink">{formatCurrency(total, 0)}</span>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-2">
        {channels.map((slice, index) => (
          <li key={slice.channel} className="flex items-center gap-2 text-xs">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ background: palette.series[index % palette.series.length] }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate text-ink-secondary">{slice.label}</span>
            <span className="tnum shrink-0 font-medium text-ink">{slice.pct}%</span>
            <span className="tnum hidden w-20 shrink-0 text-right text-ink-muted sm:block">
              {formatCurrency(slice.value, 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SalesByChannelSkeleton() {
  return (
    <div className="flex h-full flex-col items-center gap-4 sm:flex-row">
      <Skeleton className="size-40 shrink-0 rounded-full" />
      <div className="w-full space-y-2.5">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-10/12" />
        <Skeleton className="h-3.5 w-9/12" />
        <Skeleton className="h-3.5 w-7/12" />
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../hooks/useTheme';
import type { SalesMetric, SalesSeries } from '../../types/dashboard';
import { chartPalette } from '../../utils/chart-colors';
import { formatCurrency, formatNumber } from '../../utils/format';
import { SegmentedControl } from '../ui/SegmentedControl';
import { Skeleton } from '../ui/Skeleton';

const METRIC_OPTIONS: { value: SalesMetric; label: string }[] = [
  { value: 'revenue', label: 'Revenue' },
  { value: 'orders', label: 'Orders' },
  { value: 'profit', label: 'Profit' },
];

interface ChartRow {
  label: string;
  dateLabel: string;
  value: number;
  previous: number;
  revenue: number;
  orders: number;
  profit: number;
}

/** Default export so the page can lazy-load the chart bundle. */
export default function SalesOverview({ series }: { series: SalesSeries }) {
  const [metric, setMetric] = useState<SalesMetric>('revenue');
  const { resolvedTheme } = useTheme();
  const palette = chartPalette(resolvedTheme);

  const rows = useMemo<ChartRow[]>(
    () =>
      series.points.map((point, index) => {
        const previousPoint = series.previous[index];
        return {
          label: point.label,
          dateLabel: point.dateLabel,
          value: point[metric],
          // Both windows are the same length, so index alignment is exact.
          previous: previousPoint ? previousPoint[metric] : 0,
          revenue: point.revenue,
          orders: point.orders,
          profit: point.profit,
        };
      }),
    [series, metric],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          ariaLabel="Sales metric"
          options={METRIC_OPTIONS}
          value={metric}
          onChange={setMetric}
        />
        <div className="flex items-center gap-3 text-[11px] text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full" style={{ background: palette.accent }} aria-hidden />
            Current
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-0.5 w-4 rounded-full"
              style={{ background: `repeating-linear-gradient(90deg, ${palette.axis} 0 4px, transparent 4px 7px)` }}
              aria-hidden
            />
            Previous
          </span>
        </div>
      </div>

      <div className="min-h-[240px] flex-1">
        <ResponsiveContainer width="100%" height="100%" minHeight={240}>
          <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="sales-overview-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.accent} stopOpacity={0.28} />
                <stop offset="100%" stopColor={palette.accent} stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke={palette.grid} vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: palette.axis, fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: palette.grid }}
              minTickGap={16}
            />
            <YAxis
              tick={{ fill: palette.axis, fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              width={56}
              tickFormatter={(value: number) =>
                metric === 'orders' ? formatNumber(value) : formatCurrency(value, 0).replace('EGP ', '')
              }
            />
            <RechartsTooltip
              cursor={{ stroke: palette.axis, strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (!active || !payload || payload.length === 0) return null;
                const row = payload[0].payload as ChartRow;
                return (
                  <div
                    className="rounded-md border px-2.5 py-2 text-xs shadow-pop"
                    style={{
                      background: palette.tooltipBg,
                      borderColor: palette.tooltipBorder,
                      color: palette.textPrimary,
                    }}
                  >
                    <p className="font-medium">{row.dateLabel}</p>
                    <dl className="mt-1.5 space-y-0.5">
                      <TooltipRow label="Revenue" value={formatCurrency(row.revenue)} />
                      <TooltipRow label="Orders" value={formatNumber(row.orders)} />
                      <TooltipRow label="Profit" value={formatCurrency(row.profit)} />
                    </dl>
                  </div>
                );
              }}
            />

            <Line
              type="monotone"
              dataKey="previous"
              name="Previous period"
              stroke={palette.axis}
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="value"
              name="Current period"
              stroke={palette.accent}
              strokeWidth={2}
              fill="url(#sales-overview-fill)"
              dot={false}
              activeDot={{ r: 3.5, strokeWidth: 0, fill: palette.accent }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function TooltipRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="opacity-70">{label}</dt>
      <dd className="tnum font-medium">{value}</dd>
    </div>
  );
}

export function SalesOverviewSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-7 w-44" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-[240px] w-full" />
    </div>
  );
}

import type { DateRange, Delta, MetricFormat, RangePreset } from '../types/dashboard';
import { RANGE_PRESET_LABELS } from '../types/dashboard';

export const CURRENCY_CODE = 'EGP';

/* Money & numbers ---------------------------------------------------- */

const currencyCache = new Map<number, Intl.NumberFormat>();

function currencyFormatter(decimals: number): Intl.NumberFormat {
  let formatter = currencyCache.get(decimals);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: CURRENCY_CODE,
      currencyDisplay: 'code',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    currencyCache.set(decimals, formatter);
  }
  return formatter;
}

/** `EGP 248,540` (0 decimals by default) or `EGP 193.56`. */
export function formatCurrency(value: number, decimals = 0): string {
  return currencyFormatter(decimals)
    .format(Number.isFinite(value) ? value : 0)
    .replace(/\s+/g, ' ');
}

const compactNumber = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

/** `EGP 120K` — for dense tables where the full figure would wrap. */
export function formatCurrencyCompact(value: number): string {
  return `${CURRENCY_CODE} ${compactNumber.format(Number.isFinite(value) ? value : 0)}`;
}

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatNumber(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  if (decimals === 0) return numberFormatter.format(value);
  return value.toFixed(decimals);
}

/** `33.1%` */
export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0%';
  return `${value.toFixed(decimals)}%`;
}

/** `+12.8%` / `-4.2%` / `0.0%` */
export function formatDeltaPct(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0.0%';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatMetric(value: number, format: MetricFormat): string {
  switch (format) {
    case 'currency':
      return formatCurrency(value, 0);
    case 'currency-precise':
      // Average order value needs the piastres to be believable.
      return formatCurrency(value, 2);
    case 'percent':
      return formatPercent(value);
    case 'number':
    default:
      return formatNumber(value);
  }
}

/** Percentage change from `previous` to `current`; 0 when there is no base. */
export function pctChange(current: number, previous: number): number {
  if (!previous) return current ? 100 : 0;
  return ((current - previous) / previous) * 100;
}

export function toDelta(current: number, previous: number): Delta {
  const changePct = pctChange(current, previous);
  return {
    current,
    previous,
    changePct,
    direction: changePct > 0.05 ? 'up' : changePct < -0.05 ? 'down' : 'flat',
  };
}

/* Dates -------------------------------------------------------------- */

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  next.setDate(next.getDate() + days);
  return next;
}

export function toIsoDate(date: Date): string {
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function daysBetweenInclusive(startIso: string, endIso: string): number {
  const start = parseIsoDate(startIso).getTime();
  const end = parseIsoDate(endIso).getTime();
  return Math.max(1, Math.round((end - start) / 86_400_000) + 1);
}

const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const longDate = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
const dateTime = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

export function formatShortDate(date: Date): string {
  return shortDate.format(date);
}

export function formatLongDate(date: Date): string {
  return longDate.format(date);
}

export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

/** Axis label for a daily bucket. */
export function formatAxisDay(date: Date, spanDays: number): string {
  if (spanDays > 60) return new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date);
  if (spanDays > 14) return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
  return new Intl.DateTimeFormat('en-US', { weekday: 'short', day: 'numeric' }).format(date);
}

export function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/* Date ranges -------------------------------------------------------- */

export function resolveRangeBounds(
  preset: RangePreset,
  now: Date,
  custom?: { startDate: string; endDate: string },
): { startDate: string; endDate: string } {
  const today = startOfDay(now);

  switch (preset) {
    case 'today':
      return { startDate: toIsoDate(today), endDate: toIsoDate(today) };
    case 'yesterday': {
      const yesterday = addDays(today, -1);
      return { startDate: toIsoDate(yesterday), endDate: toIsoDate(yesterday) };
    }
    case 'last7':
      return { startDate: toIsoDate(addDays(today, -6)), endDate: toIsoDate(today) };
    case 'last30':
      return { startDate: toIsoDate(addDays(today, -29)), endDate: toIsoDate(today) };
    case 'this_month':
      return {
        startDate: toIsoDate(new Date(today.getFullYear(), today.getMonth(), 1)),
        endDate: toIsoDate(today),
      };
    case 'last_month': {
      const firstOfLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const lastOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      return { startDate: toIsoDate(firstOfLastMonth), endDate: toIsoDate(lastOfLastMonth) };
    }
    case 'custom':
    default:
      return custom ?? { startDate: toIsoDate(addDays(today, -6)), endDate: toIsoDate(today) };
  }
}

export function buildDateRange(
  preset: RangePreset,
  now: Date = new Date(),
  custom?: { startDate: string; endDate: string },
): DateRange {
  const bounds = resolveRangeBounds(preset, now, custom);
  const ordered =
    bounds.startDate <= bounds.endDate
      ? bounds
      : { startDate: bounds.endDate, endDate: bounds.startDate };
  const days = daysBetweenInclusive(ordered.startDate, ordered.endDate);

  let label = RANGE_PRESET_LABELS[preset];
  if (preset === 'today' || preset === 'yesterday') {
    label = `${label} · ${formatShortDate(parseIsoDate(ordered.startDate))}`;
  } else if (preset === 'custom') {
    label = `${formatShortDate(parseIsoDate(ordered.startDate))} – ${formatShortDate(
      parseIsoDate(ordered.endDate),
    )}`;
  }

  return {
    preset,
    startDate: ordered.startDate,
    endDate: ordered.endDate,
    label,
    granularity: days === 1 ? 'hour' : 'day',
    days,
  };
}

/** The equal-length window immediately before `range`. */
export function previousRangeBounds(range: DateRange): { startDate: string; endDate: string } {
  const end = addDays(parseIsoDate(range.startDate), -1);
  const start = addDays(end, -(range.days - 1));
  return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
}

export function previousPeriodCaption(range: DateRange): string {
  if (range.days === 1) return 'vs previous day';
  return `vs previous ${range.days} days`;
}

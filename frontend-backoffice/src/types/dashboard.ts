import type { BusinessTypeCode } from './workspace';

export type RangePreset =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'this_month'
  | 'last_month'
  | 'custom';

export const RANGE_PRESETS: readonly RangePreset[] = [
  'today',
  'yesterday',
  'last7',
  'last30',
  'this_month',
  'last_month',
  'custom',
];

export const RANGE_PRESET_LABELS: Record<RangePreset, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  last7: 'Last 7 days',
  last30: 'Last 30 days',
  this_month: 'This month',
  last_month: 'Last month',
  custom: 'Custom range',
};

export interface DateRange {
  preset: RangePreset;
  /** ISO `YYYY-MM-DD`. */
  startDate: string;
  /** ISO `YYYY-MM-DD`. */
  endDate: string;
  label: string;
  /** Hourly buckets for single-day ranges, daily otherwise. */
  granularity: 'hour' | 'day';
  days: number;
}

export type DeltaDirection = 'up' | 'down' | 'flat';

export interface Delta {
  current: number;
  previous: number;
  changePct: number;
  direction: DeltaDirection;
}

export type MetricFormat = 'currency' | 'currency-precise' | 'number' | 'percent' | 'integer';

export type KpiId =
  | 'total_sales'
  | 'orders'
  | 'gross_profit'
  | 'gross_margin'
  | 'average_order_value'
  | 'low_stock_items';

export interface Kpi {
  id: KpiId;
  label: string;
  value: number;
  format: MetricFormat;
  caption: string;
  delta: Delta;
  /** Sparkline points, oldest → newest. */
  trend: number[];
  /**
   * `alert` KPIs are rendered as a problem to solve (accent border, link
   * to the module that fixes it), not as a neutral number.
   */
  kind: 'primary' | 'alert';
  href?: string;
}

export interface SalesPoint {
  key: string;
  /** Short axis label, e.g. "Mon 8" or "14:00". */
  label: string;
  /** Fuller label for tooltips, e.g. "Tuesday, Sep 8". */
  dateLabel: string;
  revenue: number;
  orders: number;
  profit: number;
}

export type SalesMetric = 'revenue' | 'orders' | 'profit';

export interface SalesSeries {
  points: SalesPoint[];
  /** Same-length period immediately before the selected range. */
  previous: SalesPoint[];
  total: { revenue: number; orders: number; profit: number };
  previousTotal: { revenue: number; orders: number; profit: number };
}

export type SalesChannel = 'pos' | 'online' | 'delivery' | 'other';

export interface ChannelSlice {
  channel: SalesChannel;
  label: string;
  value: number;
  orders: number;
  pct: number;
}

export interface BranchPerformanceRow {
  branchId: string;
  name: string;
  code: string;
  sales: number;
  orders: number;
  profit: number;
  margin: number;
  deltaPct: number;
}

export interface TopProduct {
  id: string;
  name: string;
  category: string;
  unitsSold: number;
  revenue: number;
  trendPct: number;
}

export interface LowStockItem {
  id: string;
  name: string;
  sku: string;
  onHand: number;
  reorderLevel: number;
  unit: string;
  severity: 'critical' | 'low';
}

export interface InventoryHealth {
  totalStockValue: number;
  skuCount: number;
  lowStock: number;
  outOfStock: number;
  overstock: number;
  expiringSoon: number;
  criticalItems: LowStockItem[];
}

export type AlertKind =
  | 'low_stock'
  | 'purchase_order'
  | 'stock_discrepancy'
  | 'pos_device'
  | 'subscription'
  | 'recipe_cost'
  | 'failed_payment';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface AlertItem {
  id: string;
  kind: AlertKind;
  severity: AlertSeverity;
  title: string;
  message: string;
  actionLabel: string;
  actionPath: string;
  timestampLabel: string;
}

export type PaymentMethod = 'Cash' | 'Visa' | 'Mastercard' | 'Instapay' | 'Wallet';

export type TransactionStatus = 'completed' | 'pending' | 'refunded' | 'cancelled';

export interface Transaction {
  id: string;
  orderNumber: string;
  customer: string;
  branchName: string;
  paymentMethod: PaymentMethod;
  amount: number;
  status: TransactionStatus;
  createdAt: string;
}

export interface CashboxSummary {
  sessionLabel: string;
  openingBalance: number;
  cashSales: number;
  expenses: number;
  withdrawals: number;
  expectedClosing: number;
}

export interface RecipeCostRow {
  id: string;
  name: string;
  cost: number;
  price: number;
  costPct: number;
  changePct: number;
}

export interface FoodCostSummary {
  foodCostPct: number;
  targetPct: number;
  status: 'healthy' | 'watch' | 'high';
  ingredientCost: number;
  recipeCostChangePct: number;
  recipes: RecipeCostRow[];
  note: string;
}

export interface DashboardMeta {
  tenantId: string;
  tenantName: string;
  businessType: BusinessTypeCode;
  branchId: string | null;
  branchName: string;
  range: DateRange;
  currency: 'EGP';
  generatedAt: string;
  /** False for a brand-new business with no trading history yet. */
  hasSalesData: boolean;
}

export interface DashboardPayload {
  meta: DashboardMeta;
  kpis: Kpi[];
  sales: SalesSeries;
  channels: ChannelSlice[];
  branches: BranchPerformanceRow[];
  topProducts: TopProduct[];
  inventory: InventoryHealth;
  alerts: AlertItem[];
  transactions: Transaction[];
  cashbox: CashboxSummary;
  /** Null for non-food business types — the section disappears entirely. */
  foodCost: FoodCostSummary | null;
}

export interface DashboardQuery {
  tenantId: string;
  tenantName: string;
  businessType: BusinessTypeCode;
  /** Null means "All branches". */
  branchId: string | null;
  branchName: string;
  branches: { id: string; name: string; code: string }[];
  range: DateRange;
  trialEndsInDays: number | null;
}

export type SectionKey =
  | 'kpis'
  | 'sales'
  | 'channels'
  | 'branches'
  | 'topProducts'
  | 'inventory'
  | 'alerts'
  | 'transactions'
  | 'cashbox'
  | 'foodCost'
  | 'quickActions';

export type SectionStatus = 'loading' | 'ready' | 'empty' | 'error';

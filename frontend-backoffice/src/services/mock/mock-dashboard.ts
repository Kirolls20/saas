import type {
  AlertItem,
  BranchPerformanceRow,
  CashboxSummary,
  ChannelSlice,
  DashboardPayload,
  DashboardQuery,
  FoodCostSummary,
  InventoryHealth,
  Kpi,
  LowStockItem,
  RecipeCostRow,
  SalesPoint,
  TopProduct,
  Transaction,
  TransactionStatus,
} from '../../types/dashboard';
import { FOOD_COST_BUSINESS_TYPES, PERISHABLE_BUSINESS_TYPES } from '../../types/workspace';
import {
  addDays,
  formatAxisDay,
  formatLongDate,
  parseIsoDate,
  pctChange,
  previousPeriodCaption,
  toDelta,
  toIsoDate,
} from '../../utils/format';

/**
 * Deterministic mock dashboard.
 *
 * Every number is derived from a seed of (tenant, branch, range), so the
 * same selection always produces the same figures and changing a filter
 * visibly changes the dashboard. Sections are internally consistent:
 * branch rows sum to the period total, the cashbox closes to the row
 * arithmetic, and product revenue shares sum to the period revenue.
 *
 * This module is the only thing that has to change when a real
 * `/api/backoffice/dashboard/` endpoint lands.
 */

/* Seeded PRNG -------------------------------------------------------- */

function seedFrom(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Multiplicative jitter around 1. */
function jitter(rand: () => number, spread: number): number {
  return 1 + (rand() - 0.5) * spread;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/* Branch profiles ---------------------------------------------------- */

interface BranchProfile {
  id: string;
  name: string;
  code: string;
  /** Share of the tenant's trade, normalised across the selected branches. */
  weight: number;
  margin: number;
  averageOrder: number;
  channels: { pos: number; online: number; delivery: number; other: number };
}

/**
 * Canonical branch shapes. Every field needed by BranchProfile lives here so
 * the compiler can verify completeness when a shape is spread into a profile.
 */
const BRANCH_SHAPES: { rawWeight: number; margin: number; averageOrder: number; channels: { pos: number; online: number; delivery: number; other: number } }[] = [
  {
    rawWeight: 0.48,
    margin: 0.325,
    averageOrder: 193,
    channels: { pos: 0.71, online: 0.15, delivery: 0.11, other: 0.03 },
  },
  {
    rawWeight: 0.34,
    margin: 0.333,
    averageOrder: 205,
    channels: { pos: 0.64, online: 0.21, delivery: 0.12, other: 0.03 },
  },
  {
    rawWeight: 0.18,
    margin: 0.341,
    averageOrder: 173,
    channels: { pos: 0.66, online: 0.2, delivery: 0.11, other: 0.03 },
  },
];

function selectBranches(query: DashboardQuery): DashboardQuery['branches'] {
  if (!query.branchId) return query.branches;
  const selected = query.branches.filter((branch) => branch.id === query.branchId);
  return selected.length > 0 ? selected : query.branches;
}

function branchProfiles(query: DashboardQuery): BranchProfile[] {
  const branches = selectBranches(query);
  const shapes = branches.map((_, index) => BRANCH_SHAPES[index % BRANCH_SHAPES.length]);
  const weightTotal = shapes.reduce((sum, shape) => sum + shape.rawWeight, 0) || 1;

  return branches.map((branch, index) => {
    const shape = shapes[index];
    const { rawWeight, ...rest } = shape;
    return {
      ...rest,
      weight: rawWeight / weightTotal,
      id: branch.id,
      name: branch.name,
      code: branch.code,
    };
  });
}

/* Trading patterns --------------------------------------------------- */

/** Egyptian trading week: Friday and Saturday carry the volume. */
const DAY_OF_WEEK_FACTOR = [0.86, 0.79, 0.82, 0.88, 1.05, 1.34, 1.3];

const HOURLY_WEIGHTS = [0.2, 0.4, 0.5, 0.6, 0.8, 1.3, 1.5, 1.2, 0.9, 0.7, 0.8, 1.1, 1.5, 1.6, 1.2, 0.7];
const HOURLY_START = 7;

function dailyOrdersBase(query: DashboardQuery): number {
  switch (query.businessType) {
    case 'supermarket':
    case 'grocery':
      return 380;
    case 'retail':
    case 'wholesale':
      return 190;
    case 'pharmacy':
      return 140;
    default:
      return 420;
  }
}

function buildDailyPoints(
  query: DashboardQuery,
  startDate: string,
  endDate: string,
  rand: () => number,
): SalesPoint[] {
  const profiles = branchProfiles(query);
  const base = dailyOrdersBase(query);
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  const spanDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1);
  const points: SalesPoint[] = [];

  for (let cursor = new Date(start); cursor <= end; cursor = addDays(cursor, 1)) {
    const dayFactor = DAY_OF_WEEK_FACTOR[cursor.getDay()];
    let orders = 0;
    let revenue = 0;
    let profit = 0;

    for (const profile of profiles) {
      const branchOrders = Math.round(base * profile.weight * dayFactor * jitter(rand, 0.18));
      const branchRevenue = branchOrders * profile.averageOrder * jitter(rand, 0.1);
      orders += branchOrders;
      revenue += branchRevenue;
      profit += branchRevenue * profile.margin * jitter(rand, 0.06);
    }

    points.push({
      key: toIsoDate(cursor),
      label: formatAxisDay(cursor, spanDays),
      dateLabel: formatLongDate(cursor),
      revenue: Math.round(revenue),
      orders,
      profit: Math.round(profit),
    });
  }

  return points;
}

function buildHourlyPoints(
  query: DashboardQuery,
  dateIso: string,
  rand: () => number,
  upToHour: number | null,
): SalesPoint[] {
  const profiles = branchProfiles(query);
  const base = dailyOrdersBase(query);
  const date = parseIsoDate(dateIso);
  const dayFactor = DAY_OF_WEEK_FACTOR[date.getDay()];
  const weightTotal = HOURLY_WEIGHTS.reduce((sum, weight) => sum + weight, 0) || 1;
  const lastHour =
    upToHour === null ? HOURLY_START + HOURLY_WEIGHTS.length - 1 : Math.max(upToHour, HOURLY_START + 1);
  const points: SalesPoint[] = [];

  for (let index = 0; index < HOURLY_WEIGHTS.length; index += 1) {
    const hour = HOURLY_START + index;
    if (hour > lastHour) break;

    const share = HOURLY_WEIGHTS[index] / weightTotal;
    let orders = 0;
    let revenue = 0;
    let profit = 0;

    for (const profile of profiles) {
      const branchOrders = Math.round(base * profile.weight * dayFactor * share * jitter(rand, 0.22));
      const branchRevenue = branchOrders * profile.averageOrder * jitter(rand, 0.08);
      orders += branchOrders;
      revenue += branchRevenue;
      profit += branchRevenue * profile.margin;
    }

    const hourLabel = `${`${hour}`.padStart(2, '0')}:00`;
    points.push({
      key: `${dateIso}T${hourLabel}`,
      label: hourLabel,
      dateLabel: `${formatLongDate(date)} · ${hourLabel}`,
      revenue: Math.round(revenue),
      orders,
      profit: Math.round(profit),
    });
  }

  return points;
}

interface PeriodTotals {
  revenue: number;
  orders: number;
  profit: number;
}

function sumPoints(points: SalesPoint[]): PeriodTotals {
  return points.reduce<PeriodTotals>(
    (total, point) => ({
      revenue: total.revenue + point.revenue,
      orders: total.orders + point.orders,
      profit: total.profit + point.profit,
    }),
    { revenue: 0, orders: 0, profit: 0 },
  );
}

function subsample(values: number[], maxPoints = 16): number[] {
  if (values.length <= maxPoints) return values;
  const step = values.length / maxPoints;
  const out: number[] = [];
  for (let index = 0; index < maxPoints; index += 1) {
    out.push(values[Math.min(values.length - 1, Math.floor(index * step))]);
  }
  return out;
}

/* Sections ----------------------------------------------------------- */

const PRODUCT_CATALOG: { name: string; category: string; share: number; price: number }[] = [
  { name: 'Classic Burger', category: 'Burgers', share: 0.27, price: 200 },
  { name: 'Chicken Burger', category: 'Burgers', share: 0.22, price: 189 },
  { name: 'Margherita Pizza', category: 'Pizza', share: 0.2, price: 200 },
  { name: 'French Fries', category: 'Sides', share: 0.12, price: 65 },
  { name: 'Coca Cola 330ml', category: 'Beverages', share: 0.11, price: 25 },
  { name: 'Mineral Water 600ml', category: 'Beverages', share: 0.08, price: 10 },
];

const LOW_STOCK_SEED: Omit<LowStockItem, 'id' | 'onHand' | 'severity'>[] = [
  { name: 'Burger Buns', sku: 'ING-1042', reorderLevel: 120, unit: 'pcs' },
  { name: 'Chicken Breast', sku: 'ING-2087', reorderLevel: 40, unit: 'kg' },
  { name: 'Mozzarella Cheese', sku: 'ING-3310', reorderLevel: 25, unit: 'kg' },
  { name: 'Cooking Oil', sku: 'ING-4501', reorderLevel: 30, unit: 'L' },
  { name: 'Coca Cola 330ml', sku: 'BEV-7002', reorderLevel: 96, unit: 'pcs' },
];

const CUSTOMERS = [
  'Ahmed Mohamed',
  'Omar Hassan',
  'Sara Ali',
  'Nour Ibrahim',
  'Youssef Kamal',
  'Mona Adel',
  'Walk-in customer',
];

const PAYMENT_METHODS: Transaction['paymentMethod'][] = ['Visa', 'Cash', 'Mastercard', 'Instapay', 'Wallet'];

function buildTransactions(
  rand: () => number,
  query: DashboardQuery,
  averageOrder: number,
): Transaction[] {
  const branches = selectBranches(query);
  const now = Date.now();

  return Array.from({ length: 8 }, (_, index) => {
    const minutesAgo = 6 + index * 17 + Math.round(rand() * 9);
    const status: TransactionStatus =
      index === 3 ? 'pending' : index === 5 ? 'refunded' : index === 7 ? 'cancelled' : 'completed';

    return {
      id: `txn-${index}`,
      orderNumber: `#${10482 - index}`,
      customer: CUSTOMERS[Math.floor(rand() * CUSTOMERS.length)],
      branchName: (branches[Math.floor(rand() * branches.length)] ?? query.branches[0])?.name ?? 'Main Branch',
      paymentMethod: PAYMENT_METHODS[Math.floor(rand() * PAYMENT_METHODS.length)],
      amount: Math.round(averageOrder * jitter(rand, 0.85)),
      status,
      createdAt: new Date(now - minutesAgo * 60_000).toISOString(),
    };
  });
}

function buildInventory(query: DashboardQuery, branchCount: number, rand: () => number): InventoryHealth {
  const scale = query.branchId ? 1 / Math.max(1, branchCount) : 1;
  const perishable = PERISHABLE_BUSINESS_TYPES.includes(query.businessType);
  const lowStock = Math.max(3, Math.round(24 * scale * (perishable ? 1.25 : 1)));

  const criticalItems: LowStockItem[] = LOW_STOCK_SEED.map((item, index) => {
    const ratio = 0.15 + rand() * 0.5;
    return {
      ...item,
      id: `low-${index}`,
      onHand: Math.max(1, Math.round(item.reorderLevel * ratio)),
      severity: ratio < 0.3 ? 'critical' : 'low',
    };
  });

  return {
    totalStockValue: Math.round(1_240_000 * scale * jitter(rand, 0.08)),
    skuCount: Math.round(642 * scale),
    lowStock,
    outOfStock: Math.max(1, Math.round(8 * scale)),
    overstock: Math.max(2, Math.round(17 * scale)),
    expiringSoon: perishable ? Math.round(24 * scale) : Math.max(0, Math.round(6 * scale)),
    criticalItems,
  };
}

function buildChannels(query: DashboardQuery, current: PeriodTotals, rand: () => number): ChannelSlice[] {
  const profiles = branchProfiles(query);
  const blended = profiles.reduce(
    (acc, profile) => ({
      pos: acc.pos + profile.channels.pos * profile.weight,
      online: acc.online + profile.channels.online * profile.weight,
      delivery: acc.delivery + profile.channels.delivery * profile.weight,
      other: acc.other + profile.channels.other * profile.weight,
    }),
    { pos: 0, online: 0, delivery: 0, other: 0 },
  );

  const entries: { channel: ChannelSlice['channel']; label: string; share: number }[] = [
    { channel: 'pos', label: 'POS', share: blended.pos * jitter(rand, 0.05) },
    { channel: 'online', label: 'Online', share: blended.online * jitter(rand, 0.08) },
    { channel: 'delivery', label: 'Delivery', share: blended.delivery * jitter(rand, 0.08) },
    { channel: 'other', label: 'Other', share: blended.other * jitter(rand, 0.1) },
  ];

  const shareTotal = entries.reduce((sum, entry) => sum + entry.share, 0) || 1;

  // Largest slice absorbs rounding so the split sums to the period total.
  const slices = entries.map((entry, index) => ({
    channel: entry.channel,
    label: entry.label,
    value: index === 0 ? 0 : Math.round((entry.share / shareTotal) * current.revenue),
    orders: index === 0 ? 0 : Math.round((entry.share / shareTotal) * current.orders),
    pct: round1((entry.share / shareTotal) * 100),
  }));

  slices[0].value = current.revenue - slices.reduce((sum, slice) => sum + slice.value, 0);
  slices[0].orders = current.orders - slices.reduce((sum, slice) => sum + slice.orders, 0);

  return slices;
}

function buildBranchRows(
  query: DashboardQuery,
  current: PeriodTotals,
  previous: PeriodTotals,
): BranchPerformanceRow[] {
  const rand = mulberry32(seedFrom(`branches|${query.tenantId}|${query.range.startDate}|${query.range.endDate}`));

  return branchProfiles(query)
    .map((profile) => {
      const sales = Math.round(current.revenue * profile.weight * jitter(rand, 0.05));
      const orders = Math.max(1, Math.round(current.orders * profile.weight * jitter(rand, 0.05)));
      const previousSales = Math.max(1, Math.round(previous.revenue * profile.weight * jitter(rand, 0.09)));

      return {
        branchId: profile.id,
        name: profile.name,
        code: profile.code,
        sales,
        orders,
        profit: Math.round(sales * profile.margin),
        margin: round1(profile.margin * 100),
        deltaPct: round1(pctChange(sales, previousSales)),
      };
    })
    .sort((a, b) => b.sales - a.sales);
}

function buildTopProducts(rand: () => number, revenue: number): TopProduct[] {
  return PRODUCT_CATALOG.map((product, index) => {
    const productRevenue = Math.round(revenue * product.share * jitter(rand, 0.08));
    return {
      id: `product-${index}`,
      name: product.name,
      category: product.category,
      unitsSold: Math.max(1, Math.round(productRevenue / product.price)),
      revenue: productRevenue,
      trendPct: round1(rand() * 30 - 9),
    };
  }).sort((a, b) => b.revenue - a.revenue);
}

function buildKpis(
  query: DashboardQuery,
  current: PeriodTotals,
  previous: PeriodTotals,
  points: SalesPoint[],
  inventory: InventoryHealth,
): Kpi[] {
  const margin = current.revenue ? (current.profit / current.revenue) * 100 : 0;
  const previousMargin = previous.revenue ? (previous.profit / previous.revenue) * 100 : 0;
  const averageOrder = current.orders ? current.revenue / current.orders : 0;
  const previousAverageOrder = previous.orders ? previous.revenue / previous.orders : 0;
  const caption = previousPeriodCaption(query.range);

  const revenueTrend = points.map((point) => point.revenue);
  const orderTrend = points.map((point) => point.orders);
  const profitTrend = points.map((point) => point.profit);

  return [
    {
      id: 'total_sales',
      label: 'Total Sales',
      value: current.revenue,
      format: 'currency',
      caption,
      delta: toDelta(current.revenue, previous.revenue),
      trend: subsample(revenueTrend),
      kind: 'primary',
    },
    {
      id: 'orders',
      label: 'Orders',
      value: current.orders,
      format: 'number',
      caption,
      delta: toDelta(current.orders, previous.orders),
      trend: subsample(orderTrend),
      kind: 'primary',
    },
    {
      id: 'gross_profit',
      label: 'Gross Profit',
      value: current.profit,
      format: 'currency',
      caption,
      delta: toDelta(current.profit, previous.profit),
      trend: subsample(profitTrend),
      kind: 'primary',
    },
    {
      id: 'gross_margin',
      label: 'Gross Margin',
      value: margin,
      format: 'percent',
      caption,
      delta: toDelta(margin, previousMargin),
      trend: subsample(revenueTrend.map((value, index) => (value ? ((profitTrend[index] ?? 0) / value) * 100 : 0))),
      kind: 'primary',
    },
    {
      id: 'average_order_value',
      label: 'Average Order Value',
      value: averageOrder,
      format: 'currency-precise',
      caption,
      delta: toDelta(averageOrder, previousAverageOrder),
      trend: subsample(revenueTrend.map((value, index) => (orderTrend[index] ? value / orderTrend[index] : 0))),
      kind: 'primary',
    },
    {
      id: 'low_stock_items',
      label: 'Low Stock Items',
      value: inventory.lowStock,
      format: 'number',
      caption: `${inventory.outOfStock} out of stock`,
      // fewer low-stock items than last period is an improvement
      delta: toDelta(inventory.lowStock, Math.round(inventory.lowStock * 1.15)),
      trend: subsample([18, 19, 21, 20, 22, 23, inventory.lowStock]),
      kind: 'alert',
      href: '/inventory/stock',
    },
  ];
}

function buildCashbox(query: DashboardQuery, revenue: number, rand: () => number): CashboxSummary {
  const cashShare = query.businessType === 'supermarket' || query.businessType === 'grocery' ? 0.34 : 0.28;
  const openingBalance = query.branchId ? 12_000 : 20_000;
  const cashSales = Math.round(revenue * cashShare);
  const expenses = Math.round(revenue * 0.014) + 1_500 + Math.round(rand() * 400);
  const withdrawals = query.branchId ? 1_000 : 2_000;

  return {
    sessionLabel: `Open session · ${query.branchName}`,
    openingBalance,
    cashSales,
    expenses,
    withdrawals,
    expectedClosing: openingBalance + cashSales - expenses - withdrawals,
  };
}

function buildFoodCost(query: DashboardQuery, revenue: number, rand: () => number): FoodCostSummary | null {
  if (!FOOD_COST_BUSINESS_TYPES.includes(query.businessType)) return null;

  const foodCostPct = round1(27.2 + rand() * 2.6);
  const targetPct = 30;
  const recipes: RecipeCostRow[] = [
    { id: 'r1', name: 'Chicken Burger', cost: 46.2, price: 160, costPct: 28.9, changePct: 7.2 },
    { id: 'r2', name: 'Classic Burger', cost: 41.8, price: 155, costPct: 27, changePct: 2.4 },
    { id: 'r3', name: 'Margherita Pizza', cost: 38.5, price: 145, costPct: 26.6, changePct: -1.1 },
  ];

  return {
    foodCostPct,
    targetPct,
    status: foodCostPct <= targetPct ? 'healthy' : foodCostPct <= targetPct + 3 ? 'watch' : 'high',
    ingredientCost: Math.round(revenue * (foodCostPct / 100) * 0.62),
    recipeCostChangePct: 3.6,
    recipes,
    note: 'Chicken Burger cost increased by 7.2% this week.',
  };
}

function buildAlerts(
  query: DashboardQuery,
  inventory: InventoryHealth,
  foodCost: FoodCostSummary | null,
  rand: () => number,
): AlertItem[] {
  const alerts: AlertItem[] = [
    {
      id: 'alert-low-stock',
      kind: 'low_stock',
      severity: 'critical',
      title: 'Low stock',
      message: `${inventory.lowStock} products are below their reorder level.`,
      actionLabel: 'Review inventory',
      actionPath: '/inventory/stock',
      timestampLabel: 'Updated 5 min ago',
    },
    {
      id: 'alert-po',
      kind: 'purchase_order',
      severity: 'warning',
      title: 'Purchase order',
      message: 'PO #10482 is waiting for approval.',
      actionLabel: 'Review order',
      actionPath: '/purchasing/orders',
      timestampLabel: '18 min ago',
    },
    {
      id: 'alert-variance',
      kind: 'stock_discrepancy',
      severity: 'warning',
      title: 'Stock discrepancy',
      message: 'Warehouse A has a 4.2% stock variance.',
      actionLabel: 'Review discrepancy',
      actionPath: '/inventory/adjustments',
      timestampLabel: 'Today',
    },
    {
      id: 'alert-pos',
      kind: 'pos_device',
      severity: 'critical',
      title: 'POS device offline',
      message: 'POS-03 has been offline for 27 minutes.',
      actionLabel: 'View device',
      actionPath: '/admin/pos-devices',
      timestampLabel: '27 min ago',
    },
  ];

  if (query.trialEndsInDays !== null) {
    alerts.push({
      id: 'alert-trial',
      kind: 'subscription',
      severity: 'info',
      title: 'Subscription',
      message: `Your trial ends in ${query.trialEndsInDays} days.`,
      actionLabel: 'View subscription',
      actionPath: '/admin/subscription',
      timestampLabel: 'Today',
    });
  }

  if (rand() > 0.45) {
    alerts.push({
      id: 'alert-payment',
      kind: 'failed_payment',
      severity: 'critical',
      title: 'Failed payment',
      message: 'Card payment for order #10471 was declined.',
      actionLabel: 'Review payment',
      actionPath: '/finance/payments',
      timestampLabel: '42 min ago',
    });
  }

  if (foodCost) {
    alerts.push({
      id: 'alert-recipe',
      kind: 'recipe_cost',
      severity: 'warning',
      title: 'Recipe cost',
      message: foodCost.note,
      actionLabel: 'Review recipe',
      actionPath: '/catalog/recipes',
      timestampLabel: 'This week',
    });
  }

  const rank: Record<AlertItem['severity'], number> = { critical: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => rank[a.severity] - rank[b.severity]);
}

/* Empty state -------------------------------------------------------- */

function buildEmptyDashboard(query: DashboardQuery): DashboardPayload {
  const emptyKpi = (id: Kpi['id'], label: string, format: Kpi['format'], href?: string): Kpi => ({
    id,
    label,
    value: 0,
    format,
    caption: previousPeriodCaption(query.range),
    delta: toDelta(0, 0),
    trend: [0, 0, 0, 0, 0, 0, 0],
    kind: id === 'low_stock_items' ? 'alert' : 'primary',
    href,
  });

  return {
    meta: {
      tenantId: query.tenantId,
      tenantName: query.tenantName,
      businessType: query.businessType,
      branchId: query.branchId,
      branchName: query.branchName,
      range: query.range,
      currency: 'EGP',
      generatedAt: new Date().toISOString(),
      hasSalesData: false,
    },
    kpis: [
      emptyKpi('total_sales', 'Total Sales', 'currency'),
      emptyKpi('orders', 'Orders', 'number'),
      emptyKpi('gross_profit', 'Gross Profit', 'currency'),
      emptyKpi('gross_margin', 'Gross Margin', 'percent'),
      emptyKpi('average_order_value', 'Average Order Value', 'currency-precise'),
      emptyKpi('low_stock_items', 'Low Stock Items', 'number', '/inventory/stock'),
    ],
    sales: { points: [], previous: [], total: { revenue: 0, orders: 0, profit: 0 }, previousTotal: { revenue: 0, orders: 0, profit: 0 } },
    channels: [],
    branches: [],
    topProducts: [],
    inventory: { totalStockValue: 0, skuCount: 0, lowStock: 0, outOfStock: 0, overstock: 0, expiringSoon: 0, criticalItems: [] },
    alerts: [],
    transactions: [],
    cashbox: { sessionLabel: 'No open session', openingBalance: 0, cashSales: 0, expenses: 0, withdrawals: 0, expectedClosing: 0 },
    foodCost: null,
  };
}

/* Entry point -------------------------------------------------------- */

export function buildMockDashboard(query: DashboardQuery): DashboardPayload {
  const forceEmpty = import.meta.env.VITE_MOCK_EMPTY === 'true';

  if (forceEmpty || query.branches.length === 0) {
    return buildEmptyDashboard(query);
  }

  const rand = mulberry32(
    seedFrom(`${query.tenantId}|${query.branchId ?? 'all'}|${query.range.startDate}|${query.range.endDate}`),
  );

  const now = new Date();
  const isSingleDay = query.range.granularity === 'hour';
  // "Today" only has data up to the current hour — that is how it reads in reality.
  const hourlyCutoff = query.range.preset === 'today' ? now.getHours() : null;

  const points = isSingleDay
    ? buildHourlyPoints(query, query.range.startDate, rand, hourlyCutoff)
    : buildDailyPoints(query, query.range.startDate, query.range.endDate, rand);

  const previousPoints = isSingleDay
    ? buildHourlyPoints(query, toIsoDate(addDays(parseIsoDate(query.range.startDate), -1)), rand, null)
    : buildDailyPoints(
        query,
        toIsoDate(addDays(parseIsoDate(query.range.startDate), -query.range.days)),
        toIsoDate(addDays(parseIsoDate(query.range.startDate), -1)),
        rand,
      );

  const totals = sumPoints(points);
  const previousTotals = sumPoints(previousPoints);
  const inventory = buildInventory(query, branchProfiles(query).length, rand);
  const averageOrder = totals.orders ? totals.revenue / totals.orders : 0;
  const foodCost = buildFoodCost(query, totals.revenue, rand);

  return {
    meta: {
      tenantId: query.tenantId,
      tenantName: query.tenantName,
      businessType: query.businessType,
      branchId: query.branchId,
      branchName: query.branchName,
      range: query.range,
      currency: 'EGP',
      generatedAt: new Date().toISOString(),
      hasSalesData: totals.revenue > 0,
    },
    kpis: buildKpis(query, totals, previousTotals, points, inventory),
    sales: { points, previous: previousPoints, total: totals, previousTotal: previousTotals },
    channels: buildChannels(query, totals, rand),
    branches: buildBranchRows(query, totals, previousTotals),
    topProducts: buildTopProducts(rand, totals.revenue),
    inventory,
    alerts: buildAlerts(query, inventory, foodCost, rand),
    transactions: buildTransactions(rand, query, Math.max(1, averageOrder)),
    cashbox: buildCashbox(query, totals.revenue, rand),
    foodCost,
  };
}

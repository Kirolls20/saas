import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import {
  ChartColumn,
  ChartPie,
  Package,
  PackageX,
  ReceiptText,
  Users,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react';
import { AlertsPanel, AlertsPanelSkeleton } from '../../components/dashboard/AlertsPanel';
import { BranchPerformance, BranchPerformanceSkeleton } from '../../components/dashboard/BranchPerformance';
import { CashboxSummaryCard, CashboxSummarySkeleton } from '../../components/dashboard/CashboxSummary';
import { DashboardHeader } from '../../components/dashboard/DashboardHeader';
import { FoodCostCard, FoodCostSkeleton } from '../../components/dashboard/FoodCostCard';
import { InventoryHealth, InventoryHealthSkeleton } from '../../components/dashboard/InventoryHealth';
import { KPIGrid, KPIGridSkeleton } from '../../components/dashboard/KPICard';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { RecentTransactions, RecentTransactionsSkeleton } from '../../components/dashboard/RecentTransactions';
import { TopProducts, TopProductsSkeleton } from '../../components/dashboard/TopProducts';
import { buttonClass } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { SectionCard } from '../../components/ui/SectionCard';
import { Skeleton } from '../../components/ui/Skeleton';
import { WidgetErrorBoundary } from '../../components/ui/WidgetErrorBoundary';
import { useDashboard } from '../../hooks/useDashboard';
import { useWidgetVisibility } from '../../hooks/useWidgetVisibility';
import type { SectionKey, SectionStatus } from '../../types/dashboard';

// Charts are the heaviest part of this route; load them on demand.
const SalesOverview = lazy(() => import('../../components/dashboard/SalesOverview'));
const SalesByChannel = lazy(() => import('../../components/dashboard/SalesByChannel'));

function SalesOverviewSkeleton() {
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

/**
 * Local channel skeleton.
 *
 * Deliberately not imported from the chart module — doing so would pull
 * Recharts into the initial bundle and defeat the lazy import above.
 */
function ChannelSkeletonLocal() {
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

export default function DashboardPage() {
  const { data, status, error, isRefreshing, retry, isEmpty } = useDashboard();
  const visibility = useWidgetVisibility(data);

  // Pre-compute status per section so the rendering logic stays flat.
  const sectionStatus = (section: SectionKey): SectionStatus => {
    if (status === 'loading' || !data) return 'loading';
    if (status === 'error') return 'error';
    return isEmpty(section) ? 'empty' : 'ready';
  };

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-5">
      <DashboardHeader />

      {isRefreshing ? (
        <p className="flex items-center gap-2 text-[11px] text-ink-muted" aria-live="polite">
          <span className="size-1.5 animate-pulse rounded-full bg-accent" aria-hidden />
          Refreshing…
        </p>
      ) : null}

      {/* KPI row ------------------------------------------------------ */}
      <WidgetErrorBoundary title="Key metrics">
        {status === 'loading' ? (
          <KPIGridSkeleton />
        ) : status === 'error' ? (
          <Card>
            <ErrorState
              title="Unable to load dashboard data."
              message={error}
              onRetry={retry}
              compact
            />
          </Card>
        ) : data ? (
          <KPIGrid kpis={data.kpis} />
        ) : null}
      </WidgetErrorBoundary>

      {/* Charts ------------------------------------------------------ */}
      <div className="grid gap-4 lg:grid-cols-3">
        {visibility.salesOverview ? (
          <WidgetErrorBoundary title="Sales Overview">
            <SectionCard
              className="lg:col-span-2"
              title="Sales Overview"
              description={
                data ? `${data.meta.branchName} · ${data.meta.range.label}` : 'Performance across the selected period'
              }
              status={sectionStatus('sales')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<SalesOverviewSkeleton />}
              emptyIcon={ChartColumn}
              emptyTitle="No sales yet"
              emptyDescription="Once your business starts making sales, your performance will appear here."
              emptyAction={
                <Link to="/catalog/products" className={buttonClass('secondary', 'sm')}>
                  Create your first product
                </Link>
              }
              stateMinHeight="min-h-[320px]"
            >
              {data ? (
                <Suspense fallback={<SalesOverviewSkeleton />}>
                  <SalesOverview series={data.sales} />
                </Suspense>
              ) : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}

        {visibility.channels ? (
          <WidgetErrorBoundary title="Sales by Channel">
            <SectionCard
              title="Sales by Channel"
              description="Where the revenue came from"
              status={sectionStatus('channels')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<ChannelSkeletonLocal />}
              emptyIcon={ChartPie}
              emptyTitle="No channel data"
              emptyDescription="Channel mix appears once orders start coming in."
              stateMinHeight="min-h-[320px]"
            >
              {data ? (
                <Suspense fallback={<ChannelSkeletonLocal />}>
                  <SalesByChannel channels={data.channels} />
                </Suspense>
              ) : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}
      </div>

      {/* Branch comparison ------------------------------------------ */}
      {visibility.branchPerformance ? (
        <WidgetErrorBoundary title="Branch Performance">
          <SectionCard
            title="Branch Performance"
            description="Compare sales, orders, and margin across locations"
            status={sectionStatus('branches')}
            errorMessage={error}
            onRetry={retry}
            skeleton={<BranchPerformanceSkeleton />}
            emptyIcon={ChartColumn}
            emptyTitle="No branch activity yet"
            emptyDescription="Branch comparison appears once more than one branch is trading."
            bodyClassName="px-4 pb-4"
          >
            {data ? <BranchPerformance rows={data.branches} /> : null}
          </SectionCard>
        </WidgetErrorBoundary>
      ) : null}

      {/* Products + inventory --------------------------------------- */}
      <div className="grid gap-4 lg:grid-cols-2">
        {visibility.topProducts ? (
          <WidgetErrorBoundary title="Top Selling Products">
            <SectionCard
              title="Top Selling Products"
              description="Best performers by revenue"
              status={sectionStatus('topProducts')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<TopProductsSkeleton />}
              emptyIcon={Package}
              emptyTitle="No products yet"
              emptyDescription="Add your catalog and the best sellers will show up here."
              stateMinHeight="min-h-[260px]"
            >
              {data ? <TopProducts products={data.topProducts} /> : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}

        {visibility.inventoryHealth ? (
          <WidgetErrorBoundary title="Inventory Health">
            <SectionCard
              title="Inventory Health"
              description="Stock value and the items at risk"
              status={sectionStatus('inventory')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<InventoryHealthSkeleton />}
              emptyIcon={PackageX}
              emptyTitle="No inventory yet"
              emptyDescription="Stock levels appear once products and warehouses are set up."
              stateMinHeight="min-h-[260px]"
            >
              {data ? (
                <InventoryHealth inventory={data.inventory} showExpiringSoon={visibility.expiringSoon} />
              ) : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}
      </div>

      {/* Transactions + alerts -------------------------------------- */}
      <div className="grid gap-4 lg:grid-cols-3">
        {visibility.transactions ? (
          <WidgetErrorBoundary title="Recent Transactions">
            <SectionCard
              className="lg:col-span-2"
              title="Recent Transactions"
              description="Latest orders across every channel"
              status={sectionStatus('transactions')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<RecentTransactionsSkeleton />}
              emptyIcon={ReceiptText}
              emptyTitle="No transactions yet"
              emptyDescription="Your first sale will appear here in real time."
              stateMinHeight="min-h-[280px]"
            >
              {data ? <RecentTransactions transactions={data.transactions} /> : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}

        {visibility.alerts ? (
          <WidgetErrorBoundary title="Needs Attention">
            <SectionCard
              title="Needs Attention"
              description="Items waiting on a decision"
              status={sectionStatus('alerts')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<AlertsPanelSkeleton />}
              emptyIcon={Zap}
              emptyTitle="Nothing needs your attention"
              emptyDescription="We will flag low stock, held orders, and device problems here."
              stateMinHeight="min-h-[280px]"
            >
              {data ? <AlertsPanel alerts={data.alerts} /> : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}
      </div>

      {/* Cashbox / food cost / quick actions ------------------------ */}
      <div className="grid gap-4 lg:grid-cols-3">
        {visibility.cashbox ? (
          <WidgetErrorBoundary title="Cashbox">
            <SectionCard
              title="Cashbox"
              description="Today's drawer position"
              status={sectionStatus('cashbox')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<CashboxSummarySkeleton />}
              emptyIcon={Wallet}
              emptyTitle="No cash session open"
              emptyDescription="Open a cashbox session at the POS to track the drawer."
              stateMinHeight="min-h-[240px]"
            >
              {data ? <CashboxSummaryCard cashbox={data.cashbox} /> : null}
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}

        {visibility.foodCost && data?.foodCost ? (
          <WidgetErrorBoundary title="Food Cost">
            <SectionCard
              title="Food Cost"
              description="Cost of goods against the plate price"
              status={sectionStatus('foodCost')}
              errorMessage={error}
              onRetry={retry}
              skeleton={<FoodCostSkeleton />}
              emptyIcon={UtensilsCrossed}
              emptyTitle="No recipe costing yet"
              emptyDescription="Add recipes with ingredient costs to track food cost."
              stateMinHeight="min-h-[240px]"
            >
              <FoodCostCard foodCost={data.foodCost} />
            </SectionCard>
          </WidgetErrorBoundary>
        ) : null}

        <WidgetErrorBoundary title="Quick Actions">
          <SectionCard
            title="Quick Actions"
            description="What your role can start right now"
            status={sectionStatus('quickActions')}
            errorMessage={error}
            onRetry={retry}
            skeleton={
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-9 w-full" />
                ))}
              </div>
            }
            emptyIcon={Users}
            emptyTitle="No actions available"
            emptyDescription="Your role does not have any create permissions yet."
            stateMinHeight="min-h-[240px]"
          >
            <QuickActions />
          </SectionCard>
        </WidgetErrorBoundary>
      </div>
    </div>
  );
}
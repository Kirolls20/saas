import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PackageCheck,
  ArrowRightLeft,
  Plus,
  Minus,
  Warehouse,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Package,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { buttonClass } from '../../components/ui/Button';
import { MetricStrip, MetricStripSkeleton, DeltaBadgeInline } from '../../components/ui/MetricStrip';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { Badge } from '../../components/ui/Badge';
import { TBody, Td, Th, THead, Tr, Table } from '../../components/ui/Table';
import { DataTableToolbar, DataTablePagination } from '../../components/ui/DataTable';
import { EmptyState } from '../../components/ui/EmptyState';
import { findNavItem } from '../../routes/navigation';
import { useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface MovementRow {
  id: string;
  date: string;
  product: string;
  sku: string;
  warehouse: string;
  qty: number;
  unitCost: number;
  type: 'purchase' | 'sale' | 'adjustment' | 'transfer' | 'production';
  ref: string;
  by?: string;
}

const MOVEMENTS: MovementRow[] = [
  { id: 'm1', date: 'Today · 14:32', product: 'Coca Cola 330ml', sku: 'COK-001', warehouse: 'Main · Zone A', qty: 120, unitCost: 4.25, type: 'purchase', ref: 'PO-10482', by: 'Ahmed H.' },
  { id: 'm2', date: 'Today · 13:08', product: 'Sprite 330ml', sku: 'SPR-002', warehouse: 'Main · Zone A', qty: -18, unitCost: 4.25, type: 'sale', ref: 'INV-00912' },
  { id: 'm3', date: 'Today · 12:41', product: 'Sourdough Bread', sku: 'BRD-008', warehouse: 'Main · Zone C', qty: -4, unitCost: 8.50, type: 'adjustment', ref: 'ADJ-332', by: 'Mariam S.' },
  { id: 'm4', date: 'Today · 11:15', product: 'Cheddar Cheese 250g', sku: 'CHS-020', warehouse: 'Main · Cold', qty: 40, unitCost: 18.25, type: 'transfer', ref: 'TR-199' },
  { id: 'm5', date: 'Today · 09:20', product: 'Aquafina 500ml', sku: 'WTR-003', warehouse: 'Main · Zone A', qty: 200, unitCost: 2.0, type: 'purchase', ref: 'PO-10480', by: 'Ahmed H.' },
  { id: 'm6', date: 'Yesterday · 22:10', product: 'Family Pizza Box', sku: 'DSH-041', warehouse: 'Downtown · Zone B', qty: -22, unitCost: 52.0, type: 'sale', ref: 'INV-00908' },
  { id: 'm7', date: 'Yesterday · 18:45', product: 'Nespresso Capsules', sku: 'CHF-027', warehouse: 'Main · Zone D', qty: -3, unitCost: 132.0, type: 'adjustment', ref: 'ADJ-330', by: 'Mariam S.' },
];

interface WarehouseRow {
  id: string;
  name: string;
  code: string;
  skus: number;
  available: number;
  reserved: number;
  value: number;
  health: number;
}

const WAREHOUSES: WarehouseRow[] = [
  { id: 'w1', name: 'Main Warehouse', code: 'WH-MAIN', skus: 238, available: 2841, reserved: 142, value: 142850, health: 92 },
  { id: 'w2', name: 'Downtown Store', code: 'WH-DT', skus: 142, available: 612, reserved: 28, value: 38400, health: 74 },
  { id: 'w3', name: 'Airport Kiosk', code: 'WH-AP', skus: 84, available: 205, reserved: 9, value: 15230, health: 61 },
  { id: 'w4', name: 'Cold Storage', code: 'WH-COLD', skus: 46, available: 890, reserved: 44, value: 52100, health: 85 },
];

const LOW_STOCK = [
  { name: 'Cheddar Cheese 250g', sku: 'CHS-020', qty: 14, reorder: 24, wh: 'Main · Cold', value: 255.5 },
  { name: 'Caesar Salad', sku: 'DSH-099', qty: 6, reorder: 8, wh: 'Downtown', value: 108 },
  { name: 'Orange Juice 1L', sku: 'OFF-055', qty: 3, reorder: 24, wh: 'Main · A', value: 36 },
  { name: 'Full Fat Milk 1L', sku: 'MLK-014', qty: 0, reorder: 36, wh: 'Main · Cold', value: 0 },
  { name: 'Large Eggs 30-pack', sku: 'EGG-060', qty: 0, reorder: 20, wh: 'Main · A', value: 0 },
];

const MOVEMENT_META: Record<MovementRow['type'], { label: string; tone: 'success' | 'neutral' | 'warning' | 'danger' | 'accent'; sign: '+' | '-' | '±' }> = {
  purchase: { label: 'Purchase receipt', tone: 'success', sign: '+' },
  sale: { label: 'Sale', tone: 'accent', sign: '-' },
  adjustment: { label: 'Adjustment', tone: 'warning', sign: '±' },
  transfer: { label: 'Transfer in', tone: 'neutral', sign: '+' },
  production: { label: 'Production', tone: 'neutral', sign: '+' },
};

export default function InventoryOverviewPage() {
  const { pathname } = useLocation();
  const nav = findNavItem(pathname);
  const [loading] = useState(false);
  const [tab, setTab] = useState('overview');

  const totalValue = WAREHOUSES.reduce((s, w) => s + w.value, 0);
  const totalAvailable = WAREHOUSES.reduce((s, w) => s + w.available, 0);
  const totalReserved = WAREHOUSES.reduce((s, w) => s + w.reserved, 0);
  const totalIncoming = 360;

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <PageHeader
        breadcrumbs={[{ label: 'Inventory', href: '/inventory' }, { label: nav?.label ?? 'Overview' }]}
        title={nav?.label ?? 'Inventory overview'}
        description={nav?.description ?? 'Stock position across every warehouse and branch.'}
        actions={
          <>
            <Link to="/inventory/adjustments/new" className={buttonClass('secondary', 'md')}>
              <Plus className="size-3.5 rotate-45" aria-hidden />
              Stock adjustment
            </Link>
            <Link to="/inventory/transfers/new" className={buttonClass('secondary', 'md')}>
              <ArrowRightLeft className="size-3.5" aria-hidden />
              Transfer stock
            </Link>
            <Link to="/inventory/counts/new" className={buttonClass('primary', 'md')}>
              <PackageCheck className="size-3.5" aria-hidden />
              Start stock count
            </Link>
          </>
        }
      />

      {/* The four inventory questions:
          What do I have?  Where is it?  What's running low?  What changed? */}
      {loading ? (
        <MetricStripSkeleton count={6} />
      ) : (
        <MetricStrip
          className="mb-4"
          items={[
            {
              label: 'Stock value',
              value: totalValue,
              format: 'currency',
              delta: { direction: 'up', changePct: 3.8 },
            },
            {
              label: 'Available units',
              value: totalAvailable,
              format: 'integer',
              delta: { direction: 'up', changePct: 1.4 },
            },
            { label: 'Reserved', value: totalReserved, format: 'integer', hint: 'committed' },
            { label: 'Incoming', value: totalIncoming, format: 'integer', hint: 'on purchase' },
            {
              label: 'Low stock',
              value: LOW_STOCK.filter((l) => l.qty > 0 && l.qty < l.reorder).length,
              format: 'integer',
              delta: { direction: 'down', changePct: 20 },
              lowerIsBetter: true,
              href: '/inventory/stock',
            },
            {
              label: 'Out of stock',
              value: LOW_STOCK.filter((l) => l.qty === 0).length,
              format: 'integer',
              delta: { direction: 'up', changePct: 33 },
              lowerIsBetter: true,
              href: '/inventory/stock',
            },
          ]}
        />
      )}

      <Tabs defaultValue="overview" value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="movements">Movements</TabsTrigger>
          <TabsTrigger value="warehouses">Warehouses</TabsTrigger>
          <TabsTrigger value="lowstock" count={LOW_STOCK.length}>Needs attention</TabsTrigger>
          <TabsTrigger value="valuation">Valuation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* What changed — the operational ledger. */}
            <Card className="lg:col-span-2">
              <CardHeader
                title="Stock movements today"
                description="Every change to on-hand quantity"
                actions={
                  <Link to="/inventory/movements" className={buttonClass('ghost', 'sm')}>
                    View all
                  </Link>
                }
              />
              <MovementLedger compact />
            </Card>

            {/* What is running low — right column. */}
            <Card>
              <CardHeader
                title="Needs attention"
                description="Stock below reorder point"
                actions={
                  <Link to="/inventory/replenishment" className={buttonClass('subtle', 'sm')}>
                    Replenish
                  </Link>
                }
              />
              <LowStockList />
            </Card>
          </div>

          {/* Where is it — warehouse distribution row. */}
          <div className="mt-4">
            <Card>
              <CardHeader
                title="Warehouse distribution"
                description="Quantity and value by location"
              />
              <WarehouseGrid />
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="movements">
          <MovementFullView />
        </TabsContent>

        <TabsContent value="warehouses">
          <WarehousesFullView />
        </TabsContent>

        <TabsContent value="lowstock">
          <LowStockFullView />
        </TabsContent>

        <TabsContent value="valuation">
          <Card>
            <CardBody>
              <EmptyState
                compact
                icon={DollarSign}
                title="Valuation report"
                description="FIFO and weighted-average valuation will be available once accounting integration is enabled."
              />
            </CardBody>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MovementLedger({ compact = false }: { compact?: boolean }) {
  const rows = compact ? MOVEMENTS.slice(0, 6) : MOVEMENTS;
  return (
    <Table minWidth="760px">
      <THead>
        <Tr interactive={false} className="bg-sunken">
          <Th>Date</Th>
          <Th>Product</Th>
          <Th>Warehouse</Th>
          <Th className="w-28">Type</Th>
          <Th align="right">Quantity</Th>
          <Th align="right">Value</Th>
          <Th>Reference</Th>
        </Tr>
      </THead>
      <TBody>
        {rows.map((m) => {
          const meta = MOVEMENT_META[m.type];
          const value = Math.abs(m.qty * m.unitCost);
          return (
            <Tr key={m.id}>
              <Td className="py-2">
                <span className="text-[12px] text-ink-muted">{m.date}</span>
              </Td>
              <Td className="py-2">
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-medium text-ink">{m.product}</p>
                  <p className="text-[11px] font-mono text-ink-muted tnum">{m.sku}</p>
                </div>
              </Td>
              <Td className="py-2">
                <span className="text-[12px] text-ink-secondary">{m.warehouse}</span>
              </Td>
              <Td className="py-2">
                <Badge tone={meta.tone}>
                  {meta.sign === '+' ? <Plus className="size-3" /> : meta.sign === '-' ? <Minus className="size-3" /> : null}
                  {meta.label}
                </Badge>
              </Td>
              <Td className="py-2" align="right">
                <span
                  className={cn(
                    'tnum text-[13px] font-medium',
                    m.qty > 0 ? 'text-success' : m.type === 'adjustment' ? 'text-warning' : 'text-ink',
                  )}
                >
                  {m.qty > 0 ? '+' : ''}
                  {m.qty}
                </span>
              </Td>
              <Td className="py-2" align="right">
                <span className="tnum text-[13px] text-ink-secondary">EGP {value.toFixed(2)}</span>
              </Td>
              <Td className="py-2">
                <div className="flex flex-col">
                  <span className="font-mono tnum text-[12px] text-accent">{m.ref}</span>
                  {m.by ? <span className="text-[11px] text-ink-muted">by {m.by}</span> : null}
                </div>
              </Td>
            </Tr>
          );
        })}
      </TBody>
    </Table>
  );
}

function LowStockList() {
  return (
    <ul className="divide-y divide-line">
      {LOW_STOCK.map((item) => {
        const gap = item.reorder - item.qty;
        const ratio = item.reorder > 0 ? item.qty / item.reorder : 0;
        return (
          <li key={item.sku} className="px-4 py-3 first:pt-3 last:pb-4 hover:bg-sunken/40 transition-colors duration-100">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <Link to={`/inventory/stock?sku=${item.sku}`} className="block truncate text-[13px] font-medium text-ink hover:text-accent">
                  {item.name}
                </Link>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                  <span className="font-mono tnum">{item.sku}</span>
                  <span>·</span>
                  <span>{item.wh}</span>
                </div>
                {/* Stock bar. */}
                <div className="mt-2 flex items-center gap-2">
                  <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
                    <div
                      className={cn(
                        'absolute inset-y-0 left-0 rounded-full',
                        item.qty === 0 ? 'bg-danger' : ratio < 0.5 ? 'bg-warning' : 'bg-success/80',
                      )}
                      style={{ width: `${Math.min(100, ratio * 100)}%` }}
                    />
                  </div>
                  <span className="tnum text-[11px] font-medium tabular-nums">
                    <span className={cn(item.qty === 0 ? 'text-danger' : 'text-ink')}>{item.qty}</span>
                    <span className="text-ink-muted"> / {item.reorder}</span>
                  </span>
                </div>
              </div>
              {gap > 0 ? (
                <button
                  type="button"
                  className={buttonClass('subtle', 'sm', 'shrink-0')}
                  aria-label={`Replenish ${item.name}`}
                >
                  <ShoppingCart className="size-3" aria-hidden />
                  +{gap}
                </button>
              ) : (
                <Badge tone="danger">Reorder</Badge>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function WarehouseGrid() {
  return (
    <div className="grid gap-px bg-line grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
      {WAREHOUSES.map((w) => (
        <div key={w.id} className="bg-surface p-4 hover:bg-sunken/40 transition-colors duration-100">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-line bg-sunken text-ink-secondary">
                <Warehouse className="size-3.5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium text-ink">{w.name}</p>
                <p className="text-[11px] font-mono tnum text-ink-muted">{w.code}</p>
              </div>
            </div>
            <ChevronDown className="-rotate-90 size-3.5 shrink-0 text-ink-muted" aria-hidden />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
            <div>
              <p className="text-[11px] text-ink-muted uppercase tracking-wide">SKUs</p>
              <p className="tnum mt-0.5 text-[15px] font-semibold text-ink">{w.skus}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-muted uppercase tracking-wide">Units</p>
              <p className="tnum mt-0.5 text-[15px] font-semibold text-ink">{w.available}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-muted uppercase tracking-wide">Reserved</p>
              <p className="tnum mt-0.5 text-[13px] font-medium text-ink-secondary">{w.reserved}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-muted uppercase tracking-wide">Value</p>
              <p className="tnum mt-0.5 text-[13px] font-medium text-ink">EGP {w.value.toLocaleString()}</p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sunken">
              <div
                className={cn(
                  'h-full rounded-full',
                  w.health >= 85 ? 'bg-success' : w.health >= 70 ? 'bg-warning' : 'bg-danger',
                )}
                style={{ width: `${w.health}%` }}
              />
            </div>
            <DeltaBadgeInline tone={w.health >= 70 ? 'success' : 'warning'}>
              {w.health}% healthy
            </DeltaBadgeInline>
          </div>
        </div>
      ))}
    </div>
  );
}

function MovementFullView() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const typeOptions = [
    { value: 'all', label: 'All types' },
    { value: 'purchase', label: 'Purchase' },
    { value: 'sale', label: 'Sale' },
    { value: 'adjustment', label: 'Adjustment' },
    { value: 'transfer', label: 'Transfer' },
  ];
  const [t, setT] = useState('all');
  return (
    <>
      <DataTableToolbar
        searchPlaceholder="Search by SKU, product, or reference..."
        searchValue={q}
        onSearchChange={setQ}
        filters={[{ key: 'type', label: 'Movement type', options: typeOptions, value: t, onValueChange: setT }]}
        totalCount={MOVEMENTS.length}
      />
      <MovementLedger />
      <DataTablePagination page={page} pageSize={20} totalCount={MOVEMENTS.length} onPageChange={setPage} />
    </>
  );
}

function WarehousesFullView() {
  return (
    <Card>
      <CardBody>
        <div className="space-y-3">
          {WAREHOUSES.map((w) => (
            <div key={w.id} className="rounded-[6px] border border-line p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Warehouse className="size-4 text-ink-muted" />
                  <div>
                    <p className="text-[14px] font-medium text-ink">{w.name}</p>
                    <p className="text-[11px] text-ink-muted">{w.code} · {w.skus} SKUs · {w.available} units</p>
                  </div>
                </div>
                <Link to={`/inventory/warehouses/${w.id}`} className={buttonClass('ghost', 'sm')}>
                  Open
                </Link>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}

function LowStockFullView() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const rows = useMemo(() => LOW_STOCK, []);
  return (
    <>
      <DataTableToolbar
        searchPlaceholder="Search products..."
        searchValue={q}
        onSearchChange={setQ}
        totalCount={rows.length}
        rightActions={
          <Link to="/inventory/replenishment" className={buttonClass('primary', 'sm')}>
            <TrendingUp className="size-3" />
            Generate PO
          </Link>
        }
      />
      <Table minWidth="760px">
        <THead>
          <Tr interactive={false} className="bg-sunken">
            <Th>Product</Th>
            <Th>Location</Th>
            <Th align="right">On hand</Th>
            <Th align="right">Reorder point</Th>
            <Th align="right">Gap</Th>
            <Th align="right">Stock value</Th>
            <Th />
          </Tr>
        </THead>
        <TBody>
          {rows.map((l) => (
            <Tr key={l.sku}>
              <Td className="py-2">
                <p className="text-[13px] font-medium text-ink">{l.name}</p>
                <p className="font-mono tnum text-[11px] text-ink-muted">{l.sku}</p>
              </Td>
              <Td className="py-2">
                <span className="text-[12px] text-ink-secondary">{l.wh}</span>
              </Td>
              <Td className="py-2" align="right">
                <span className={cn('tnum text-[13px] font-medium', l.qty === 0 ? 'text-danger' : l.qty < l.reorder ? 'text-warning' : 'text-ink')}>
                  {l.qty}
                </span>
              </Td>
              <Td className="py-2" align="right">
                <span className="tnum text-[12px] text-ink-secondary">{l.reorder}</span>
              </Td>
              <Td className="py-2" align="right">
                <span className="tnum text-[12px] text-danger font-medium">
                  {l.qty < l.reorder ? <TrendingDown className="size-3 inline mr-0.5 align-middle" /> : null}
                  {Math.max(0, l.reorder - l.qty)}
                </span>
              </Td>
              <Td className="py-2" align="right">
                <span className="tnum text-[12px] text-ink-secondary">EGP {l.value.toFixed(2)}</span>
              </Td>
              <Td className="py-2" align="right">
                <button className={buttonClass('subtle', 'sm')}>
                  <Package className="size-3" /> Replenish
                </button>
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>
      <DataTablePagination page={page} pageSize={20} totalCount={rows.length} onPageChange={setPage} />
    </>
  );
}

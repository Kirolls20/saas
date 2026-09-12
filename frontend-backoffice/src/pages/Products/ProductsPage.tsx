import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MoreHorizontal,
  Package,
  PackagePlus,
  Pencil,
  Tag,
  Box,
  Archive,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button, buttonClass } from '../../components/ui/Button';
import { MetricStrip, MetricStripSkeleton, DeltaBadgeInline } from '../../components/ui/MetricStrip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import {
  DataTableToolbar,
  DataTablePagination,
  DataTableSkeleton,
} from '../../components/ui/DataTable';
import { Card, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { TBody, Td, Th, THead, Tr, Table } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import type { SelectOption } from '../../components/ui/Select';
import { findNavItem } from '../../routes/navigation';
import { useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

type ProductStatus = 'active' | 'inactive' | 'out_of_stock' | 'low_stock';

interface Product {
  id: string;
  sku: string;
  name: string;
  barcode?: string;
  category: string;
  type: 'Standard' | 'Variant' | 'Composite' | 'Recipe';
  cost: number;
  price: number;
  stock: number;
  reorderPoint: number;
  reserved: number;
  status: ProductStatus;
  hasVariants: boolean;
  variantCount?: number;
  lastSold: string;
}

const PRODUCTS: Product[] = [
  { id: '1', sku: 'COK-001', name: 'Coca Cola 330ml Can', barcode: '6221040000001', category: 'Beverages · Soft Drinks', type: 'Standard', cost: 4.25, price: 9.0, stock: 412, reorderPoint: 96, reserved: 12, status: 'active', hasVariants: false, lastSold: '12 min ago' },
  { id: '2', sku: 'SPR-002', name: 'Sprite 330ml Can', barcode: '6221040000002', category: 'Beverages · Soft Drinks', type: 'Standard', cost: 4.25, price: 9.0, stock: 284, reorderPoint: 96, reserved: 8, status: 'active', hasVariants: false, lastSold: '27 min ago' },
  { id: '3', sku: 'WTR-003', name: 'Aquafina 500ml', barcode: '6221040000003', category: 'Beverages · Water', type: 'Standard', cost: 2.0, price: 5.5, stock: 1205, reorderPoint: 192, reserved: 34, status: 'active', hasVariants: false, lastSold: '3 min ago' },
  { id: '4', sku: 'BRG-010', name: 'Beef Burger Combo', category: 'Food · Burgers', type: 'Recipe', cost: 28.5, price: 72.0, stock: 0, reorderPoint: 30, reserved: 0, status: 'out_of_stock', hasVariants: true, variantCount: 3, lastSold: '2 hr ago' },
  { id: '5', sku: 'CHS-020', name: 'Cheddar Cheese 250g', barcode: '6221040000005', category: 'Pantry · Dairy', type: 'Standard', cost: 18.25, price: 38.5, stock: 14, reorderPoint: 24, reserved: 4, status: 'low_stock', hasVariants: false, lastSold: '1 hr ago' },
  { id: '6', sku: 'BRD-008', name: 'Sourdough Bread', barcode: '6221040000006', category: 'Bakery · Bread', type: 'Standard', cost: 8.5, price: 20.0, stock: 58, reorderPoint: 24, reserved: 2, status: 'active', hasVariants: false, lastSold: '45 min ago' },
  { id: '7', sku: 'MLK-014', name: 'Full Fat Milk 1L', barcode: '6221040000007', category: 'Pantry · Dairy', type: 'Standard', cost: 11.0, price: 22.5, stock: 0, reorderPoint: 36, reserved: 0, status: 'out_of_stock', hasVariants: false, lastSold: 'Yesterday' },
  { id: '8', sku: 'CHF-027', name: 'Nespresso Coffee Capsule Box', barcode: '6221040000008', category: 'Beverages · Coffee', type: 'Standard', cost: 132.0, price: 248.0, stock: 23, reorderPoint: 16, reserved: 0, status: 'active', hasVariants: true, variantCount: 6, lastSold: '2 hr ago' },
  { id: '9', sku: 'DSH-041', name: 'Family Pizza Box', category: 'Food · Pizza', type: 'Composite', cost: 52.0, price: 145.0, stock: 38, reorderPoint: 12, reserved: 6, status: 'active', hasVariants: true, variantCount: 4, lastSold: '18 min ago' },
  { id: '10', sku: 'OFF-055', name: 'Orange Juice 1L', barcode: '6221040000010', category: 'Beverages · Juices', type: 'Standard', cost: 12.0, price: 27.5, stock: 3, reorderPoint: 24, reserved: 0, status: 'low_stock', hasVariants: false, lastSold: '3 hr ago' },
  { id: '11', sku: 'EGG-060', name: 'Large Eggs 30-pack', barcode: '6221040000011', category: 'Pantry · Eggs', type: 'Standard', cost: 36.0, price: 68.0, stock: 0, reorderPoint: 20, reserved: 0, status: 'out_of_stock', hasVariants: false, lastSold: 'Yesterday' },
  { id: '12', sku: 'DSH-099', name: 'Caesar Salad', category: 'Food · Salads', type: 'Recipe', cost: 18.0, price: 48.0, stock: 6, reorderPoint: 8, reserved: 1, status: 'low_stock', hasVariants: false, lastSold: '1 hr ago' },
];

const CATEGORY_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All categories' },
  { value: 'bev', label: 'Beverages' },
  { value: 'food', label: 'Food' },
  { value: 'pantry', label: 'Pantry' },
  { value: 'bakery', label: 'Bakery' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'low_stock', label: 'Low stock' },
  { value: 'out_of_stock', label: 'Out of stock' },
  { value: 'inactive', label: 'Inactive' },
];

function productStatus(s: ProductStatus): { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral'; icon: any } {
  switch (s) {
    case 'active':
      return { label: 'Active', tone: 'success', icon: CheckCircle2 };
    case 'low_stock':
      return { label: 'Low stock', tone: 'warning', icon: AlertTriangle };
    case 'out_of_stock':
      return { label: 'Out of stock', tone: 'danger', icon: XCircle };
    case 'inactive':
      return { label: 'Inactive', tone: 'neutral', icon: Archive };
  }
}

export default function ProductsPage() {
  const { pathname } = useLocation();
  const nav = findNavItem(pathname);

  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const [loading] = useState(false);

  const counts = useMemo(() => {
    return {
      all: PRODUCTS.length,
      active: PRODUCTS.filter((p) => p.status === 'active').length,
      low: PRODUCTS.filter((p) => p.status === 'low_stock').length,
      oos: PRODUCTS.filter((p) => p.status === 'out_of_stock').length,
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (tab === 'active' && p.status !== 'active') return false;
      if (tab === 'low' && p.status !== 'low_stock') return false;
      if (tab === 'oos' && p.status !== 'out_of_stock') return false;
      if (category !== 'all' && !p.category.toLowerCase().includes(category)) return false;
      if (status !== 'all' && p.status !== status) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          (p.barcode ?? '').includes(q)
        );
      }
      return true;
    });
  }, [search, category, status, tab]);

  const inventoryValue = PRODUCTS.reduce((sum, p) => sum + p.cost * p.stock, 0);
  const lowStockCount = PRODUCTS.filter((p) => p.status === 'low_stock').length;
  const oosCount = PRODUCTS.filter((p) => p.status === 'out_of_stock').length;
  const margin =
    PRODUCTS.filter((p) => p.price > 0).reduce((sum, p) => sum + ((p.price - p.cost) / p.price) * 100, 0) /
    PRODUCTS.filter((p) => p.price > 0).length;

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <PageHeader
        breadcrumbs={[
          { label: 'Catalog', href: '/catalog/products' },
          { label: nav?.label ?? 'Products' },
        ]}
        title={nav?.label ?? 'Products'}
        description={nav?.description ?? 'Product master data, pricing, and availability.'}
        actions={
          <>
            <Button size="md" variant="secondary">
              <Package className="size-3.5" aria-hidden />
              Import
            </Button>
            <Link to="/catalog/products/new" className={buttonClass('primary', 'md')}>
              <PackagePlus className="size-3.5" aria-hidden />
              Add product
            </Link>
          </>
        }
      />

      {/* Catalog overview strip — always visible so the user knows the
          catalog health at a glance before touching any filter. */}
      {loading ? (
        <MetricStripSkeleton count={4} />
      ) : (
        <MetricStrip
          className="mb-4"
          items={[
            { label: 'SKUs', value: PRODUCTS.length, format: 'integer', hint: 'in catalog' },
            {
              label: 'Inventory value',
              value: inventoryValue,
              format: 'currency',
              delta: { direction: 'up', changePct: 4.2 },
            },
            {
              label: 'Low stock',
              value: lowStockCount,
              format: 'integer',
              delta: { direction: 'down', changePct: 12 },
              lowerIsBetter: true,
              href: '/inventory/stock',
            },
            {
              label: 'Out of stock',
              value: oosCount,
              format: 'integer',
              delta: { direction: 'up', changePct: 8.1 },
              lowerIsBetter: true,
              href: '/inventory/stock',
            },
            { label: 'Average margin', value: `${margin.toFixed(1)}%`, format: undefined, hint: 'across priced' },
            {
              label: 'With variants',
              value: PRODUCTS.filter((p) => p.hasVariants).length,
              format: 'integer',
            },
          ]}
        />
      )}

      <Tabs defaultValue="all" value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all" count={counts.all}>All products</TabsTrigger>
          <TabsTrigger value="active" count={counts.active}>Active</TabsTrigger>
          <TabsTrigger value="low" count={counts.low}>Low stock</TabsTrigger>
          <TabsTrigger value="oos" count={counts.oos}>Out of stock</TabsTrigger>
          <TabsTrigger value="archived">Archived</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <CatalogTableView
            loading={loading}
            data={filtered}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            status={status}
            onStatus={setStatus}
            page={page}
            onPageChange={setPage}
            pageSize={pageSize}
          />
        </TabsContent>
        <TabsContent value="active">
          <CatalogTableView
            loading={loading}
            data={filtered}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            status={status}
            onStatus={setStatus}
            page={page}
            onPageChange={setPage}
            pageSize={pageSize}
          />
        </TabsContent>
        <TabsContent value="low">
          <CatalogTableView
            loading={loading}
            data={filtered}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            status={status}
            onStatus={setStatus}
            page={page}
            onPageChange={setPage}
            pageSize={pageSize}
          />
        </TabsContent>
        <TabsContent value="oos">
          <CatalogTableView
            loading={loading}
            data={filtered}
            search={search}
            onSearch={setSearch}
            category={category}
            onCategory={setCategory}
            status={status}
            onStatus={setStatus}
            page={page}
            onPageChange={setPage}
            pageSize={pageSize}
          />
        </TabsContent>
        <TabsContent value="archived">
          <Card>
            <CardBody>
              <EmptyState
                compact
                icon={Archive}
                title="No archived products"
                description="Archived products will appear here."
              />
            </CardBody>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface TableViewProps {
  loading: boolean;
  data: Product[];
  search: string;
  onSearch: (v: string) => void;
  category: string;
  onCategory: (v: string) => void;
  status: string;
  onStatus: (v: string) => void;
  page: number;
  onPageChange: (p: number) => void;
  pageSize: number;
}

function CatalogTableView({
  loading,
  data,
  search,
  onSearch,
  category,
  onCategory,
  status,
  onStatus,
  page,
  onPageChange,
  pageSize,
}: TableViewProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  if (loading) {
    return (
      <div className="rounded-[6px] border border-line bg-surface">
        <div className="px-3 py-3">
          <div className="flex gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-7 w-36 rounded-[4px] bg-sunken" />
            ))}
          </div>
        </div>
        <DataTableSkeleton rows={10} cols={8} />
      </div>
    );
  }

  return (
    <>
      <DataTableToolbar
        searchPlaceholder="Search by name, SKU, or barcode..."
        searchValue={search}
        onSearchChange={onSearch}
        filters={[
          { key: 'cat', label: 'Category', options: CATEGORY_OPTIONS, value: category, onValueChange: onCategory },
          { key: 'st', label: 'Status', options: STATUS_OPTIONS, value: status, onValueChange: onStatus },
        ]}
        selectedCount={selected.size}
        totalCount={data.length}
        rightActions={
          <Link to="/catalog/products/new" className={buttonClass('primary', 'sm')}>
            <PackagePlus className="size-3" aria-hidden />
            New
          </Link>
        }
      />

      <Table minWidth="1080px">
        <THead>
          <Tr interactive={false} className="bg-sunken">
            <Th style={{ width: 36 }} className="w-9 px-3" />
            <Th sortable>Product</Th>
            <Th>Type</Th>
            <Th>Category</Th>
            <Th align="right">Cost</Th>
            <Th align="right">Price</Th>
            <Th align="right">Margin</Th>
            <Th align="right">Stock</Th>
            <Th>Status</Th>
            <Th style={{ width: 120 }} className="w-[120px]">Last sold</Th>
            <Th style={{ width: 40 }} />
          </Tr>
        </THead>
        <TBody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={11}>
                <EmptyState
                  compact
                  icon={Package}
                  title="No products match the current filters"
                  description="Try clearing the search or filters."
                />
              </td>
            </tr>
          ) : (
            data.map((p) => {
              const st = productStatus(p.status);
              const Icon = st.icon;
              const rowSelected = selected.has(p.id);
              const stockPct = p.reorderPoint > 0 ? Math.min(100, (p.stock / (p.reorderPoint * 2)) * 100) : 0;
              return (
                <Tr key={p.id} className="group" interactive>
                  <Td className="py-2">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded-[3px] border-line text-accent focus:ring-accent/30"
                      checked={rowSelected}
                      onChange={() => {
                        const s = new Set(selected);
                        if (s.has(p.id)) s.delete(p.id);
                        else s.add(p.id);
                        setSelected(s);
                      }}
                      aria-label={`Select ${p.name}`}
                    />
                  </Td>
                  <Td className="py-2">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] border border-line bg-sunken text-ink-secondary">
                        <Box className="size-3.5" aria-hidden />
                      </span>
                      <div className="min-w-0">
                        <Link
                          to={`/catalog/products/${p.id}`}
                          className="block truncate text-[13px] font-medium text-ink hover:text-accent transition-colors duration-100"
                        >
                          {p.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-muted">
                          <span className="font-mono tnum">{p.sku}</span>
                          {p.barcode ? <span className="font-mono tnum">· {p.barcode}</span> : null}
                          {p.hasVariants ? (
                            <DeltaBadgeInline tone="neutral">
                              <Tag className="size-2.5" aria-hidden />
                              {p.variantCount} variants
                            </DeltaBadgeInline>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </Td>
                  <Td className="py-2">
                    <span className="text-[12px] text-ink-secondary">{p.type}</span>
                  </Td>
                  <Td className="py-2">
                    <span className="text-[12px] text-ink-secondary">{p.category}</span>
                  </Td>
                  <Td className="py-2" align="right">
                    <span className="tnum text-[12px] text-ink-secondary">EGP {p.cost.toFixed(2)}</span>
                  </Td>
                  <Td className="py-2" align="right">
                    <span className="tnum text-[13px] font-medium text-ink">EGP {p.price.toFixed(2)}</span>
                  </Td>
                  <Td className="py-2" align="right">
                    {p.price > 0 ? (
                      <span className="tnum text-[12px] text-success font-medium">
                        {(((p.price - p.cost) / p.price) * 100).toFixed(1)}%
                      </span>
                    ) : (
                      <span className="text-[12px] text-ink-muted">—</span>
                    )}
                  </Td>
                  <Td className="py-2" align="right">
                    <div className="inline-flex flex-col items-end gap-1">
                      <div className="flex items-baseline gap-1">
                        <span className={cn('tnum text-[13px] font-medium', p.stock === 0 ? 'text-danger' : p.stock <= p.reorderPoint ? 'text-warning' : 'text-ink')}>
                          {p.stock}
                        </span>
                        {p.reserved > 0 ? (
                          <span className="tnum text-[11px] text-ink-muted">+{p.reserved}</span>
                        ) : null}
                      </div>
                      {/* Tiny reorder-point bar — single-px height; uses the full
                          cell width so alignment is consistent across rows. */}
                      <div className="h-[2px] w-20 rounded-full bg-sunken overflow-hidden" aria-hidden>
                        <div
                          className={cn(
                            'h-full rounded-full transition-[width] duration-200',
                            p.stock === 0
                              ? 'bg-danger'
                              : p.stock <= p.reorderPoint
                              ? 'bg-warning'
                              : 'bg-success',
                          )}
                          style={{ width: `${stockPct}%` }}
                        />
                      </div>
                    </div>
                  </Td>
                  <Td className="py-2">
                    <Badge tone={st.tone}>
                      <Icon className="size-3" aria-hidden />
                      {st.label}
                    </Badge>
                  </Td>
                  <Td className="py-2">
                    <span className="text-[11px] text-ink-muted">{p.lastSold}</span>
                  </Td>
                  <Td className="py-2">
                    <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-100 group-hover:opacity-100">
                      <Link
                        to={`/catalog/products/${p.id}/edit`}
                        aria-label={`Edit ${p.name}`}
                        className={buttonClass('ghost', 'icon-sm', 'text-ink-muted hover:text-ink')}
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </Link>
                      <button
                        type="button"
                        aria-label={`More actions for ${p.name}`}
                        className={buttonClass('ghost', 'icon-sm', 'text-ink-muted hover:text-ink')}
                      >
                        <MoreHorizontal className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  </Td>
                </Tr>
              );
            })
          )}
        </TBody>
      </Table>

      <DataTablePagination
        page={page}
        pageSize={pageSize}
        totalCount={data.length}
        onPageChange={onPageChange}
      />
    </>
  );
}

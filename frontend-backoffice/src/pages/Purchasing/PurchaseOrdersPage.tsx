import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Plus,
  Truck,
  PackageCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  ChevronRight,
  Download,
  MoreHorizontal,
  Eye,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button, buttonClass } from '../../components/ui/Button';
import { MetricStrip, MetricStripSkeleton } from '../../components/ui/MetricStrip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { Badge } from '../../components/ui/Badge';
import { TBody, Td, Th, THead, Tr, Table } from '../../components/ui/Table';
import { DataTableToolbar, DataTablePagination } from '../../components/ui/DataTable';
import { findNavItem } from '../../routes/navigation';
import { useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

type POStatus = 'draft' | 'pending_approval' | 'approved' | 'ordered' | 'partially_received' | 'received' | 'cancelled';

interface PurchaseOrder {
  id: string;
  number: string;
  supplier: string;
  supplierCode: string;
  createdAt: string;
  expectedDate: string;
  createdBy: string;
  total: number;
  lines: number;
  orderedQty: number;
  receivedQty: number;
  status: POStatus;
  branch: string;
}

const POS: PurchaseOrder[] = [
  { id: 'po1', number: 'PO-10482', supplier: 'Coca-Cola Beverages', supplierCode: 'SUP-CCB-01', createdAt: 'Today · 08:12', expectedDate: 'Tomorrow', createdBy: 'Ahmed H.', total: 24820.5, lines: 8, orderedQty: 1200, receivedQty: 0, status: 'ordered', branch: 'All branches' },
  { id: 'po2', number: 'PO-10481', supplier: 'Nestlé Foods', supplierCode: 'SUP-NES-12', createdAt: 'Today · 07:44', expectedDate: 'Sep 13', createdBy: 'Mariam S.', total: 42108.0, lines: 14, orderedQty: 840, receivedQty: 320, status: 'partially_received', branch: 'Main warehouse' },
  { id: 'po3', number: 'PO-10480', supplier: 'Pepsico Egypt', supplierCode: 'SUP-PEP-08', createdAt: 'Yesterday', expectedDate: 'Today', createdBy: 'Ahmed H.', total: 18250.75, lines: 6, orderedQty: 500, receivedQty: 0, status: 'pending_approval', branch: 'Main warehouse' },
  { id: 'po4', number: 'PO-10479', supplier: 'Local Bakery Supply', supplierCode: 'SUP-LBS-44', createdAt: 'Yesterday', expectedDate: 'Sep 12', createdBy: 'Khalid M.', total: 6420.0, lines: 4, orderedQty: 220, receivedQty: 220, status: 'received', branch: 'Main warehouse' },
  { id: 'po5', number: 'PO-10478', supplier: 'Dairy Partners', supplierCode: 'SUP-DPT-22', createdAt: 'Sep 9', expectedDate: 'Sep 11', createdBy: 'Mariam S.', total: 31600.0, lines: 11, orderedQty: 780, receivedQty: 0, status: 'approved', branch: 'All branches' },
  { id: 'po6', number: 'PO-10477', supplier: 'Unilever Home', supplierCode: 'SUP-UHL-03', createdAt: 'Sep 9', expectedDate: 'Sep 14', createdBy: 'Ahmed H.', total: 12340.5, lines: 7, orderedQty: 320, receivedQty: 0, status: 'draft', branch: 'Downtown' },
  { id: 'po7', number: 'PO-10476', supplier: 'Meat Masters Co', supplierCode: 'SUP-MMC-18', createdAt: 'Sep 8', expectedDate: 'Sep 10', createdBy: 'Khalid M.', total: 88400.0, lines: 5, orderedQty: 440, receivedQty: 0, status: 'cancelled', branch: 'Cold storage' },
  { id: 'po8', number: 'PO-10475', supplier: 'Seafood Express', supplierCode: 'SUP-SFE-31', createdAt: 'Sep 8', expectedDate: 'Sep 10', createdBy: 'Mariam S.', total: 14280.0, lines: 6, orderedQty: 180, receivedQty: 180, status: 'received', branch: 'Cold storage' },
];

const STATUS_FLOW: POStatus[] = ['draft', 'pending_approval', 'approved', 'ordered', 'partially_received', 'received'];

const STATUS_META: Record<POStatus, { label: string; tone: 'neutral' | 'warning' | 'accent' | 'success' | 'danger'; icon: any }> = {
  draft: { label: 'Draft', tone: 'neutral', icon: FileText },
  pending_approval: { label: 'Pending approval', tone: 'warning', icon: Clock },
  approved: { label: 'Approved', tone: 'accent', icon: FileCheck },
  ordered: { label: 'Ordered', tone: 'accent', icon: Truck },
  partially_received: { label: 'Partially received', tone: 'warning', icon: PackageCheck },
  received: { label: 'Received', tone: 'success', icon: CheckCircle2 },
  cancelled: { label: 'Cancelled', tone: 'danger', icon: XCircle },
};

export default function PurchaseOrdersPage() {
  const { pathname } = useLocation();
  const nav = findNavItem(pathname);
  const [loading] = useState(false);
  const [tab, setTab] = useState('all');

  const counts = useMemo(() => {
    return {
      all: POS.length,
      pending: POS.filter((p) => p.status === 'pending_approval').length,
      open: POS.filter((p) => ['approved', 'ordered', 'partially_received'].includes(p.status)).length,
      received: POS.filter((p) => p.status === 'received').length,
      draft: POS.filter((p) => p.status === 'draft').length,
      cancelled: POS.filter((p) => p.status === 'cancelled').length,
    };
  }, []);

  const totalOpen = POS.filter((p) => ['approved', 'ordered', 'partially_received'].includes(p.status)).reduce((s, p) => s + p.total, 0);
  const awaiting = POS.filter((p) => p.status === 'pending_approval').reduce((s, p) => s + p.total, 0);
  const thisMonth = POS.filter((p) => p.status === 'received').reduce((s, p) => s + p.total, 0);

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <PageHeader
        breadcrumbs={[{ label: 'Purchasing', href: '/purchasing/orders' }, { label: nav?.label ?? 'Purchase Orders' }]}
        title={nav?.label ?? 'Purchase orders'}
        description={nav?.description ?? 'Raise, approve, and track supplier orders.'}
        actions={
          <>
            <Button size="md" variant="secondary">
              <Download className="size-3.5" /> Export
            </Button>
            <Link to="/purchasing/orders/new" className={buttonClass('primary', 'md')}>
              <Plus className="size-3.5" />
              New purchase order
            </Link>
          </>
        }
      />

      {loading ? (
        <MetricStripSkeleton count={5} />
      ) : (
        <MetricStrip
          className="mb-4"
          items={[
            { label: 'Pending approval', value: counts.pending, format: 'integer', delta: { direction: 'up', changePct: 1 }, lowerIsBetter: true },
            { label: 'Open value', value: totalOpen, format: 'currency' },
            { label: 'Awaiting receipt', value: awaiting, format: 'currency' },
            { label: 'Received this month', value: thisMonth, format: 'currency', delta: { direction: 'up', changePct: 9.4 } },
            { label: 'Active suppliers', value: new Set(POS.map((p) => p.supplier)).size, format: 'integer' },
          ]}
        />
      )}

      <Tabs defaultValue="all" value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all" count={counts.all}>All orders</TabsTrigger>
          <TabsTrigger value="approval" count={counts.pending}>Awaiting approval</TabsTrigger>
          <TabsTrigger value="open" count={counts.open}>In progress</TabsTrigger>
          <TabsTrigger value="received" count={counts.received}>Received</TabsTrigger>
          <TabsTrigger value="draft" count={counts.draft}>Drafts</TabsTrigger>
          <TabsTrigger value="cancelled" count={counts.cancelled}>Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <POListTable statusFilter={tab} />
        </TabsContent>
        <TabsContent value="approval">
          <POListTable statusFilter="pending_approval" />
        </TabsContent>
        <TabsContent value="open">
          <POListTable statusFilter="open" />
        </TabsContent>
        <TabsContent value="received">
          <POListTable statusFilter="received" />
        </TabsContent>
        <TabsContent value="draft">
          <POListTable statusFilter="draft" />
        </TabsContent>
        <TabsContent value="cancelled">
          <POListTable statusFilter="cancelled" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function POListTable({ statusFilter }: { statusFilter: string }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const supplierOptions = [
    { value: 'all', label: 'All suppliers' },
    ...Array.from(new Set(POS.map((p) => p.supplier))).map((s) => ({ value: s, label: s })),
  ];
  const [supplier, setSupplier] = useState('all');

  const filtered = POS.filter((p) => {
    const needle = q.trim().toLowerCase();
    if (needle && !(`${p.number} ${p.supplier}`.toLowerCase().includes(needle))) return false;
    if (supplier !== 'all' && p.supplier !== supplier) return false;
    if (statusFilter === 'all') return true;
    if (statusFilter === 'open') return ['approved', 'ordered', 'partially_received'].includes(p.status);
    return p.status === statusFilter;
  });

  return (
    <>
      <DataTableToolbar
        searchPlaceholder="Search PO number or supplier..."
        searchValue={q}
        onSearchChange={setQ}
        filters={[{ key: 'sup', label: 'Supplier', options: supplierOptions, value: supplier, onValueChange: setSupplier }]}
        selectedCount={selected.size}
        totalCount={filtered.length}
        rightActions={
          <Link to="/purchasing/orders/new" className={buttonClass('primary', 'sm')}>
            <Plus className="size-3" /> New
          </Link>
        }
      />

      <div className="border border-t-0 border-line bg-surface">
        <Table minWidth="1120px">
          <THead>
            <Tr interactive={false} className="bg-sunken">
              <Th style={{ width: 36 }} />
              <Th sortable>PO</Th>
              <Th>Supplier</Th>
              <Th>Status</Th>
              <Th>Progress</Th>
              <Th>Expected</Th>
              <Th align="right">Lines</Th>
              <Th align="right">Qty · recv / ord</Th>
              <Th align="right">Total</Th>
              <Th>Created by</Th>
              <Th style={{ width: 40 }} />
            </Tr>
          </THead>
          <TBody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={11}>
                  <EmptyStateLocal />
                </td>
              </tr>
            ) : (
              filtered.map((po) => {
                const meta = STATUS_META[po.status];
                const Icon = meta.icon;
                const rowSelected = selected.has(po.id);
                const recvPct = po.orderedQty > 0 ? (po.receivedQty / po.orderedQty) * 100 : 0;
                const flowStep = STATUS_FLOW.indexOf(po.status);
                return (
                  <Tr key={po.id} className="group" interactive>
                    <Td className="py-2">
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 rounded-[3px] border-line text-accent"
                        checked={rowSelected}
                        onChange={() => {
                          const s = new Set(selected);
                          s.has(po.id) ? s.delete(po.id) : s.add(po.id);
                          setSelected(s);
                        }}
                      />
                    </Td>
                    <Td className="py-2">
                      <div className="min-w-0">
                        <Link
                          to={`/purchasing/orders/${po.id}`}
                          className="block truncate font-mono tnum text-[13px] font-medium text-ink hover:text-accent transition-colors duration-100"
                        >
                          {po.number}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-muted">
                          <span>{po.createdAt}</span>
                          <span>·</span>
                          <span>{po.branch}</span>
                        </div>
                      </div>
                    </Td>
                    <Td className="py-2">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-medium text-ink">{po.supplier}</p>
                        <p className="font-mono tnum text-[11px] text-ink-muted">{po.supplierCode}</p>
                      </div>
                    </Td>
                    <Td className="py-2">
                      <Badge tone={meta.tone}>
                        <Icon className="size-3" />
                        {meta.label}
                      </Badge>
                    </Td>
                    <Td className="py-2">
                      <WorkflowProgress status={po.status} flowStep={flowStep} />
                    </Td>
                    <Td className="py-2">
                      <span className="text-[12px] text-ink-secondary">{po.expectedDate}</span>
                    </Td>
                    <Td className="py-2" align="right">
                      <span className="tnum text-[12px] text-ink-secondary">{po.lines}</span>
                    </Td>
                    <Td className="py-2" align="right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className="tnum text-[12px] font-medium text-ink">
                          <span className="text-success">{po.receivedQty}</span>
                          <span className="text-ink-muted"> / </span>
                          <span className="text-ink-secondary">{po.orderedQty}</span>
                        </span>
                        <div className="h-[2px] w-24 overflow-hidden rounded-full bg-sunken">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              recvPct === 100 ? 'bg-success' : recvPct > 0 ? 'bg-warning' : 'bg-accent/70',
                            )}
                            style={{ width: `${recvPct}%` }}
                          />
                        </div>
                      </div>
                    </Td>
                    <Td className="py-2" align="right">
                      <span className="tnum text-[13px] font-medium text-ink">
                        EGP {po.total.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </span>
                    </Td>
                    <Td className="py-2">
                      <span className="text-[12px] text-ink-secondary">{po.createdBy}</span>
                    </Td>
                    <Td className="py-2">
                      <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-100 group-hover:opacity-100">
                        <Link
                          to={`/purchasing/orders/${po.id}`}
                          aria-label={`View ${po.number}`}
                          className={buttonClass('ghost', 'icon-sm', 'text-ink-muted hover:text-ink')}
                        >
                          <Eye className="size-3.5" />
                        </Link>
                        <button
                          type="button"
                          aria-label={`More actions for ${po.number}`}
                          className={buttonClass('ghost', 'icon-sm', 'text-ink-muted hover:text-ink')}
                        >
                          <MoreHorizontal className="size-3.5" />
                        </button>
                      </div>
                    </Td>
                  </Tr>
                );
              })
            )}
          </TBody>
        </Table>
      </div>

      <DataTablePagination page={page} pageSize={20} totalCount={filtered.length} onPageChange={setPage} />
    </>
  );
}

function WorkflowProgress({ status, flowStep }: { status: POStatus; flowStep: number }) {
  if (status === 'cancelled') {
    return (
      <div className="flex items-center gap-1.5">
        <AlertCircle className="size-3 text-danger" />
        <span className="text-[11px] text-danger font-medium">Cancelled</span>
      </div>
    );
  }
  return (
    <ol className="flex items-center gap-0.5" aria-label={`Order is ${STATUS_META[status].label}`}>
      {STATUS_FLOW.map((st, i) => {
        const active = i <= flowStep;
        const isCurrent = i === flowStep;
        return (
          <li key={st} className="flex items-center">
            <span
              className={cn(
                'h-1.5 w-8 rounded-sm transition-colors duration-150',
                active ? 'bg-success' : 'bg-sunken',
                isCurrent && 'ring-1 ring-inset ring-accent/60',
              )}
              aria-label={STATUS_META[st].label + (active ? ' complete' : '')}
            />
            {i < STATUS_FLOW.length - 1 ? <ChevronRight className="size-2 text-line-strong mx-0.5" /> : null}
          </li>
        );
      })}
    </ol>
  );
}

function EmptyStateLocal() {
  return (
    <div className="px-6 py-10 text-center">
      <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-[4px] bg-sunken text-ink-muted">
        <FileText className="size-4" />
      </div>
      <p className="text-sm font-medium text-ink">No purchase orders match the current view</p>
      <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink-muted">
        Raise a new purchase order to start tracking supplier receipts and approvals.
      </p>
      <Link to="/purchasing/orders/new" className={buttonClass('primary', 'sm', 'mt-4 inline-flex')}>
        <Plus className="size-3" /> New purchase order
      </Link>
    </div>
  );
}

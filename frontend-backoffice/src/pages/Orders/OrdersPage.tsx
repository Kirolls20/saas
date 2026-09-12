import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ReceiptText,
  CreditCard,
  Download,
  MoreHorizontal,
  Eye,
  Undo2,
  Printer,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button, buttonClass } from '../../components/ui/Button';
import { MetricStrip, MetricStripSkeleton } from '../../components/ui/MetricStrip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { Badge } from '../../components/ui/Badge';
import { TBody, Td, Th, THead, Tr, Table } from '../../components/ui/Table';
import { DataTableToolbar, DataTablePagination } from '../../components/ui/DataTable';
import { DeltaBadgeInline } from '../../components/ui/MetricStrip';
import { findNavItem } from '../../routes/navigation';
import { useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

type OrderStatus = 'completed' | 'pending' | 'refunded' | 'cancelled';
type Channel = 'pos' | 'online' | 'delivery' | 'phone';
type PaymentMethod = 'cash' | 'card' | 'wallet' | 'on_account';

interface Order {
  id: string;
  number: string;
  date: string;
  branch: string;
  customer?: string;
  cashier: string;
  items: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: OrderStatus;
  channel: Channel;
  paymentMethod: PaymentMethod;
  paid: number;
  due: number;
}

const ORDERS: Order[] = [
  { id: 'o1', number: 'INV-00912', date: 'Today · 13:08', branch: 'Main branch', customer: 'Walk-in', cashier: 'Fatima', items: 4, subtotal: 48.5, discount: 0, tax: 5.82, total: 54.32, status: 'completed', channel: 'pos', paymentMethod: 'cash', paid: 54.32, due: 0 },
  { id: 'o2', number: 'INV-00911', date: 'Today · 12:55', branch: 'Downtown', customer: 'Omar A.', cashier: 'Kareem', items: 2, subtotal: 320.0, discount: 16, tax: 36.48, total: 340.48, status: 'completed', channel: 'pos', paymentMethod: 'card', paid: 340.48, due: 0 },
  { id: 'o3', number: 'INV-00910', date: 'Today · 12:40', branch: 'Main branch', customer: 'Talabat #88412', cashier: 'System', items: 7, subtotal: 412.5, discount: 0, tax: 49.5, total: 462.0, status: 'pending', channel: 'delivery', paymentMethod: 'on_account', paid: 0, due: 462.0 },
  { id: 'o4', number: 'INV-00909', date: 'Today · 12:22', branch: 'Airport', customer: 'Walk-in', cashier: 'Nour', items: 1, subtotal: 145.0, discount: 7.25, tax: 16.53, total: 154.28, status: 'completed', channel: 'pos', paymentMethod: 'card', paid: 154.28, due: 0 },
  { id: 'o5', number: 'INV-00908', date: 'Yesterday · 22:10', branch: 'Downtown', customer: 'Mariam S.', cashier: 'Kareem', items: 3, subtotal: 264.0, discount: 0, tax: 31.68, total: 295.68, status: 'completed', channel: 'pos', paymentMethod: 'wallet', paid: 295.68, due: 0 },
  { id: 'o6', number: 'INV-00907', date: 'Yesterday · 21:48', branch: 'Main branch', customer: 'Walk-in', cashier: 'Ahmed', items: 2, subtotal: 62.0, discount: 0, tax: 7.44, total: 69.44, status: 'refunded', channel: 'pos', paymentMethod: 'cash', paid: 69.44, due: -69.44 },
  { id: 'o7', number: 'INV-00906', date: 'Yesterday · 20:32', branch: 'Main branch', customer: 'Instashop #12883', cashier: 'System', items: 5, subtotal: 386.75, discount: 19.34, tax: 44.09, total: 411.5, status: 'completed', channel: 'online', paymentMethod: 'card', paid: 411.5, due: 0 },
  { id: 'o8', number: 'INV-00905', date: 'Yesterday · 19:08', branch: 'Downtown', customer: 'Walk-in', cashier: 'Sara', items: 9, subtotal: 1128.25, discount: 56.41, tax: 128.62, total: 1200.46, status: 'completed', channel: 'pos', paymentMethod: 'card', paid: 1200.46, due: 0 },
  { id: 'o9', number: 'INV-00904', date: 'Yesterday · 18:22', branch: 'Airport', customer: 'Walk-in', cashier: 'Nour', items: 2, subtotal: 88.0, discount: 0, tax: 10.56, total: 98.56, status: 'cancelled', channel: 'pos', paymentMethod: 'cash', paid: 0, due: 0 },
];

const STATUS_META: Record<OrderStatus, { label: string; tone: 'success' | 'warning' | 'accent' | 'danger' }> = {
  completed: { label: 'Completed', tone: 'success' },
  pending: { label: 'Pending', tone: 'warning' },
  refunded: { label: 'Refunded', tone: 'accent' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
};

const CHANNEL_META: Record<Channel, { label: string }> = {
  pos: { label: 'POS' },
  online: { label: 'Online' },
  delivery: { label: 'Delivery' },
  phone: { label: 'Phone' },
};

const PAYMENT_META: Record<PaymentMethod, { label: string; short: string }> = {
  cash: { label: 'Cash', short: 'CASH' },
  card: { label: 'Card', short: 'CARD' },
  wallet: { label: 'Wallet', short: 'WLT' },
  on_account: { label: 'On account', short: 'ACC' },
};

export default function OrdersPage() {
  const { pathname } = useLocation();
  const nav = findNavItem(pathname);
  const [loading] = useState(false);
  const [tab, setTab] = useState('all');

  const counts = useMemo(() => {
    return {
      all: ORDERS.length,
      completed: ORDERS.filter((o) => o.status === 'completed').length,
      pending: ORDERS.filter((o) => o.status === 'pending').length,
      refunded: ORDERS.filter((o) => o.status === 'refunded').length,
      cancelled: ORDERS.filter((o) => o.status === 'cancelled').length,
    };
  }, []);

  const revenue = ORDERS.filter((o) => o.status === 'completed').reduce((s, o) => s + o.total, 0);
  const aov = revenue / Math.max(1, ORDERS.filter((o) => o.status === 'completed').length);
  const pendingAmt = ORDERS.filter((o) => o.status === 'pending').reduce((s, o) => s + o.due, 0);
  const refundedAmt = ORDERS.filter((o) => o.status === 'refunded').reduce((s, o) => s + Math.abs(o.due), 0);

  return (
    <div className="mx-auto w-full max-w-[1600px]">
      <PageHeader
        breadcrumbs={[{ label: 'Sales', href: '/orders' }, { label: nav?.label ?? 'Orders' }]}
        title={nav?.label ?? 'Orders'}
        description={nav?.description ?? 'Order queue, fulfilment status, and open tickets.'}
        actions={
          <>
            <Button size="md" variant="secondary">
              <Printer className="size-3.5" />
              Print pick list
            </Button>
            <Button size="md" variant="secondary">
              <Download className="size-3.5" />
              Export
            </Button>
            <Link to="/sales/new" className={buttonClass('primary', 'md')}>
              <ReceiptText className="size-3.5" />
              New order
            </Link>
          </>
        }
      />

      {loading ? (
        <MetricStripSkeleton count={6} />
      ) : (
        <MetricStrip
          className="mb-4"
          items={[
            { label: 'Orders', value: ORDERS.length, format: 'integer', delta: { direction: 'up', changePct: 7.2 } },
            { label: 'Revenue', value: revenue, format: 'currency', delta: { direction: 'up', changePct: 11.4 } },
            { label: 'AOV', value: aov, format: 'currency', delta: { direction: 'up', changePct: 3.9 } },
            { label: 'Items sold', value: ORDERS.reduce((s, o) => s + o.items, 0), format: 'integer' },
            { label: 'Pending', value: counts.pending, format: 'integer', hint: `EGP ${pendingAmt.toFixed(0)}` },
            { label: 'Refunded', value: refundedAmt, format: 'currency', delta: { direction: 'down', changePct: 18 }, lowerIsBetter: true },
          ]}
        />
      )}

      <Tabs defaultValue="all" value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all" count={counts.all}>All orders</TabsTrigger>
          <TabsTrigger value="completed" count={counts.completed}>Completed</TabsTrigger>
          <TabsTrigger value="pending" count={counts.pending}>Pending</TabsTrigger>
          <TabsTrigger value="refunded" count={counts.refunded}>Refunded</TabsTrigger>
          <TabsTrigger value="cancelled" count={counts.cancelled}>Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <OrdersTableView statusFilter={tab} />
        </TabsContent>
        <TabsContent value="completed">
          <OrdersTableView statusFilter="completed" />
        </TabsContent>
        <TabsContent value="pending">
          <OrdersTableView statusFilter="pending" />
        </TabsContent>
        <TabsContent value="refunded">
          <OrdersTableView statusFilter="refunded" />
        </TabsContent>
        <TabsContent value="cancelled">
          <OrdersTableView statusFilter="cancelled" />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function OrdersTableView({ statusFilter }: { statusFilter: string }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const channelOptions: { value: string; label: string }[] = [
    { value: 'all', label: 'All channels' },
    { value: 'pos', label: 'POS' },
    { value: 'online', label: 'Online' },
    { value: 'delivery', label: 'Delivery' },
  ];
  const payOptions: { value: string; label: string }[] = [
    { value: 'all', label: 'All payments' },
    { value: 'cash', label: 'Cash' },
    { value: 'card', label: 'Card' },
    { value: 'wallet', label: 'Wallet' },
    { value: 'on_account', label: 'On account' },
  ];
  const [ch, setCh] = useState('all');
  const [pm, setPm] = useState('all');

  const filtered = ORDERS.filter((o) => {
    const needle = q.trim().toLowerCase();
    if (needle && !(`${o.number} ${o.customer ?? ''}`.toLowerCase().includes(needle))) return false;
    if (ch !== 'all' && o.channel !== ch) return false;
    if (pm !== 'all' && o.paymentMethod !== pm) return false;
    if (statusFilter === 'all') return true;
    return o.status === statusFilter;
  });

  return (
    <>
      <DataTableToolbar
        searchPlaceholder="Search by order number, customer..."
        searchValue={q}
        onSearchChange={setQ}
        filters={[
          { key: 'ch', label: 'Channel', options: channelOptions, value: ch, onValueChange: setCh },
          { key: 'pm', label: 'Payment', options: payOptions, value: pm, onValueChange: setPm },
        ]}
        selectedCount={selected.size}
        totalCount={filtered.length}
        rightActions={
          <Link to="/sales/new" className={buttonClass('primary', 'sm')}>
            <ReceiptText className="size-3" /> New
          </Link>
        }
      />

      <div className="border border-t-0 border-line bg-surface">
        <Table minWidth="1240px">
          <THead>
            <Tr interactive={false} className="bg-sunken">
              <Th style={{ width: 36 }} />
              <Th sortable>Order</Th>
              <Th>Customer</Th>
              <Th>Branch</Th>
              <Th>Channel</Th>
              <Th align="right">Items</Th>
              <Th align="right">Subtotal</Th>
              <Th align="right">Discount</Th>
              <Th align="right">Tax</Th>
              <Th align="right">Total</Th>
              <Th>Payment</Th>
              <Th>Status</Th>
              <Th style={{ width: 40 }} />
            </Tr>
          </THead>
          <TBody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={13}>
                  <div className="px-6 py-10 text-center">
                    <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-[4px] bg-sunken text-ink-muted">
                      <ReceiptText className="size-4" />
                    </div>
                    <p className="text-sm font-medium text-ink">No orders match the current filters</p>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((o) => {
                const st = STATUS_META[o.status];
                const ch2 = CHANNEL_META[o.channel];
                const pay = PAYMENT_META[o.paymentMethod];
                const rowSel = selected.has(o.id);
                const hasBalance = o.due !== 0 && o.status !== 'cancelled';
                return (
                  <Tr key={o.id} className="group" interactive>
                    <Td className="py-2">
                      <input
                        type="checkbox"
                        className="h-3.5 w-3.5 rounded-[3px] border-line text-accent"
                        checked={rowSel}
                        onChange={() => {
                          const s = new Set(selected);
                          s.has(o.id) ? s.delete(o.id) : s.add(o.id);
                          setSelected(s);
                        }}
                      />
                    </Td>
                    <Td className="py-2">
                      <div className="min-w-0">
                        <Link
                          to={`/orders/${o.id}`}
                          className="block truncate font-mono tnum text-[13px] font-medium text-ink hover:text-accent"
                        >
                          {o.number}
                        </Link>
                        <p className="text-[11px] text-ink-muted">{o.date}</p>
                        <p className="text-[11px] text-ink-muted">
                          {o.cashier}
                        </p>
                      </div>
                    </Td>
                    <Td className="py-2">
                      <div className="min-w-0">
                        <p className={cn('truncate text-[13px] font-medium', o.customer === 'Walk-in' ? 'text-ink-secondary' : 'text-ink')}>
                          {o.customer}
                        </p>
                      </div>
                    </Td>
                    <Td className="py-2">
                      <span className="text-[12px] text-ink-secondary">{o.branch}</span>
                    </Td>
                    <Td className="py-2">
                      <DeltaBadgeInline tone="neutral">{ch2.label}</DeltaBadgeInline>
                    </Td>
                    <Td className="py-2" align="right">
                      <span className="tnum text-[12px] text-ink-secondary">{o.items}</span>
                    </Td>
                    <Td className="py-2" align="right">
                      <span className="tnum text-[12px] text-ink-secondary">EGP {o.subtotal.toFixed(2)}</span>
                    </Td>
                    <Td className="py-2" align="right">
                      <span className={cn('tnum text-[12px]', o.discount > 0 ? 'text-accent' : 'text-ink-muted')}>
                        {o.discount > 0 ? `-EGP ${o.discount.toFixed(2)}` : '—'}
                      </span>
                    </Td>
                    <Td className="py-2" align="right">
                      <span className="tnum text-[12px] text-ink-secondary">EGP {o.tax.toFixed(2)}</span>
                    </Td>
                    <Td className="py-2" align="right">
                      <div className="flex flex-col items-end">
                        <span className={cn('tnum text-[13px] font-semibold tracking-[-0.01em]', o.status === 'refunded' ? 'text-accent' : 'text-ink')}>
                          EGP {o.total.toFixed(2)}
                        </span>
                        {hasBalance ? (
                          <span className={cn(
                            'tnum text-[11px] font-medium',
                            o.due > 0 ? 'text-warning' : 'text-accent',
                          )}>
                            {o.due > 0 ? (
                              <AlertTriangle className="size-2.5 inline mr-0.5 align-text-bottom" />
                            ) : null}
                            {o.due > 0 ? 'EGP ' : '−EGP '}{Math.abs(o.due).toFixed(2)}
                            <span className="text-ink-muted font-normal"> {o.due > 0 ? 'due' : 'refunded'}</span>
                          </span>
                        ) : null}
                      </div>
                    </Td>
                    <Td className="py-2">
                      <span className="inline-flex items-center gap-1.5">
                        <CreditCard className="size-3 text-ink-muted" />
                        <span className="text-[12px] text-ink-secondary">{pay.label}</span>
                      </span>
                    </Td>
                    <Td className="py-2">
                      <Badge tone={st.tone}>
                        {st.label}
                      </Badge>
                    </Td>
                    <Td className="py-2">
                      <div className="flex items-center gap-0.5 opacity-0 transition-opacity duration-100 group-hover:opacity-100">
                        <Link
                          to={`/orders/${o.id}`}
                          aria-label={`View ${o.number}`}
                          className={buttonClass('ghost', 'icon-sm', 'text-ink-muted hover:text-ink')}
                        >
                          <Eye className="size-3.5" />
                        </Link>
                        {o.status === 'completed' ? (
                          <button
                            type="button"
                            aria-label={`Refund ${o.number}`}
                            className={buttonClass('ghost', 'icon-sm', 'text-ink-muted hover:text-accent')}
                          >
                            <Undo2 className="size-3.5" />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          aria-label={`More actions for ${o.number}`}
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

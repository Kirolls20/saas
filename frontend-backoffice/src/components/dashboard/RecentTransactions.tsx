import { Link } from 'react-router-dom';
import type { Transaction } from '../../types/dashboard';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { Skeleton } from '../ui/Skeleton';
import { StatusBadge } from '../ui/Badge';
import { Table, TBody, Td, Th, THead, Tr } from '../ui/Table';

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  return (
    <div>
      <Table minWidth="680px" ariaLabel="Recent transactions">
        <THead>
          <tr>
            <Th>Order</Th>
            <Th>Customer</Th>
            <Th>Branch</Th>
            <Th>Method</Th>
            <Th align="right">Amount</Th>
            <Th>Status</Th>
            <Th align="right">Time</Th>
          </tr>
        </THead>
        <TBody>
          {transactions.map((transaction) => (
            <Tr key={transaction.id}>
              <Td className="tnum font-medium text-ink">{transaction.orderNumber}</Td>
              <Td className="max-w-40 truncate text-ink-secondary">{transaction.customer}</Td>
              <Td className="text-ink-secondary">{transaction.branchName}</Td>
              <Td className="text-ink-muted">{transaction.paymentMethod}</Td>
              <Td align="right" className="tnum text-ink">
                {formatCurrency(transaction.amount)}
              </Td>
              <Td>
                <StatusBadge status={transaction.status} />
              </Td>
              <Td align="right" className="whitespace-nowrap text-xs text-ink-muted">
                {formatDateTime(transaction.createdAt)}
              </Td>
            </Tr>
          ))}
        </TBody>
      </Table>

      <div className="mt-3 border-t border-line pt-3">
        <Link
          to="/orders"
          className="text-xs font-medium text-accent transition-opacity duration-150 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          View all transactions
        </Link>
      </div>
    </div>
  );
}

export function RecentTransactionsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-3 flex-1" />
          <Skeleton className="hidden h-3 w-20 sm:block" />
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  );
}

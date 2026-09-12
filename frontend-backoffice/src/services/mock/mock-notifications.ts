import type { AlertKind } from '../../types/dashboard';
import type { NavBadgeKey } from '../../types/navigation';

export type NotificationKind = AlertKind | 'employee_invitation';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  severity: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  actionPath: string;
  timestampLabel: string;
  read: boolean;
}

/**
 * Notifications are their own feed in the real system (`/api/notifications/`),
 * not a projection of the dashboard payload — so the shell can render the
 * bell and the nav badges without waiting on dashboard data.
 */
export const MOCK_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'ntf-low-stock',
    kind: 'low_stock',
    severity: 'critical',
    title: 'Low stock warning',
    message: '24 products are below their reorder level.',
    actionPath: '/inventory/stock',
    timestampLabel: '5 min ago',
    read: false,
  },
  {
    id: 'ntf-pos-offline',
    kind: 'pos_device',
    severity: 'critical',
    title: 'POS device offline',
    message: 'POS-03 has not reported for 27 minutes.',
    actionPath: '/admin/pos-devices',
    timestampLabel: '27 min ago',
    read: false,
  },
  {
    id: 'ntf-po',
    kind: 'purchase_order',
    severity: 'warning',
    title: 'Purchase order awaiting approval',
    message: 'PO #10482 from Cairo Foods needs a decision.',
    actionPath: '/purchasing/orders',
    timestampLabel: '18 min ago',
    read: false,
  },
  {
    id: 'ntf-payment',
    kind: 'failed_payment',
    severity: 'critical',
    title: 'Failed payment',
    message: 'Card payment for order #10471 was declined.',
    actionPath: '/finance/payments',
    timestampLabel: '42 min ago',
    read: false,
  },
  {
    id: 'ntf-invite',
    kind: 'employee_invitation',
    severity: 'info',
    title: 'Employee invitation',
    message: 'Mona Adel has not accepted her invitation yet.',
    actionPath: '/admin/users',
    timestampLabel: 'Yesterday',
    read: true,
  },
  {
    id: 'ntf-subscription',
    kind: 'subscription',
    severity: 'info',
    title: 'Subscription warning',
    message: 'Your trial ends in 5 days.',
    actionPath: '/admin/subscription',
    timestampLabel: 'Yesterday',
    read: true,
  },
];

/** Nav badge key each notification kind contributes to. */
export const NOTIFICATION_BADGE: Partial<Record<NotificationKind, NavBadgeKey>> = {
  low_stock: 'lowStock',
  purchase_order: 'pendingApprovals',
  pos_device: 'posOffline',
};

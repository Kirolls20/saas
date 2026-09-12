import { useNavigate } from 'react-router-dom';
import { Bell, BellOff, CheckCheck } from 'lucide-react';
import type { NotificationsState } from '../../hooks/useNotifications';
import type { NotificationKind } from '../../services/mock/mock-notifications';
import { cn } from '../../utils/cn';
import { Dropdown } from '../ui/Dropdown';

const SEVERITY_DOT: Record<'critical' | 'warning' | 'info', string> = {
  critical: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-accent',
};

const KIND_LABEL: Record<NotificationKind, string> = {
  low_stock: 'Inventory',
  purchase_order: 'Purchasing',
  stock_discrepancy: 'Inventory',
  pos_device: 'Devices',
  subscription: 'Billing',
  recipe_cost: 'Recipes',
  failed_payment: 'Payments',
  employee_invitation: 'Team',
};

export function NotificationsMenu({ state }: { state: NotificationsState }) {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAllRead, markRead } = state;

  return (
    <Dropdown
      align="end"
      menuClassName="w-80 p-0"
      ariaLabel={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
      triggerClassName="relative h-9 w-9 justify-center text-ink-secondary hover:bg-sunken hover:text-ink"
      trigger={
        <>
          <Bell className="size-4" aria-hidden />
          {unreadCount > 0 ? (
            <span className="tnum absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-4 text-surface">
              {unreadCount}
            </span>
          ) : null}
        </>
      }
    >
      <div className="flex items-center justify-between border-b border-line px-3 py-2.5">
        <p className="text-sm font-semibold text-ink">Notifications</p>
        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={markAllRead}
            className="flex items-center gap-1 rounded-xs text-xs font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <CheckCheck className="size-3.5" aria-hidden />
            Mark all read
          </button>
        ) : null}
      </div>

      <div className="max-h-80 overflow-y-auto py-1">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <BellOff className="size-4 text-ink-muted" aria-hidden />
            <p className="text-xs text-ink-muted">You are all caught up.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <button
              key={notification.id}
              type="button"
              onClick={() => {
                markRead(notification.id);
                navigate(notification.actionPath);
              }}
              className={cn(
                'flex w-full gap-2.5 px-3 py-2.5 text-left transition-colors duration-100 hover:bg-sunken',
                !notification.read && 'bg-accent-subtle/40',
              )}
            >
              <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', SEVERITY_DOT[notification.severity])} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={cn('truncate text-xs', notification.read ? 'text-ink-secondary' : 'font-medium text-ink')}>
                    {notification.title}
                  </span>
                  <span className="shrink-0 text-[10px] text-ink-muted">{notification.timestampLabel}</span>
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-ink-muted">{notification.message}</span>
                <span className="mt-1 block text-[10px] uppercase tracking-wide text-ink-muted">
                  {KIND_LABEL[notification.kind]}
                </span>
              </span>
            </button>
          ))
        )}
      </div>
    </Dropdown>
  );
}

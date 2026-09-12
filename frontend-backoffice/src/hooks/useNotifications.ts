import { useCallback, useMemo, useState } from 'react';
import { MOCK_NOTIFICATIONS, NOTIFICATION_BADGE, type AppNotification } from '../services/mock/mock-notifications';
import type { NavBadgeKey } from '../types/navigation';

export interface NotificationsState {
  notifications: AppNotification[];
  unreadCount: number;
  badgeCounts: Partial<Record<NavBadgeKey, number>>;
  markAllRead: () => void;
  markRead: (id: string) => void;
}

/**
 * Held once by the shell and passed down, so the bell and the sidebar
 * badges always agree and there is a single subscription to the feed.
 */
export function useNotifications(): NotificationsState {
  const [notifications, setNotifications] = useState<AppNotification[]>(MOCK_NOTIFICATIONS);

  const unreadCount = useMemo(() => notifications.filter((item) => !item.read).length, [notifications]);

  const badgeCounts = useMemo(() => {
    const counts: Partial<Record<NavBadgeKey, number>> = {};
    for (const notification of notifications) {
      if (notification.read) continue;
      const badgeKey = NOTIFICATION_BADGE[notification.kind];
      if (!badgeKey) continue;
      counts[badgeKey] = (counts[badgeKey] ?? 0) + 1;
    }
    return counts;
  }, [notifications]);

  const markAllRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }, []);

  return { notifications, unreadCount, badgeCounts, markAllRead, markRead };
}

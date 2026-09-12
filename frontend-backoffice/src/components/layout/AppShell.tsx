import { useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import { useNotifications } from '../../hooks/useNotifications';
import { MobileNavigation } from './MobileNavigation';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/**
 * Application shell: sidebar on desktop, drawer on tablet/phone, with a
 * bottom bar on the smallest screens. The content area is the only part
 * that scrolls vertically.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useLocalStorage('ff.sidebar.collapsed', false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const notifications = useNotifications();

  return (
    <div className="flex min-h-screen bg-bg">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-100 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:shadow-pop"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <Sidebar
        className="sticky top-0 hidden h-screen lg:flex"
        collapsed={collapsed}
        onToggleCollapsed={() => setCollapsed(!collapsed)}
        badges={notifications.badgeCounts}
      />

      {/* Tablet / phone drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in absolute inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden
          />
          <div className="animate-fade-in relative flex h-full w-64 max-w-[80%]">
            <Sidebar
              className="h-full"
              collapsed={false}
              badges={notifications.badgeCounts}
              onNavigate={() => setMobileNavOpen(false)}
            />
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute right-2 top-3.5 flex size-8 items-center justify-center rounded-md bg-surface text-ink-muted shadow-card"
            >
              <X className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} notifications={notifications} />
        <main id="main-content" className="min-w-0 flex-1 bg-bg px-3 pb-24 pt-4 sm:px-4 lg:px-6 lg:pb-8 lg:pt-5">
          {children}
        </main>
      </div>

      <MobileNavigation onOpenMenu={() => setMobileNavOpen(true)} />
    </div>
  );
}

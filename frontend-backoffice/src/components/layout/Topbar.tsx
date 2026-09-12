import { Menu } from 'lucide-react';
import type { NotificationsState } from '../../hooks/useNotifications';
import { BranchSwitcher } from './BranchSwitcher';
import { GlobalSearch } from './GlobalSearch';
import { NotificationsMenu } from './NotificationsMenu';
import { TenantSwitcher } from './TenantSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

export function Topbar({
  onOpenMobileNav,
  notifications,
}: {
  onOpenMobileNav: () => void;
  notifications: NotificationsState;
}) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-line bg-surface">
      <div className="flex h-full items-center gap-1.5 px-3 sm:px-4 lg:px-6">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-ink-secondary transition-colors duration-150 hover:bg-sunken hover:text-ink lg:hidden"
        >
          <Menu className="size-[17px]" aria-hidden />
        </button>

        <TenantSwitcher />
        <BranchSwitcher />

        <GlobalSearch className="ml-1 hidden min-w-0 flex-1 sm:block sm:max-w-lg" />

        <div className="ml-auto flex items-center gap-0.5">
          <GlobalSearch className="sm:hidden" />
          <NotificationsMenu state={notifications} />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}

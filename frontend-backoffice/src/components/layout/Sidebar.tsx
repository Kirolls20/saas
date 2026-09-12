import { NavLink } from 'react-router-dom';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import { usePermissions } from '../../context/PermissionsProvider';
import { NAV_SECTIONS } from '../../routes/navigation';
import type { NavBadgeKey, NavItem } from '../../types/navigation';
import { cn } from '../../utils/cn';
import { Tooltip } from '../ui/Tooltip';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed?: () => void;
  badges: Partial<Record<NavBadgeKey, number>>;
  /** Called after a navigation click (used to close the mobile drawer). */
  onNavigate?: () => void;
  className?: string;
}

export function Sidebar({ collapsed, onToggleCollapsed, badges, onNavigate, className }: SidebarProps) {
  const { can } = usePermissions();

  // Sections with nothing the role can use disappear entirely.
  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => !item.permission || can(item.permission)),
  })).filter((section) => section.items.length > 0);

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-line bg-surface',
        collapsed ? 'w-14' : 'w-60',
        'transition-[width] duration-200 ease-out',
        className,
      )}
      aria-label="Main navigation"
    >
      <div className={cn('flex h-14 items-center border-b border-line', collapsed ? 'justify-center px-2' : 'px-3')}>
        <span
          className="flex shrink-0 items-center justify-center rounded-sm border border-line bg-accent-subtle text-[12px] font-semibold tracking-wide text-accent"
          style={{ width: collapsed ? 28 : 28, height: 28 }}
        >
          Fb
        </span>
        {collapsed ? null : (
          <span className="ml-2.5 min-w-0">
            <span className="block truncate text-[15px] font-semibold tracking-[-0.01em] text-ink">Freebuff</span>
            <span className="block truncate text-[11px] text-ink-muted">Backoffice</span>
          </span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {sections.map((section) => (
          <div key={section.id} className="mb-4 last:mb-0">
            {collapsed ? (
              <div className="mx-2 mb-2 h-px bg-line" aria-hidden />
            ) : (
              <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                {section.label}
              </p>
            )}

            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.id}>
                  <SidebarLink
                    item={item}
                    collapsed={collapsed}
                    badgeCount={item.badgeKey ? (badges[item.badgeKey] ?? 0) : 0}
                    onNavigate={onNavigate}
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {onToggleCollapsed ? (
        <div className={cn('border-t border-line p-2', collapsed && 'flex justify-center')}>
          <Tooltip label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} side="right">
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'flex h-8 items-center gap-2 rounded-md px-2 text-xs font-medium text-ink-muted',
                'transition-colors duration-150 hover:bg-sunken hover:text-ink',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
              )}
            >
              {collapsed ? <ChevronsRight className="size-4" aria-hidden /> : <ChevronsLeft className="size-4" aria-hidden />}
              {collapsed ? null : <span>Collapse</span>}
            </button>
          </Tooltip>
        </div>
      ) : null}
    </aside>
  );
}

function SidebarLink({
  item,
  collapsed,
  badgeCount,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  badgeCount: number;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const showBadge = badgeCount > 0;

  const link = (
    <NavLink
      to={item.path}
      end
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center text-sm transition-colors duration-150',
          collapsed ? 'h-8 w-9 justify-center rounded-sm' : 'h-8 gap-2.5 rounded-sm px-2',
          isActive
            ? 'bg-sunken font-medium text-ink'
            : 'text-ink-secondary hover:bg-sunken/60 hover:text-ink',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        )
      }
    >
      {({ isActive }) => (
        <>
          {!collapsed ? (
            <span
              aria-hidden
              className={cn(
                'absolute inset-y-1.5 left-0 w-[2px] -translate-x-[3px] rounded-sm transition-opacity duration-150',
                isActive ? 'bg-accent opacity-100' : 'bg-transparent opacity-0',
              )}
            />
          ) : null}

          <span className="relative flex shrink-0 items-center justify-center">
            <Icon className={collapsed ? 'size-[18px]' : 'size-[17px]'} aria-hidden />
            {collapsed && showBadge ? (
              <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full bg-danger" aria-hidden />
            ) : null}
          </span>
          {collapsed ? (
            <span className="sr-only">
              {item.label}
              {showBadge ? ` (${badgeCount} new)` : ''}
            </span>
          ) : (
            <>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {showBadge ? (
                <span className="tnum shrink-0 rounded-sm bg-danger-subtle px-1.5 text-[10px] font-semibold leading-4 text-danger">
                  {badgeCount}
                </span>
              ) : null}
            </>
          )}
        </>
      )}
    </NavLink>
  );

  return collapsed ? (
    <Tooltip label={item.label} side="right" className="block w-fit">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

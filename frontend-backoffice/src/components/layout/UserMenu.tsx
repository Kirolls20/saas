import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Monitor, Moon, Settings, Sun, User } from 'lucide-react';
import { useAuth } from '../../auth';
import { usePermissions } from '../../context/PermissionsProvider';
import { useWorkspace } from '../../context/WorkspaceProvider';
import { useTheme } from '../../hooks/useTheme';
import { ROLES, ROLE_META } from '../../types/permissions';
import { cn } from '../../utils/cn';
import { fullName } from '../../types/workspace';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from '../ui/Dropdown';

export function UserMenu() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { profile, setRole } = useWorkspace();
  const { role, roleLabel, can } = usePermissions();
  const { theme, setTheme } = useTheme();

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Dropdown
      align="end"
      menuClassName="w-64"
      ariaLabel="Account menu"
      triggerClassName="h-9 gap-2 px-1 hover:bg-sunken"
      trigger={({ open }) => (
        <>
          <Avatar name={fullName(profile.user)} size="sm" />
          <span className="hidden min-w-0 text-left lg:block">
            <span className="block max-w-28 truncate text-xs font-medium leading-4 text-ink">
              {fullName(profile.user)}
            </span>
            <span className="block max-w-28 truncate text-[10px] leading-4 text-ink-muted">{roleLabel}</span>
          </span>
          <ChevronDown
            className={cn('hidden size-3.5 text-ink-muted transition-transform duration-150 lg:block', open && 'rotate-180')}
            aria-hidden
          />
        </>
      )}
    >
      <div className="flex items-center gap-2.5 px-2 py-2">
        <Avatar name={fullName(profile.user)} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{fullName(profile.user)}</p>
          <p className="truncate text-xs text-ink-muted">{profile.user.email}</p>
        </div>
      </div>
      <div className="px-2 pb-2">
        <Badge tone="accent">{roleLabel}</Badge>
      </div>

      <DropdownSeparator />

      <DropdownItem icon={User} onSelect={() => navigate('/admin/users')}>
        Profile
      </DropdownItem>
      {can('settings.view') ? (
        <DropdownItem icon={Settings} onSelect={() => navigate('/admin/settings')}>
          Business settings
        </DropdownItem>
      ) : null}

      <DropdownSeparator />
      <DropdownLabel>Appearance</DropdownLabel>
      <DropdownItem icon={Sun} selected={theme === 'light'} onSelect={() => setTheme('light')}>
        Light
      </DropdownItem>
      <DropdownItem icon={Moon} selected={theme === 'dark'} onSelect={() => setTheme('dark')}>
        Dark
      </DropdownItem>
      <DropdownItem icon={Monitor} selected={theme === 'system'} onSelect={() => setTheme('system')}>
        System
      </DropdownItem>

      {/* Role switching is a development affordance for reviewing the
          permission-aware UI; production takes the role from the server. */}
      {import.meta.env.DEV ? (
        <>
          <DropdownSeparator />
          <DropdownLabel>View as role (dev)</DropdownLabel>
          {ROLES.map((code) => (
            <DropdownItem
              key={code}
              selected={code === role}
              description={ROLE_META[code].description}
              onSelect={() => setRole(code)}
            >
              {ROLE_META[code].label}
            </DropdownItem>
          ))}
        </>
      ) : null}

      <DropdownSeparator />
      <DropdownItem icon={LogOut} tone="danger" onSelect={handleSignOut}>
        Sign out
      </DropdownItem>
    </Dropdown>
  );
}

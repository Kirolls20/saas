import { ChevronDown } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceProvider';
import { BUSINESS_TYPE_LABELS } from '../../types/workspace';
import { cn } from '../../utils/cn';
import { Dropdown, DropdownItem, DropdownLabel } from '../ui/Dropdown';

/** Which business the whole dashboard is scoped to. */
export function TenantSwitcher() {
  const { tenants, activeTenant, setTenant } = useWorkspace();

  return (
    <Dropdown
      align="start"
      ariaLabel="Switch business"
      triggerClassName="h-9 gap-2 border border-line bg-surface px-2 pr-1.5 hover:bg-sunken"
      trigger={({ open }) => (
        <>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-sm bg-accent-subtle text-[10px] font-semibold text-accent">
            {activeTenant.initials}
          </span>
          <span className="hidden min-w-0 max-w-36 sm:block">
            <span className="block truncate text-sm font-medium text-ink">{activeTenant.name}</span>
          </span>
          <ChevronDown
            className={cn('size-3.5 shrink-0 text-ink-muted transition-transform duration-150', open && 'rotate-180')}
            aria-hidden
          />
        </>
      )}
    >
      <DropdownLabel>Your businesses</DropdownLabel>
      {tenants.map((tenant) => (
        <DropdownItem
          key={tenant.id}
          selected={tenant.id === activeTenant.id}
          description={BUSINESS_TYPE_LABELS[tenant.businessType]}
          onSelect={() => setTenant(tenant.id)}
        >
          {tenant.name}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}

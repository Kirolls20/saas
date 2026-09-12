import { ChevronDown, MapPin } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceProvider';
import { cn } from '../../utils/cn';
import { Dropdown, DropdownItem, DropdownLabel } from '../ui/Dropdown';

/**
 * Branch scope. Selecting a branch re-scopes every number on the
 * dashboard, including which widgets make sense to show.
 */
export function BranchSwitcher() {
  const { branches, activeBranch, activeBranchId, setBranch } = useWorkspace();
  const label = activeBranch?.name ?? 'All Branches';

  return (
    <Dropdown
      align="start"
      ariaLabel="Switch branch"
      triggerClassName="h-9 gap-2 border border-line bg-surface px-2 pr-1.5 hover:bg-sunken"
      trigger={({ open }) => (
        <>
          <MapPin className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
          <span className="hidden min-w-0 max-w-32 md:block">
            <span className="block truncate text-sm text-ink">{label}</span>
          </span>
          <ChevronDown
            className={cn('size-3.5 shrink-0 text-ink-muted transition-transform duration-150', open && 'rotate-180')}
            aria-hidden
          />
        </>
      )}
    >
      <DropdownLabel>Branch</DropdownLabel>
      <DropdownItem
        selected={activeBranchId === null}
        description="Aggregate every branch"
        onSelect={() => setBranch(null)}
      >
        All Branches
      </DropdownItem>
      {branches.map((branch) => (
        <DropdownItem
          key={branch.id}
          selected={branch.id === activeBranchId}
          description={branch.isDefault ? 'Default branch' : branch.code}
          onSelect={() => setBranch(branch.id)}
        >
          {branch.name}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}

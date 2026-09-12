import { useWorkspace } from '../../context/WorkspaceProvider';
import { BUSINESS_TYPE_LABELS } from '../../types/workspace';
import { greetingForHour } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { DateRangePicker } from './DateRangePicker';

export function DashboardHeader() {
  const { profile, activeTenant, activeBranch, isAllBranches } = useWorkspace();
  const greeting = greetingForHour(new Date().getHours());

  return (
    <div className="rounded-xl border border-line/80 bg-surface/60 p-4 shadow-card backdrop-blur-sm sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-[-0.02em] text-ink sm:text-2xl">
            {greeting}, {profile.user.firstName}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Here&apos;s what&apos;s happening across your business today.</p>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Badge tone="accent">{activeTenant.name}</Badge>
            <Badge tone="neutral">{isAllBranches ? 'All branches' : (activeBranch?.name ?? 'All branches')}</Badge>
            <Badge tone="neutral">{BUSINESS_TYPE_LABELS[activeTenant.businessType]}</Badge>
          </div>
        </div>

        <DateRangePicker />
      </div>
    </div>
  );
}

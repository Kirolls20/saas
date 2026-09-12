import { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceProvider';
import { RANGE_PRESETS, RANGE_PRESET_LABELS } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { Button } from '../ui/Button';
import { Dropdown, DropdownItem, DropdownLabel, DropdownSeparator } from '../ui/Dropdown';
import { Modal } from '../ui/Modal';

export function DateRangePicker() {
  const { range, setRangePreset } = useWorkspace();
  const [customOpen, setCustomOpen] = useState(false);
  const [from, setFrom] = useState(range.startDate);
  const [to, setTo] = useState(range.endDate);

  // Re-seed the custom inputs each time the dialog opens.
  useEffect(() => {
    if (!customOpen) return;
    setFrom(range.startDate);
    setTo(range.endDate);
  }, [customOpen, range.startDate, range.endDate]);

  const applyCustom = () => {
    setRangePreset('custom', { startDate: from, endDate: to });
    setCustomOpen(false);
  };

  return (
    <>
      <Dropdown
        align="end"
        ariaLabel="Select date range"
        triggerClassName="h-9 w-full justify-between gap-2 border border-line bg-surface px-3 hover:bg-sunken sm:w-52"
        trigger={({ open }) => (
          <>
            <CalendarDays className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
            <span className="min-w-0 flex-1 truncate text-sm text-ink">{range.label}</span>
            <ChevronDown
              className={cn('size-3.5 shrink-0 text-ink-muted transition-transform duration-150', open && 'rotate-180')}
              aria-hidden
            />
          </>
        )}
      >
        <DropdownLabel>Date range</DropdownLabel>
        {RANGE_PRESETS.filter((preset) => preset !== 'custom').map((preset) => (
          <DropdownItem key={preset} selected={range.preset === preset} onSelect={() => setRangePreset(preset)}>
            {RANGE_PRESET_LABELS[preset]}
          </DropdownItem>
        ))}
        <DropdownSeparator />
        <DropdownItem selected={range.preset === 'custom'} onSelect={() => setCustomOpen(true)}>
          Custom range…
        </DropdownItem>
      </Dropdown>

      <Modal open={customOpen} onClose={() => setCustomOpen(false)} align="center" ariaLabel="Custom date range">
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-sm font-semibold text-ink">Custom range</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Reports and comparisons use this window.</p>
        </div>

        <div className="grid gap-3 px-4 py-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-secondary">Start date</span>
            <input
              type="date"
              value={from}
              max={to}
              onChange={(event) => setFrom(event.target.value)}
              className="h-9 w-full rounded-md border border-line bg-surface px-2.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-secondary">End date</span>
            <input
              type="date"
              value={to}
              min={from}
              onChange={(event) => setTo(event.target.value)}
              className="h-9 w-full rounded-md border border-line bg-surface px-2.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            />
          </label>
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-4 py-3">
          <Button variant="ghost" onClick={() => setCustomOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={applyCustom} disabled={!from || !to}>
            Apply range
          </Button>
        </div>
      </Modal>
    </>
  );
}

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';
import { cn } from '../../utils/cn';

interface DropdownProps {
  /** Static node, or a function of `open` when the trigger shows state. */
  trigger: ReactNode | ((state: { open: boolean }) => ReactNode);
  children: ReactNode;
  align?: 'start' | 'end';
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  /** Accessible name for the trigger button. */
  ariaLabel?: string;
}

export function Dropdown({
  trigger,
  children,
  align = 'end',
  className,
  triggerClassName,
  menuClassName,
  ariaLabel,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setOpen(false), open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex items-center rounded-md text-left transition-colors duration-150',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          triggerClassName,
        )}
      >
        {typeof trigger === 'function' ? trigger({ open }) : trigger}
      </button>

      {open ? (
        <div
          role="menu"
          className={cn(
            'animate-fade-in absolute z-50 mt-1.5 min-w-52 overflow-hidden rounded-lg border border-line bg-elevated p-1 shadow-pop',
            align === 'end' ? 'right-0' : 'left-0',
            menuClassName,
          )}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function DropdownItem({
  children,
  icon: Icon,
  onSelect,
  selected = false,
  tone = 'default',
  description,
  shortcut,
  disabled = false,
}: {
  children: ReactNode;
  icon?: LucideIcon;
  onSelect?: () => void;
  selected?: boolean;
  tone?: 'default' | 'danger';
  description?: string;
  shortcut?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors duration-100',
        'disabled:pointer-events-none disabled:opacity-50',
        tone === 'danger' ? 'text-danger hover:bg-danger-subtle' : 'text-ink hover:bg-sunken',
        selected && 'bg-sunken',
      )}
    >
      {Icon ? <Icon className="size-4 shrink-0 text-ink-muted" aria-hidden /> : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{children}</span>
        {description ? <span className="mt-0.5 block truncate text-xs text-ink-muted">{description}</span> : null}
      </span>
      {shortcut ? <kbd className="shrink-0 text-[10px] text-ink-muted">{shortcut}</kbd> : null}
      {selected ? <Check className="size-3.5 shrink-0 text-accent" aria-hidden /> : null}
    </button>
  );
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return <p className="px-2 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-muted">{children}</p>;
}

export function DropdownSeparator() {
  return <div className="my-1 h-px bg-line" role="separator" />;
}

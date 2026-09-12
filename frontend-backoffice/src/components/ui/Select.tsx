import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: 'sm' | 'md';
  className?: string;
  disabled?: boolean;
  'aria-label'?: string;
  id?: string;
}

/** Native select — keyboard and mobile behaviour for free. */
export function Select({ options, value, defaultValue, onValueChange, className, size = 'md', disabled, 'aria-label': ariaLabel, id }: SelectProps) {
  void ariaLabel;
  return (
    <div className={cn('relative', className)}>
      <select
        value={value ?? defaultValue ?? ''}
        onChange={(event) => onValueChange?.(event.target.value)}
        id={id}
        className={cn(
          'w-full appearance-none rounded-md border border-line bg-surface pr-7 text-ink',
          'transition-colors duration-150 hover:bg-sunken',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          disabled ? 'opacity-50 pointer-events-none cursor-not-allowed' : '',
          size === 'sm' ? 'h-7 pl-2 text-xs' : 'h-9 pl-2.5 text-sm',
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted"
        aria-hidden
      />
    </div>
  );
}

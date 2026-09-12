import { createContext, useContext, useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface TabsContextValue {
  value: string;
  setValue: (v: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs components must be used inside <Tabs>');
  return ctx;
}

export interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (v: string) => void;
  children: ReactNode;
  className?: string;
}

export function Tabs({ defaultValue, value, onValueChange, children, className }: TabsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const setValue = (v: string) => {
    if (value === undefined) setInternal(v);
    onValueChange?.(v);
  };
  return (
    <TabsContext.Provider value={{ value: current, setValue }}>
      <div className={cn('flex flex-col gap-4', className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-1 border-b border-line',
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface TabsTriggerProps {
  value: string;
  children: ReactNode;
  count?: number;
  disabled?: boolean;
  className?: string;
}

export function TabsTrigger({ value, children, count, disabled, className }: TabsTriggerProps) {
  const { value: current, setValue } = useTabs();
  const active = current === value;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      disabled={disabled}
      onClick={() => setValue(value)}
      className={cn(
        'group relative -mb-px inline-flex items-center gap-2 px-3 py-2.5 text-sm transition-colors duration-[120ms] ease-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-inset',
        active
          ? 'font-medium text-ink'
          : 'text-ink-secondary hover:text-ink',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <span>{children}</span>
      {typeof count === 'number' ? (
        <span
          className={cn(
            'tnum inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-medium',
            active ? 'bg-accent-subtle text-accent' : 'bg-sunken text-ink-muted',
          )}
        >
          {count}
        </span>
      ) : null}
      {/* Bottom rule indicator. */}
      <span
        aria-hidden
        className={cn(
          'absolute inset-x-2 bottom-0 h-[2px] rounded-t-[2px] transition-all duration-[120ms] ease-out',
          active ? 'bg-accent opacity-100' : 'bg-transparent opacity-0',
        )}
      />
    </button>
  );
}

export interface TabsContentProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabsContent({ value, children, className }: TabsContentProps) {
  const { value: current } = useTabs();
  if (current !== value) return null;
  return (
    <div
      role="tabpanel"
      className={cn('animate-fade-in outline-none', className)}
      tabIndex={0}
    >
      {children}
    </div>
  );
}

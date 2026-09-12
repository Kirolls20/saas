import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  SEARCH_CATEGORY_ORDER,
  SEARCH_INDEX,
  type SearchCategory,
  type SearchEntry,
} from '../../services/mock/mock-search';
import { cn } from '../../utils/cn';
import { Modal } from '../ui/Modal';

/**
 * Command palette.
 *
 * Results are filtered client-side today; the interaction contract
 * (grouping, keyboard walk, Enter to open) is what a server-backed search
 * will plug into later.
 */
export function GlobalSearch({ className }: { className?: string }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebouncedValue(query, 140);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const groups = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    const matches = needle
      ? SEARCH_INDEX.filter((entry) =>
          `${entry.label} ${entry.meta} ${entry.category}`.toLowerCase().includes(needle),
        )
      : SEARCH_INDEX;

    const byCategory = new Map<SearchCategory, SearchEntry[]>();
    for (const entry of matches) {
      const bucket = byCategory.get(entry.category);
      if (bucket) bucket.push(entry);
      else byCategory.set(entry.category, [entry]);
    }

    // Flatten with a stable index so keyboard selection and pointer hover
    // agree without mutating anything during render.
    let running = 0;
    return SEARCH_CATEGORY_ORDER.filter((category) => byCategory.has(category)).map((category) => ({
      category,
      entries: byCategory
        .get(category)!
        .slice(0, 4)
        .map((entry) => ({ entry, index: running++ })),
    }));
  }, [debouncedQuery]);

  const flatResults = useMemo(() => groups.flatMap((group) => group.entries.map((item) => item.entry)), [groups]);

  const select = (entry: SearchEntry) => {
    setOpen(false);
    navigate(entry.path);
  };

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, flatResults.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const entry = flatResults[activeIndex];
      if (entry) select(entry);
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          'flex h-9 w-full items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-left text-sm text-ink-muted',
          'transition-colors duration-150 hover:bg-sunken hover:text-ink-secondary',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        )}
      >
        <Search className="size-3.5 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 truncate">Search products, orders, customers...</span>
        <kbd className="hidden shrink-0 rounded-xs border border-line px-1.5 py-0.5 text-[10px] text-ink-muted sm:block">
          ⌘K
        </kbd>
      </button>

      <Modal open={open} onClose={() => setOpen(false)} ariaLabel="Global search">
        <div className="flex items-center gap-2 border-b border-line px-3.5 py-3">
          <Search className="size-4 shrink-0 text-ink-muted" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder="Search products, orders, customers..."
            aria-label="Search"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none"
          />
          <kbd className="shrink-0 rounded-xs border border-line px-1.5 py-0.5 text-[10px] text-ink-muted">Esc</kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-1.5">
          {flatResults.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-ink-muted">
              No matches for “{debouncedQuery}”.
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.category} className="mb-1 last:mb-0">
                <p className="px-2 pb-1 pt-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                  {group.category}
                </p>
                {group.entries.map(({ entry, index }) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => select(entry)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors duration-100',
                        isActive ? 'bg-accent-subtle' : 'hover:bg-sunken',
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className={cn('block truncate text-sm', isActive ? 'text-accent' : 'text-ink')}>
                          {entry.label}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-ink-muted">{entry.meta}</span>
                      </span>
                      {isActive ? (
                        <CornerDownLeft className="size-3.5 shrink-0 text-accent" aria-hidden />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="flex items-center gap-3 border-t border-line px-3.5 py-2 text-[11px] text-ink-muted">
          <span>↑↓ to navigate</span>
          <span>↵ to open</span>
          <span className="ml-auto">{flatResults.length} results</span>
        </div>
      </Modal>
    </div>
  );
}

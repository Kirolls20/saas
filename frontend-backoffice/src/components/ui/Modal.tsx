import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../utils/cn';

/** Centred dialog on a dimmed backdrop. Escape closes, body scroll locks. */
export function Modal({
  open,
  onClose,
  children,
  className,
  ariaLabel,
  align = 'top',
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  align?: 'top' | 'center';
}) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-100 flex justify-center px-4 py-4 sm:py-16" role="presentation">
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={cn(
          'animate-fade-in relative flex w-full max-w-xl flex-col overflow-hidden rounded-xl border border-line bg-elevated shadow-pop',
          align === 'center' ? 'my-auto' : '',
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

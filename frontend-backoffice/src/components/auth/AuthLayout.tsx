import type { ReactNode } from 'react';
import { BarChart3, Package, Receipt, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from '../layout/ThemeToggle';
import { cn } from '../../utils/cn';

const HIGHLIGHTS = [
  { icon: BarChart3, label: 'Real-time sales & KPI dashboards' },
  { icon: Package, label: 'Inventory, recipes, and stock alerts' },
  { icon: Receipt, label: 'POS, orders, and cashbox in one place' },
  { icon: ShieldCheck, label: 'Role-based access across branches' },
] as const;

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  className,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className="flex min-h-screen bg-bg">
      {/* Brand panel — desktop only */}
      <aside className="relative hidden w-[44%] max-w-xl overflow-hidden bg-[#0f1419] lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 80% 60% at 20% 20%, rgb(31 95 208 / 0.35), transparent 55%), radial-gradient(ellipse 60% 50% at 80% 80%, rgb(110 160 255 / 0.12), transparent 50%)',
          }}
        />
        <div className="relative flex flex-col justify-center px-12 py-16 xl:px-16">
          <div className="mb-10 flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-base font-semibold text-accent-fg shadow-pop">
              F
            </span>
            <div>
              <p className="text-lg font-semibold tracking-[-0.02em] text-white">Freebuff</p>
              <p className="text-sm text-white/60">Business backoffice</p>
            </div>
          </div>

          <h1 className="max-w-sm text-[2rem] font-semibold leading-[1.15] tracking-[-0.03em] text-white xl:text-[2.25rem]">
            Run your business from one calm, connected workspace.
          </h1>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/65">
            Sales, inventory, branches, and alerts — built for operators who need clarity, not clutter.
          </p>

          <ul className="mt-10 space-y-3">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm text-white/80">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-white/10 text-accent">
                  <Icon className="size-4" aria-hidden />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative px-12 pb-8 text-xs text-white/40 xl:px-16">
          © {new Date().getFullYear()} Freebuff · Multi-branch ERP for modern operators
        </p>
      </aside>

      {/* Form panel */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:justify-end">
          <div className="flex items-center gap-2.5 lg:hidden">
            <span className="flex size-8 items-center justify-center rounded-md bg-accent text-sm font-semibold text-accent-fg">
              F
            </span>
            <span className="text-sm font-semibold text-ink">Freebuff</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-4 pb-10 sm:px-6">
          <div className={cn('w-full max-w-[420px] animate-fade-in', className)}>
            <header className="mb-8 text-center lg:text-left">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink">{title}</h2>
              <p className="mt-1.5 text-sm text-ink-muted">{subtitle}</p>
            </header>

            {children}

            {footer ? <div className="mt-6 text-center text-sm text-ink-muted lg:text-left">{footer}</div> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  extra?: ReactNode;
  className?: string;
}

/**
 * Standard ERP page header.
 *
 * Title row:    breadcrumbs
 *              title / description / context chips  |  primary action + secondary actions
 * optional:
 *              sub-nav or metric strip (via `extra`)
 */
export function PageHeader({ title, description, breadcrumbs, actions, extra, className }: PageHeaderProps) {
  return (
    <header className={cn('mb-5 space-y-4', className)}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[11px] text-ink-muted">
          {breadcrumbs.map((crumb, idx) => {
            const last = idx === breadcrumbs.length - 1;
            const content = last ? (
              <span className={cn(last && 'font-medium text-ink-secondary')}>{crumb.label}</span>
            ) : crumb.href ? (
              <Link to={crumb.href} className="hover:text-ink transition-colors duration-100">
                {crumb.label}
              </Link>
            ) : (
              <span>{crumb.label}</span>
            );
            return (
              <span key={crumb.label + idx} className="inline-flex items-center gap-1">
                {idx > 0 ? <ChevronRight className="size-3 text-ink-muted/60" aria-hidden /> : null}
                {content}
              </span>
            );
          })}
        </nav>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="truncate text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[24px]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1 max-w-2xl text-[13px] leading-5 text-ink-muted">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-shrink-0 flex-wrap items-center gap-2 sm:flex">
            {actions}
          </div>
        ) : null}
      </div>

      {extra}
    </header>
  );
}

/**
 * Compact version for sub-pages. Smaller heading, no breadcrumbs.
 */
export function SubPageHeader({ title, description, actions, className }: Omit<PageHeaderProps, 'breadcrumbs' | 'extra'>) {
  return (
    <div className={cn('mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between', className)}>
      <div className="min-w-0">
        <h2 className="truncate text-[17px] font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-[12px] text-ink-muted">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

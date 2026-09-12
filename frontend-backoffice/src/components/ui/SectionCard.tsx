import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';
import type { SectionStatus } from '../../types/dashboard';
import { cn } from '../../utils/cn';
import { Card, CardBody, CardHeader } from './Card';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';

interface SectionCardProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  status: SectionStatus;
  /** Shape-matched placeholder shown while loading, never a bare "Loading...". */
  skeleton: ReactNode;
  children: ReactNode;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  errorMessage?: string | null;
  onRetry?: () => void;
  className?: string;
  bodyClassName?: string;
  /** Height floor for loading/empty/error so the grid does not jump. */
  stateMinHeight?: string;
}

export function SectionCard({
  title,
  description,
  actions,
  status,
  skeleton,
  children,
  emptyIcon = Inbox,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
  errorMessage,
  onRetry,
  className,
  bodyClassName,
  stateMinHeight = 'min-h-[220px]',
}: SectionCardProps) {
  const showSkeleton = status === 'loading';
  const showEmpty = status === 'empty';
  const showError = status === 'error';

  return (
    <Card className={cn('flex flex-col', className)}>
      <CardHeader title={title} description={description} actions={actions} />
      <CardBody className={cn('flex flex-1 flex-col', bodyClassName)}>
        {showSkeleton ? (
          <div className={cn('flex flex-1 flex-col', stateMinHeight)}>{skeleton}</div>
        ) : showError ? (
          <ErrorState className={stateMinHeight} message={errorMessage} onRetry={onRetry} />
        ) : showEmpty ? (
          <EmptyState
            className={stateMinHeight}
            icon={emptyIcon}
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
          />
        ) : (
          children
        )}
      </CardBody>
    </Card>
  );
}

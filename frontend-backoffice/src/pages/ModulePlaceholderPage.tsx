import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Hammer } from 'lucide-react';
import { buttonClass } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { findNavItem } from '../routes/navigation';

/**
 * Every sidebar destination resolves to a real page.
 *
 * A link that 404s reads as a bug; a link that says "this module is next"
 * reads as a roadmap. Replacing this with the real screen is a one-line
 * change in the route table.
 */
export default function ModulePlaceholderPage() {
  const { pathname } = useLocation();
  const item = findNavItem(pathname);

  return (
    <div className="mx-auto w-full max-w-3xl">
      <Card>
        <CardHeader
          title={item?.label ?? 'Module'}
          description={item?.description ?? 'This part of the backoffice is not built yet.'}
        />
        <CardBody>
          <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-line bg-sunken/50 p-5">
            <span className="flex size-9 items-center justify-center rounded-md bg-accent-subtle text-accent">
              <Hammer className="size-4.5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-medium text-ink">Not built yet</p>
              <p className="mt-1 text-xs leading-5 text-ink-muted">
                The dashboard is the first surface we are completing. This module is wired into
                navigation, permissions, and routing so it can be filled in without moving anything.
              </p>
            </div>
            <Link to="/dashboard" className={buttonClass('secondary', 'sm')}>
              Back to dashboard
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

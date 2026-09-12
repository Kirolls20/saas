import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { buttonClass } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <Card>
        <EmptyState
          icon={Compass}
          title="Page not found"
          description="That screen does not exist, or your role cannot see it."
          action={
            <Link to="/dashboard" className={buttonClass('secondary', 'sm')}>
              <ArrowLeft className="size-3.5" aria-hidden />
              Back to dashboard
            </Link>
          }
        />
      </Card>
    </div>
  );
}

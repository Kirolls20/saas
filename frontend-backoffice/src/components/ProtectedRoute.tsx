import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}

/**
 * Route guard that checks if the user is authenticated.
 * If not, redirects to the login page.
 * If authenticated but hasn't completed onboarding, redirects to /onboarding.
 * If onboarding is not required, just shows the children.
 */
export default function ProtectedRoute({ children, requireOnboarding = true }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isOnboardingCompleted } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireOnboarding && !isOnboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}

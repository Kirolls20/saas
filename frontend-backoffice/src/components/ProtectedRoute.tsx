import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth';

interface Props { children: React.ReactNode; requireOnboarding?: boolean; }

export default function ProtectedRoute({ children, requireOnboarding = true }: Props) {
  const { isAuthenticated, isLoading, isOnboardingCompleted } = useAuth();
  if (isLoading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', fontFamily: 'system-ui' }}>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireOnboarding && !isOnboardingCompleted) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

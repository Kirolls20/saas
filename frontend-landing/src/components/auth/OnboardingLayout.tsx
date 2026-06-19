import { useAuth } from '@/src/auth';
import { redirect } from 'next/navigation';

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isOnboardingCompleted } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return redirect('/login');
  if (isOnboardingCompleted) return redirect('/dashboard');

  return <>{children}</>;
}

import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, api, useAuth } from './auth';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ProtectedRoute from './components/ProtectedRoute';
import { dashboardPathFor } from './businessProfiles';

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, isOnboardingCompleted } = useAuth();

  if (isLoading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  if (isAuthenticated && !isOnboardingCompleted) return <Navigate to="/onboarding" replace />;
  if (isAuthenticated && isOnboardingCompleted) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function DashboardRedirect() {
  return <Navigate to={dashboardPathFor(api.getOnboardingProfile())} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/register" element={
          <AuthRedirect><RegisterPage /></AuthRedirect>
        } />
        <Route path="/login" element={
          <AuthRedirect><LoginPage /></AuthRedirect>
        } />
        <Route path="/onboarding" element={
          <ProtectedRoute requireOnboarding={false}>
            <OnboardingPage />
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute requireOnboarding={true}>
            <DashboardRedirect />
          </ProtectedRoute>
        } />
        <Route path="/dashboard/:businessKind" element={
          <ProtectedRoute requireOnboarding={true}>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

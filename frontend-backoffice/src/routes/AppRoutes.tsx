import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../auth';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import LoginPage from '../pages/LoginPage';
import ModulePlaceholderPage from '../pages/ModulePlaceholderPage';
import NotFoundPage from '../pages/NotFoundPage';
import RegisterPage from '../pages/RegisterPage';
import VerifyEmailPage from '../pages/VerifyEmailPage';
import ProductsPage from '../pages/Products/ProductsPage';
import InventoryOverviewPage from '../pages/Inventory/InventoryOverviewPage';
import PurchaseOrdersPage from '../pages/Purchasing/PurchaseOrdersPage';
import OrdersPage from '../pages/Orders/OrdersPage';
import SettingsPage from '../pages/Settings/SettingsPage';
import { BackofficeLayout } from './BackofficeLayout';
import { NAV_ITEMS } from './navigation';

/** Signed-in users have no business on the login screen. */
function RedirectIfAuthenticated({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-ink-muted">Loading…</div>
    );
  }
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

const REAL_ROUTES: Record<string, React.ComponentType> = {
  '/catalog/products': ProductsPage,
  '/inventory': InventoryOverviewPage,
  '/purchasing/orders': PurchaseOrdersPage,
  '/orders': OrdersPage,
  '/sales': OrdersPage,
  '/admin/settings': SettingsPage,
};

export default function AppRoutes() {
  const moduleRoutes = NAV_ITEMS.filter((item) => item.path !== '/dashboard');

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <RedirectIfAuthenticated>
            <LoginPage />
          </RedirectIfAuthenticated>
        }
      />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route element={<BackofficeLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        {moduleRoutes.map((item) => {
          const Page = REAL_ROUTES[item.path] ?? ModulePlaceholderPage;
          return <Route key={item.id} path={item.path} element={<Page />} />;
        })}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

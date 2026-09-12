import { Outlet } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import ProtectedRoute from '../components/ProtectedRoute';
import { PermissionsProvider } from '../context/PermissionsProvider';
import { WorkspaceProvider } from '../context/WorkspaceProvider';

/**
 * Provider order matters: authentication gates the shell, the workspace
 * needs the signed-in identity, and permissions are derived from the role
 * inside that workspace.
 */
export function BackofficeLayout() {
  return (
    <ProtectedRoute>
      <WorkspaceProvider>
        <PermissionsProvider>
          <AppShell>
            <Outlet />
          </AppShell>
        </PermissionsProvider>
      </WorkspaceProvider>
    </ProtectedRoute>
  );
}

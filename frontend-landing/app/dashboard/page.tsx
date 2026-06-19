"use client";

import { useAuth } from '@/src/auth';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div style={{ maxWidth: 960, margin: '40px auto', padding: 24 }}>
      <h1>Dashboard</h1>
      <p>Welcome, {user?.first_name || user?.email}!</p>
      <p>Onboarding Status: {user?.is_onboarding_completed ? 'Completed' : 'Pending'}</p>
      <p>Tenant ID: {user?.tenant_id || 'N/A'}</p>
      <button onClick={() => logout()} style={{ padding: '10px 20px', marginTop: 20 }}>
        Logout
      </button>
    </div>
  );
}

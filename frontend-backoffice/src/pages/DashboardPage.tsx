import { useAuth } from '../auth';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f7', fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <header style={{ background: '#fff', borderBottom: '1px solid #d2d2d7', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 17, fontWeight: 600, color: '#1d1d1f' }}>Dashboard</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 14, color: '#86868b' }}>{user?.email}</span>
          <button onClick={logout} style={{ padding: '6px 14px', border: '1px solid #d2d2d7', borderRadius: 6, fontSize: 13, fontWeight: 500, background: '#fff', color: '#1d1d1f', cursor: 'pointer', fontFamily: 'inherit' }}>Sign out</button>
        </div>
      </header>
      <main style={{ padding: '40px 24px', maxWidth: 800, margin: '0 auto' }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, color: '#1d1d1f', marginBottom: 8 }}>Welcome, {user?.first_name || 'there'}</h1>
        <p style={{ fontSize: 15, color: '#86868b' }}>Your workspace is ready. Start managing your business.</p>
      </main>
    </div>
  );
}

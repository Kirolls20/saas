import { useState } from 'react';
import { useAuth } from '../auth';

export default function OnboardingPage() {
  const { logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    await logout();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f7', fontFamily: "system-ui, -apple-system, sans-serif" }}>
      <div style={{ textAlign: 'center', maxWidth: 420, padding: '0 24px' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', border: '3px solid #d2d2d7', borderTopColor: '#007aff', margin: '0 auto 24px', animation: 'spin 1s linear infinite' }} />
        <h1 style={{ fontSize: 28, fontWeight: 600, color: '#1d1d1f', marginBottom: 8 }}>Setting up your workspace</h1>
        <p style={{ fontSize: 15, color: '#86868b', marginBottom: 32 }}>This will just take a moment.</p>
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          style={{
            padding: '10px 24px', border: '1px solid #d2d2d7', borderRadius: 10,
            fontSize: 14, fontWeight: 500, background: '#fff', color: '#1d1d1f',
            cursor: signingOut ? 'not-allowed' : 'pointer', opacity: signingOut ? 0.6 : 1,
            fontFamily: 'inherit',
          }}
        >
          {signingOut ? 'Signing out...' : 'Sign out'}
        </button>
      </div>
    </div>
  );
}
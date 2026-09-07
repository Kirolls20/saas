import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth';
import { getAuthConfig } from '../auth/config';

export default function LoginPage() {
  const nav = useNavigate();
  const loc = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [emailNotVerified, setEmailNotVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resent, setResent] = useState(false);
  const msg = (loc.state as { message?: string })?.message;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEmailNotVerified(false);
    setResent(false);
    setLoading(true);
    try {
      await login({ email, password });
      nav('/', { replace: true });
    } catch (err: unknown) {
      if (err instanceof Error && (err as any).data?.email_not_verified) {
        setEmailNotVerified(true);
        setEmail((err as any).data.email || email);
        setError(null);
      } else if (err instanceof Error && (err as any).data?.user_not_active) {
        setError('Your account is not active. Please contact support.');
      } else if (err instanceof Error && (err as any).data?.tenant_pending_approval) {
        setError((err as any).data.detail || 'Your business account is pending activation.');
      } else if (err instanceof Error && (err as any).data?.tenant_user_inactive) {
        setError('Your account access is not active. Please contact support.');
      } else {
        setError(err instanceof Error ? err.message : 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending) return;
    setResending(true);
    setResent(false);
    try {
      const { apiBaseUrl } = getAuthConfig();
      const res = await fetch(`${apiBaseUrl}/api/accounts/send-verification/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) setResent(true);
    } catch { /* ignore */ }
    finally { setResending(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f7', fontFamily: "system-ui, -apple-system, sans-serif", padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, color: '#1d1d1f', textAlign: 'center', marginBottom: 8 }}>Welcome back</h1>
        <p style={{ fontSize: 15, color: '#86868b', textAlign: 'center', marginBottom: 32 }}>Sign in to your account</p>
        {msg && <div style={{ background: '#f0faf0', border: '1px solid #c3e6cb', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#155724', fontSize: 13 }}>{msg}</div>}
        {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#991b1b', fontSize: 13 }}>{error}</div>}
        {emailNotVerified && (
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '14px 16px', marginBottom: 16, animation: 'fadeSlideRight .3s ease' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#92400e', margin: '0 0 4px' }}>Email not verified</p>
                <p style={{ fontSize: 12, color: '#a16207', margin: '0 0 10px', lineHeight: 1.4 }}>Please verify your email address before signing in.</p>
                {resent ? (
                  <p style={{ fontSize: 12, color: '#15803d', margin: 0, fontWeight: 500 }}>Verification email sent! Check your inbox.</p>
                ) : (
                  <button onClick={handleResend} disabled={resending} style={{ background: 'none', border: 'none', padding: 0, fontSize: 12, fontWeight: 600, color: '#d97706', cursor: resending ? 'not-allowed' : 'pointer', fontFamily: 'inherit', textDecoration: 'underline' }}>
                    {resending ? 'Sending...' : 'Resend verification email'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1d1d1f', marginBottom: 6 }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: '10px 14px', border: '1px solid #d2d2d7', borderRadius: 8, fontSize: 15, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s' }} />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: '#1d1d1f', marginBottom: 6 }}>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '10px 14px', border: '1px solid #d2d2d7', borderRadius: 8, fontSize: 15, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', transition: 'border-color 0.2s' }} />
          </div>
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '12px', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, background: '#1d1d1f', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1, fontFamily: 'inherit', transition: 'opacity 0.2s' }}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#86868b' }}>
          Don't have an account? <a href="/register" style={{ color: '#0066cc', textDecoration: 'none', fontWeight: 500 }}>Create one</a>
        </p>
      </div>
    </div>
  );
}

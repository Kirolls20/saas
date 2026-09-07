import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { getAuthConfig } from '../auth/config';
import './RegisterPage.css';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const nav = useNavigate();
  const token = searchParams.get('token');

  const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'expired'>('verifying');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [resent, setResent] = useState(false);
  const [resending, setResending] = useState(false);

  const verifyToken = useCallback(async () => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided.');
      return;
    }
    try {
      const { apiBaseUrl } = getAuthConfig();
      const res = await fetch(`${apiBaseUrl}/api/accounts/verify-email/?token=${encodeURIComponent(token)}`);
      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
        setEmail(data.email || '');
      } else if (res.status === 400) {
        if (data.detail?.includes('expired')) {
          setStatus('expired');
          setEmail(data.email || '');
        } else {
          setStatus('error');
          setMessage(data.detail || 'Invalid verification link.');
        }
      } else {
        setStatus('error');
        setMessage(data.detail || 'Verification failed.');
      }
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  }, [token]);

  const firedRef = useRef(false);

  useEffect(() => {
    // StrictMode double-mounts components in dev, which would fire the
    // verify request twice and consume the single-use token. Guard it.
    if (firedRef.current) return;
    firedRef.current = true;
    verifyToken();
  }, [verifyToken]);

  const handleResend = async () => {
    if (!email || resending) return;
    setResending(true);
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
    <div style={{
      minHeight: '100vh', display: 'flex', background: '#f5f5f7',
      fontFamily: "system-ui,-apple-system,'SF Pro Display','Helvetica Neue',Arial,sans-serif",
    }}>
      {/* Left brand panel */}
      <div style={{
        flex: '0 0 45%', background: 'linear-gradient(160deg,#1d1d1f 0%,#2c2c2e 100%)',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '60px 56px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -120, right: -120, width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,113,227,.08)', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(52,199,89,.06)', filter: 'blur(60px)' }} />
        <div style={{ fontSize: 36, fontWeight: 700, color: '#f5f5f7', letterSpacing: '-.02em', position: 'relative', zIndex: 1 }}>Freebuff</div>
        <div style={{ fontSize: 17, color: '#a1a1a6', lineHeight: 1.6, maxWidth: 380, marginTop: 16, position: 'relative', zIndex: 1 }}>
          The modern platform for managing your business operations, inventory, and sales.
        </div>
      </div>

      {/* Right content */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 32px' }}>
        <div style={{ width: '100%', maxWidth: 420, textAlign: 'center' }}>
          {status === 'verifying' && (
            <div style={{ animation: 'fadeSlideRight .4s ease' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%', border: '3px solid #d2d2d7',
                borderTopColor: '#007aff', margin: '0 auto 24px',
                animation: 'spin 1s linear infinite',
              }} />
              <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1d1d1f', margin: '0 0 8px' }}>
                Verifying your email...
              </h1>
              <p style={{ fontSize: 14, color: '#86868b', margin: 0 }}>
                Please wait while we confirm your account.
              </p>
            </div>
          )}

          {status === 'success' && (
            <div style={{ animation: 'fadeSlideRight .4s ease' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%', background: '#34c759',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
                animation: 'scaleIn .4s cubic-bezier(.175,.885,.32,1.275)',
              }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"
                    style={{ strokeDasharray: 24, strokeDashoffset: 24, animation: 'checkDraw .4s .2s ease forwards' }} />
                </svg>
              </div>
              <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1d1d1f', margin: '0 0 8px' }}>
                Email verified!
              </h1>
              <p style={{ fontSize: 14, color: '#86868b', marginBottom: 8, lineHeight: 1.5 }}>
                We've confirmed you own this email address.
              </p>
              <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '12px 16px', marginBottom: 24, fontSize: 13, color: '#92400e', textAlign: 'left' }}>
                <p style={{ margin: '0 0 4px', fontWeight: 600 }}>Your business account is pending activation</p>
                <p style={{ margin: 0, lineHeight: 1.4 }}>You'll be able to access the ERP once a platform admin activates your account. You'll receive an email when it's ready.</p>
              </div>
              <button
                onClick={() => nav('/login', { state: { message: 'Email verified. Your account is pending activation — you can sign in, but ERP access will be granted once your account is activated.' } })}
                style={{
                  width: '100%', padding: '12px 20px', border: 'none', borderRadius: 10,
                  fontSize: 15, fontWeight: 600, background: '#1d1d1f', color: '#fff',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                Continue to sign in
              </button>
            </div>
          )}

          {status === 'error' && (
            <div style={{ animation: 'fadeSlideRight .4s ease' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%', background: '#ff3b30',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
                animation: 'scaleIn .4s cubic-bezier(.175,.885,.32,1.275)',
              }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </div>
              <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1d1d1f', margin: '0 0 8px' }}>
                Verification failed
              </h1>
              <p style={{ fontSize: 14, color: '#86868b', marginBottom: 32 }}>
                {message || 'This verification link is invalid or has already been used.'}
              </p>
              <button
                onClick={() => nav('/register')}
                style={{
                  width: '100%', padding: '12px 20px', border: '1px solid #d2d2d7', borderRadius: 10,
                  fontSize: 15, fontWeight: 600, background: '#fff', color: '#1d1d1f',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                Back to registration
              </button>
            </div>
          )}

          {status === 'expired' && (
            <div style={{ animation: 'fadeSlideRight .4s ease' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%', background: '#ff9500',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
                animation: 'scaleIn .4s cubic-bezier(.175,.885,.32,1.275)',
              }}>
                <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1d1d1f', margin: '0 0 8px' }}>
                Link expired
              </h1>
              <p style={{ fontSize: 14, color: '#86868b', marginBottom: 24 }}>
                This verification link has expired. We can send you a new one.
              </p>

              {resent ? (
                <div style={{
                  background: '#f0faf0', border: '1px solid #c3e6cb', borderRadius: 10,
                  padding: '12px 16px', marginBottom: 24, fontSize: 13, color: '#155724',
                  animation: 'fadeSlideRight .3s ease',
                }}>
                  A new verification email has been sent. Check your inbox.
                </div>
              ) : (
                <button
                  onClick={handleResend}
                  disabled={resending}
                  style={{
                    width: '100%', padding: '12px 20px', border: 'none', borderRadius: 10,
                    fontSize: 15, fontWeight: 600, background: '#1d1d1f', color: '#fff',
                    cursor: resending ? 'not-allowed' : 'pointer', opacity: resending ? 0.5 : 1,
                    fontFamily: 'inherit', marginBottom: 12,
                  }}
                >
                  {resending ? 'Sending...' : 'Resend verification email'}
                </button>
              )}

              <button
                onClick={() => nav('/login')}
                style={{
                  width: '100%', padding: '10px 20px', border: '1px solid #d2d2d7', borderRadius: 10,
                  fontSize: 14, fontWeight: 500, background: '#fff', color: '#1d1d1f',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >
                Back to sign in
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

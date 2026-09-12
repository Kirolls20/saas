import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../auth';
import { api } from '../auth/api-service';
import { AuthLayout } from '../components/auth/AuthLayout';
import { buttonClass } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
import { cn } from '../utils/cn';

const inputClass = cn(
  'w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-sm text-ink',
  'placeholder:text-ink-muted',
  'transition-[border-color,box-shadow] duration-150',
  'hover:border-line-strong',
  'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20',
);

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
      nav('/dashboard', { replace: true });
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
      await api.resendVerification(email);
      setResent(true);
    } catch {
      /* ignore — resend is best-effort */
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your Freebuff workspace"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-accent hover:text-accent-hover">
            Create one
          </Link>
        </>
      }
    >
      {msg ? (
        <div className="mb-4 rounded-md border border-success/30 bg-success-subtle px-3.5 py-2.5 text-sm text-success">
          {msg}
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 flex items-start gap-2.5 rounded-md border border-danger/30 bg-danger-subtle px-3.5 py-2.5 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </div>
      ) : null}

      {emailNotVerified ? (
        <div className="mb-4 rounded-md border border-warning/30 bg-warning-subtle px-3.5 py-3">
          <p className="text-sm font-medium text-warning">Email not verified</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            Please verify your email address before signing in.
          </p>
          {resent ? (
            <p className="mt-2 text-xs font-medium text-success">Verification email sent — check your inbox.</p>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="mt-2 text-xs font-semibold text-warning underline-offset-2 hover:underline disabled:opacity-50"
            >
              {resending ? 'Sending…' : 'Resend verification email'}
            </button>
          )}
        </div>
      ) : null}

      <Card>
        <CardBody className="pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={inputClass}
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className={inputClass}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={buttonClass('primary', 'lg', 'mt-2 w-full')}
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>
        </CardBody>
      </Card>
    </AuthLayout>
  );
}

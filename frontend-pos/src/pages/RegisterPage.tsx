import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

function toSubdomain(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [token, setToken] = useState(() => new URLSearchParams(window.location.search).get('token') || '');
  const [formData, setFormData] = useState({
    company_name: '',
    subdomain: '',
    username: '',
    admin_email: '',
    admin_password: '',
    admin_first_name: '',
    admin_last_name: '',
    admin_phone: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const updateCompanyName = (company_name: string) => {
    setFormData((current) => ({
      ...current,
      company_name,
      subdomain: current.subdomain || toSubdomain(company_name),
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ ...formData, provisioning_token: token });
      navigate('/login', {
        state: { message: 'Registration successful. Verify your email, then sign in to finish onboarding.' },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <div className="auth-heading">
          <p className="eyebrow">Start your workspace</p>
          <h1>Create your POS account</h1>
          <p className="muted">Capture the admin profile and basic business identity before onboarding configures the dashboard.</p>
        </div>

        {error && <div className="notice notice--error">{error}</div>}

        <form className="form-grid form-grid--two" onSubmit={handleSubmit}>
          <label className="span-two">
            Provisioning token
            <input
              type="text"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              placeholder="Paste your token"
              required
            />
          </label>
          <label>
            Business name
            <input value={formData.company_name} onChange={(event) => updateCompanyName(event.target.value)} required />
          </label>
          <label>
            Workspace subdomain
            <input
              value={formData.subdomain}
              onChange={(event) => setFormData({ ...formData, subdomain: toSubdomain(event.target.value) })}
              required
            />
          </label>
          <label>
            First name
            <input
              value={formData.admin_first_name}
              onChange={(event) => setFormData({ ...formData, admin_first_name: event.target.value })}
              required
            />
          </label>
          <label>
            Last name
            <input
              value={formData.admin_last_name}
              onChange={(event) => setFormData({ ...formData, admin_last_name: event.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={formData.admin_email}
              onChange={(event) => setFormData({ ...formData, admin_email: event.target.value })}
              required
            />
          </label>
          <label>
            Phone
            <input
              type="tel"
              value={formData.admin_phone}
              onChange={(event) => setFormData({ ...formData, admin_phone: event.target.value })}
            />
          </label>
          <label>
            Username
            <input
              value={formData.username}
              onChange={(event) => setFormData({ ...formData, username: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={formData.admin_password}
              onChange={(event) => setFormData({ ...formData, admin_password: event.target.value })}
              minLength={8}
              required
            />
          </label>
          <button className="primary-action span-two" disabled={loading} type="submit">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-link">Already registered? <Link to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, api } from '../auth';

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Company step
  const [company, setCompany] = useState({
    name: '',
    subdomain: '',
    business_type_id: '',
    country_id: '',
    currency: 'EGP',
    timezone: 'Africa/Cairo',
  });

  // Branches step
  const [branches, setBranches] = useState<string[]>(['']);

  // Finance step
  const [finance, setFinance] = useState({
    chart_of_accounts_template: 'standard',
    tax_registration_number: '',
    default_sales_tax: '',
  });

  // Modules step
  const [modules, setModules] = useState({
    pos: true,
    inventory: false,
    accounting: false,
    hr: false,
  });

  const addBranch = () => setBranches([...branches, '']);
  const updateBranch = (index: number, value: string) => {
    const newBranches = [...branches];
    newBranches[index] = value;
    setBranches(newBranches);
  };

  const handleComplete = async () => {
    setError(null);
    setLoading(true);
    try {
      await api.completeOnboarding({
        company,
        new_branches: branches.filter((b) => b.trim() !== ''),
        finance,
        modules,
        team_invites: [],
      });
      // After successful onboarding, update user state and redirect
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Onboarding failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '60px auto', padding: 24, border: '1px solid #ddd', borderRadius: 8 }}>
      <h1>Onboarding</h1>
      {error && <div style={{ color: 'red', marginBottom: 16 }}>{error}</div>}

      <div style={{ marginBottom: 24 }}>
        <strong>Step {step} of 4</strong>
      </div>

      {step === 1 && (
        <div>
          <h2>Company Information</h2>
          <div style={{ marginBottom: 12 }}>
            <label>Company Name *</label>
            <input
              value={company.name}
              onChange={(e) => setCompany({ ...company, name: e.target.value })}
              required
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Subdomain *</label>
            <input
              value={company.subdomain}
              onChange={(e) => setCompany({ ...company, subdomain: e.target.value })}
              required
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Business Type ID</label>
            <input
              value={company.business_type_id}
              onChange={(e) => setCompany({ ...company, business_type_id: e.target.value })}
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Country ID</label>
            <input
              value={company.country_id}
              onChange={(e) => setCompany({ ...company, country_id: e.target.value })}
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Currency (3-letter code)</label>
            <input
              value={company.currency}
              maxLength={3}
              onChange={(e) => setCompany({ ...company, currency: e.target.value.toUpperCase() })}
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <button onClick={() => setStep(2)} style={{ padding: '10px 20px' }}>
            Next
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2>Branches</h2>
          {branches.map((branch, index) => (
            <div key={index} style={{ marginBottom: 12 }}>
              <label>Branch {index + 1}</label>
              <input
                value={branch}
                onChange={(e) => updateBranch(index, e.target.value)}
                style={{ width: '100%', padding: 8, marginTop: 4 }}
              />
            </div>
          ))}
          <button onClick={addBranch} style={{ padding: '6px 12px', marginBottom: 12 }} type="button">
            + Add Branch
          </button>
          <div>
            <button onClick={() => setStep(1)} style={{ padding: '10px 20px', marginRight: 8 }} type="button">
              Back
            </button>
            <button onClick={() => setStep(3)} style={{ padding: '10px 20px' }} type="button">
              Next
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2>Finance Setup</h2>
          <div style={{ marginBottom: 12 }}>
            <label>Chart of Accounts Template</label>
            <select
              value={finance.chart_of_accounts_template}
              onChange={(e) => setFinance({ ...finance, chart_of_accounts_template: e.target.value })}
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            >
              <option value="standard">Standard</option>
              <option value="detailed">Detailed</option>
            </select>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Tax Registration Number</label>
            <input
              value={finance.tax_registration_number}
              onChange={(e) => setFinance({ ...finance, tax_registration_number: e.target.value })}
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>Default Sales Tax (%)</label>
            <input
              type="number"
              value={finance.default_sales_tax}
              onChange={(e) => setFinance({ ...finance, default_sales_tax: e.target.value })}
              style={{ width: '100%', padding: 8, marginTop: 4 }}
            />
          </div>
          <div>
            <button onClick={() => setStep(2)} style={{ padding: '10px 20px', marginRight: 8 }} type="button">
              Back
            </button>
            <button onClick={() => setStep(4)} style={{ padding: '10px 20px' }} type="button">
              Next
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h2>Modules</h2>
          <div style={{ marginBottom: 12 }}>
            <label>
              <input
                type="checkbox"
                checked={modules.pos}
                onChange={(e) => setModules({ ...modules, pos: e.target.checked })}
              />{' '}
              POS
            </label>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>
              <input
                type="checkbox"
                checked={modules.inventory}
                onChange={(e) => setModules({ ...modules, inventory: e.target.checked })}
              />{' '}
              Inventory
            </label>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>
              <input
                type="checkbox"
                checked={modules.accounting}
                onChange={(e) => setModules({ ...modules, accounting: e.target.checked })}
              />{' '}
              Accounting
            </label>
          </div>
          <div style={{ marginBottom: 12 }}>
            <label>
              <input
                type="checkbox"
                checked={modules.hr}
                onChange={(e) => setModules({ ...modules, hr: e.target.checked })}
              />{' '}
              HR
            </label>
          </div>
          <div>
            <button onClick={() => setStep(3)} style={{ padding: '10px 20px', marginRight: 8 }} type="button">
              Back
            </button>
            <button onClick={handleComplete} disabled={loading} style={{ padding: '10px 20px' }} type="button">
              {loading ? 'Completing...' : 'Complete Onboarding'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

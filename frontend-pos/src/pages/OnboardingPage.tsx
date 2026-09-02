import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, useAuth } from '../auth';
import {
  DETAIL_LABELS,
  FALLBACK_BUSINESS_TYPES,
  FALLBACK_COUNTRIES,
  dashboardPathFor,
  getBusinessMeta,
  normalizeBusinessCode,
  type BusinessTypeOption,
  type CountryOption,
  type OnboardingProfile,
} from '../businessProfiles';

function toSubdomain(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
}

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding } = useAuth();
  const pendingProfile = api.getPendingRegistrationProfile();
  const [step, setStep] = useState(1);
  const [businessTypes, setBusinessTypes] = useState<BusinessTypeOption[]>(FALLBACK_BUSINESS_TYPES);
  const [countries, setCountries] = useState<CountryOption[]>(FALLBACK_COUNTRIES);
  const [company, setCompany] = useState({
    name: pendingProfile?.company_name || '',
    subdomain: pendingProfile?.subdomain || '',
    business_type_id: '',
    country_id: FALLBACK_COUNTRIES[0].id,
    currency: 'EGP',
    timezone: 'Africa/Cairo',
  });
  const [branches, setBranches] = useState<string[]>(['Main Branch']);
  const [businessDetails, setBusinessDetails] = useState<Record<string, string>>({});
  const [modules, setModules] = useState(getBusinessMeta('OTHER').modules);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.listBusinessTypes().then((items) => {
      if (items.length > 0) setBusinessTypes(items);
    }).catch(() => undefined);
    api.listCountries().then((items) => {
      if (items.length > 0) {
        setCountries(items);
        setCompany((current) => ({ ...current, country_id: current.country_id || items[0].id }));
      }
    }).catch(() => undefined);
  }, []);

  const selectedType = useMemo(
    () => businessTypes.find((type) => type.id === company.business_type_id),
    [businessTypes, company.business_type_id],
  );
  const selectedMeta = getBusinessMeta(selectedType?.code, selectedType?.name);

  const selectType = (type: BusinessTypeOption) => {
    const meta = getBusinessMeta(type.code, type.name);
    setCompany({ ...company, business_type_id: type.id });
    setModules(meta.modules);
    setBusinessDetails({});
  };

  const validateStep = () => {
    setError(null);
    if (step === 1 && (!company.name.trim() || !company.subdomain.trim() || !company.country_id || !company.currency.trim())) {
      setError('Complete the company name, subdomain, country, and currency before continuing.');
      return false;
    }
    if (step === 2 && !company.business_type_id) {
      setError('Choose the business type that best matches this POS workspace.');
      return false;
    }
    if (step === 3) {
      const missing = selectedMeta.requiredFields.find((field) => !businessDetails[field]?.trim());
      if (missing) {
        setError(`${DETAIL_LABELS[missing] || missing} is required for ${selectedMeta.label}.`);
        return false;
      }
      if (!branches.some((branch) => branch.trim())) {
        setError('Add at least one branch or location.');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setStep((current) => Math.min(current + 1, 4));
  };

  const handleComplete = async () => {
    if (!validateStep() || !selectedType) return;
    const profile: OnboardingProfile = {
      companyName: company.name.trim(),
      subdomain: company.subdomain.trim(),
      businessTypeId: selectedType.id,
      businessTypeCode: normalizeBusinessCode(selectedType.code, selectedType.name),
      businessTypeName: selectedType.name,
      dashboardKind: selectedMeta.kind,
      countryId: company.country_id,
      currency: company.currency.trim().toUpperCase(),
      timezone: company.timezone,
      branches: branches.map((branch) => branch.trim()).filter(Boolean),
      businessDetails,
      modules,
    };
    const payload = {
      company: {
        name: profile.companyName,
        subdomain: profile.subdomain,
        business_type_id: profile.businessTypeId,
        country_id: profile.countryId,
        currency: profile.currency,
        timezone: profile.timezone,
      },
      new_branches: profile.branches,
      finance: {
        chart_of_accounts_template: profile.dashboardKind,
        tax_registration_number: businessDetails.licenseNumber || '',
        default_sales_tax: '',
      },
      modules,
      business_details: businessDetails,
      team_invites: [],
    };

    setLoading(true);
    setError(null);
    try {
      api.setOnboardingProfile(profile);
      await completeOnboarding(payload);
      navigate(dashboardPathFor(profile), { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Onboarding failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="workspace-shell">
      <section className="onboarding-layout">
        <aside className="setup-sidebar">
          <p className="eyebrow">Tenant setup</p>
          <h1>Configure the right POS dashboard</h1>
          <div className="step-list">
            {['Company', 'Business type', 'Details', 'Modules'].map((label, index) => (
              <span className={step === index + 1 ? 'step-pill step-pill--active' : 'step-pill'} key={label}>
                {index + 1}. {label}
              </span>
            ))}
          </div>
        </aside>

        <section className="setup-card">
          {error && <div className="notice notice--error">{error}</div>}

          {step === 1 && (
            <div className="form-grid form-grid--two">
              <label className="span-two">
                Company name
                <input
                  value={company.name}
                  onChange={(event) => setCompany({ ...company, name: event.target.value, subdomain: company.subdomain || toSubdomain(event.target.value) })}
                  required
                />
              </label>
              <label>
                Subdomain
                <input value={company.subdomain} onChange={(event) => setCompany({ ...company, subdomain: toSubdomain(event.target.value) })} required />
              </label>
              <label>
                Country
                <select value={company.country_id} onChange={(event) => setCompany({ ...company, country_id: event.target.value })}>
                  {countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
                </select>
              </label>
              <label>
                Currency
                <input maxLength={3} value={company.currency} onChange={(event) => setCompany({ ...company, currency: event.target.value.toUpperCase() })} required />
              </label>
              <label>
                Timezone
                <input value={company.timezone} onChange={(event) => setCompany({ ...company, timezone: event.target.value })} required />
              </label>
            </div>
          )}

          {step === 2 && (
            <div className="business-grid">
              {businessTypes.map((type) => {
                const meta = getBusinessMeta(type.code, type.name);
                const active = company.business_type_id === type.id;
                return (
                  <button
                    className={active ? 'business-card business-card--active' : 'business-card'}
                    key={type.id}
                    onClick={() => selectType(type)}
                    style={{ '--accent-color': meta.accent } as CSSProperties}
                    type="button"
                  >
                    <span>{meta.eyebrow}</span>
                    <strong>{type.name}</strong>
                    <small>{type.description || meta.description}</small>
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="form-grid form-grid--two">
              <div className="span-two section-heading">
                <p className="eyebrow">{selectedMeta.label}</p>
                <h2>{selectedMeta.description}</h2>
              </div>
              {selectedMeta.requiredFields.map((field) => (
                <label key={field}>
                  {DETAIL_LABELS[field] || field}
                  <input value={businessDetails[field] || ''} onChange={(event) => setBusinessDetails({ ...businessDetails, [field]: event.target.value })} required />
                </label>
              ))}
              <div className="span-two branch-list">
                {branches.map((branch, index) => (
                  <label key={index}>
                    Branch {index + 1}
                    <input
                      value={branch}
                      onChange={(event) => {
                        const next = [...branches];
                        next[index] = event.target.value;
                        setBranches(next);
                      }}
                    />
                  </label>
                ))}
                <button className="secondary-action" onClick={() => setBranches([...branches, ''])} type="button">Add branch</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="module-grid">
              {Object.entries(modules).map(([key, value]) => (
                <label className="module-toggle" key={key}>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(event) => setModules({ ...modules, [key]: event.target.checked })}
                  />
                  <span>{key.toUpperCase()}</span>
                </label>
              ))}
            </div>
          )}

          <div className="setup-actions">
            <button className="secondary-action" disabled={step === 1 || loading} onClick={() => setStep((current) => Math.max(current - 1, 1))} type="button">
              Back
            </button>
            {step < 4 ? (
              <button className="primary-action" onClick={nextStep} type="button">Continue</button>
            ) : (
              <button className="primary-action" disabled={loading} onClick={handleComplete} type="button">
                {loading ? 'Completing...' : 'Open dashboard'}
              </button>
            )}
          </div>
        </section>
      </section>
    </main>
  );
}

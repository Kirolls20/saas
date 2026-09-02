import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { api, useAuth } from '../auth';
import { getBusinessMeta, type DashboardKind, type OnboardingProfile } from '../businessProfiles';

const DASHBOARDS: Record<DashboardKind, {
  title: string;
  metrics: Array<[string, string]>;
  focus: string[];
  activity: string[];
}> = {
  pharmacy: {
    title: 'Pharmacy dashboard',
    metrics: [['Prescriptions today', '184'], ['Expiry alerts', '23'], ['Controlled stock', '98%'], ['Reorder value', 'EGP 42k']],
    focus: ['Medication inventory', 'Prescription queue', 'Expiry batches', 'Supplier replenishment'],
    activity: ['Insulin batch added to cold-chain stock', '12 prescriptions waiting pickup', 'Expiry review due for antibiotics'],
  },
  supermarket: {
    title: 'Supermarket dashboard',
    metrics: [['Open registers', '8'], ['Low-stock SKUs', '61'], ['Fresh waste risk', '4.2%'], ['Basket average', 'EGP 318']],
    focus: ['Departments', 'Perishable stock', 'Fast checkout', 'Promotions'],
    activity: ['Produce department needs bananas and tomatoes', 'Dairy markdown window opens at 6 PM', 'Register 4 has highest throughput'],
  },
  restaurant: {
    title: 'Restaurant dashboard',
    metrics: [['Open orders', '37'], ['Table turn', '42m'], ['86 items', '5'], ['Kitchen SLA', '91%']],
    focus: ['Menu availability', 'Table flow', 'Kitchen tickets', 'Ingredient usage'],
    activity: ['Grill station has 9 active tickets', 'Pasta special sold 28 portions', 'Two tables waiting for payment'],
  },
  retail: {
    title: 'Retail dashboard',
    metrics: [['Sales today', 'EGP 86k'], ['Top category', 'Accessories'], ['Stock alerts', '18'], ['Return rate', '2.1%']],
    focus: ['Catalog performance', 'Branch sales', 'Inventory movement', 'Customer returns'],
    activity: ['New arrivals sold through 34%', 'Nasr City branch exceeded target', 'Shoes category needs replenishment'],
  },
  ecommerce: {
    title: 'E-commerce dashboard',
    metrics: [['Orders today', '312'], ['Fulfillment SLA', '94%'], ['Returns queued', '19'], ['Channel sync', 'Live']],
    focus: ['Order fulfillment', 'Returns', 'Marketplace channels', 'Warehouse stock'],
    activity: ['42 orders ready for courier pickup', 'Marketplace sync completed', 'Refund queue down by 11%'],
  },
  generic: {
    title: 'Operations dashboard',
    metrics: [['Sales today', 'EGP 54k'], ['Active branches', '3'], ['Inventory alerts', '14'], ['Cash variance', '0.4%']],
    focus: ['POS activity', 'Inventory', 'Accounting', 'Team access'],
    activity: ['Main branch closed yesterday with no variance', 'Three products need reorder levels', 'Monthly tax report is ready'],
  },
};

function resolveProfile(paramKind?: string): OnboardingProfile {
  const stored = api.getOnboardingProfile();
  if (stored) return stored;
  const kind = (paramKind || 'generic') as DashboardKind;
  const meta = getBusinessMeta(kind);
  return {
    companyName: 'Your business',
    subdomain: 'workspace',
    businessTypeId: kind,
    businessTypeCode: meta.code,
    businessTypeName: meta.label,
    dashboardKind: DASHBOARDS[kind] ? kind : 'generic',
    countryId: '',
    currency: 'EGP',
    timezone: 'Africa/Cairo',
    branches: ['Main Branch'],
    businessDetails: {},
    modules: meta.modules,
  };
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { businessKind } = useParams();
  const profile = useMemo(() => resolveProfile(businessKind), [businessKind]);
  const dashboard = DASHBOARDS[profile.dashboardKind] || DASHBOARDS.generic;

  return (
    <main className="workspace-shell">
      <section className="dashboard-shell">
        <header className="dashboard-header">
          <div>
            <p className="eyebrow">{profile.businessTypeName}</p>
            <h1>{dashboard.title}</h1>
            <p className="muted">{profile.companyName} · {profile.branches.join(', ') || 'Main Branch'}</p>
          </div>
          <button className="secondary-action" onClick={() => logout()} type="button">Logout</button>
        </header>

        <section className="metric-grid">
          {dashboard.metrics.map(([label, value]) => (
            <article className="metric-card" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </section>

        <section className="dashboard-grid">
          <article className="panel">
            <p className="eyebrow">Configured workflow</p>
            <div className="focus-list">
              {dashboard.focus.map((item) => <span key={item}>{item}</span>)}
            </div>
          </article>
          <article className="panel">
            <p className="eyebrow">Live activity</p>
            <ul className="activity-list">
              {dashboard.activity.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </article>
          <article className="panel">
            <p className="eyebrow">Tenant</p>
            <dl className="profile-list">
              <div><dt>Admin</dt><dd>{user?.first_name || user?.email}</dd></div>
              <div><dt>Tenant ID</dt><dd>{user?.tenant_id || 'Pending sync'}</dd></div>
              <div><dt>Dashboard route</dt><dd>/dashboard/{profile.dashboardKind}</dd></div>
            </dl>
          </article>
        </section>
      </section>
    </main>
  );
}

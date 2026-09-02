export type DashboardKind = 'pharmacy' | 'supermarket' | 'restaurant' | 'retail' | 'ecommerce' | 'generic';

export interface BusinessTypeOption {
  id: string;
  code: string;
  name: string;
  description: string;
}

export interface CountryOption {
  id: string;
  code: string;
  name: string;
  description?: string;
}

export interface BusinessProfileMeta {
  kind: DashboardKind;
  code: string;
  label: string;
  eyebrow: string;
  description: string;
  accent: string;
  requiredFields: string[];
  modules: {
    pos: boolean;
    inventory: boolean;
    accounting: boolean;
    hr: boolean;
  };
}

export interface OnboardingProfile {
  companyName: string;
  subdomain: string;
  businessTypeId: string;
  businessTypeCode: string;
  businessTypeName: string;
  dashboardKind: DashboardKind;
  countryId: string;
  currency: string;
  timezone: string;
  branches: string[];
  businessDetails: Record<string, string>;
  modules: BusinessProfileMeta['modules'];
}

export const FALLBACK_BUSINESS_TYPES: BusinessTypeOption[] = [
  { id: 'PHARMACY', code: 'PHARMACY', name: 'Pharmacy', description: 'Medication inventory, prescriptions, and expiry control.' },
  { id: 'GROCERY', code: 'GROCERY', name: 'Supermarket', description: 'Fast checkout, fresh goods, departments, and replenishment.' },
  { id: 'RESTAURANT', code: 'RESTAURANT', name: 'Restaurant', description: 'Menus, orders, tables, kitchen flow, and ingredients.' },
  { id: 'RETAIL', code: 'RETAIL', name: 'Retail', description: 'Product catalog, stock movement, branches, and sales goals.' },
  { id: 'ECOMMERCE', code: 'ECOMMERCE', name: 'E-commerce', description: 'Online orders, fulfillment, returns, and channel stock.' },
  { id: 'OTHER', code: 'OTHER', name: 'Other', description: 'A flexible POS setup for mixed or service-based operations.' },
];

export const FALLBACK_COUNTRIES: CountryOption[] = [
  { id: 'EG', code: 'EG', name: 'Egypt' },
  { id: 'US', code: 'US', name: 'United States' },
  { id: 'AE', code: 'AE', name: 'United Arab Emirates' },
  { id: 'SA', code: 'SA', name: 'Saudi Arabia' },
];

const DEFAULT_META: BusinessProfileMeta = {
  kind: 'generic',
  code: 'OTHER',
  label: 'Flexible business',
  eyebrow: 'POS workspace',
  description: 'A balanced dashboard for sales, inventory, finance, and teams.',
  accent: '#475569',
  requiredFields: ['monthlyVolume'],
  modules: { pos: true, inventory: true, accounting: true, hr: false },
};

export const BUSINESS_PROFILE_META: Record<string, BusinessProfileMeta> = {
  PHARMACY: {
    kind: 'pharmacy',
    code: 'PHARMACY',
    label: 'Pharmacy',
    eyebrow: 'Healthcare retail',
    description: 'Medication stock, prescription queues, expiry risk, and regulated inventory.',
    accent: '#0f766e',
    requiredFields: ['licenseNumber', 'controlledSubstances'],
    modules: { pos: true, inventory: true, accounting: true, hr: false },
  },
  GROCERY: {
    kind: 'supermarket',
    code: 'GROCERY',
    label: 'Supermarket',
    eyebrow: 'Fresh and packaged goods',
    description: 'Department sales, low stock, perishables, and register throughput.',
    accent: '#15803d',
    requiredFields: ['departmentCount', 'freshGoods'],
    modules: { pos: true, inventory: true, accounting: true, hr: true },
  },
  RESTAURANT: {
    kind: 'restaurant',
    code: 'RESTAURANT',
    label: 'Restaurant',
    eyebrow: 'Food service',
    description: 'Orders, menu availability, table flow, and kitchen timing.',
    accent: '#b45309',
    requiredFields: ['serviceStyle', 'tableCount'],
    modules: { pos: true, inventory: true, accounting: true, hr: true },
  },
  RETAIL: {
    kind: 'retail',
    code: 'RETAIL',
    label: 'Retail',
    eyebrow: 'Store operations',
    description: 'Catalog performance, stock alerts, branch sales, and replenishment.',
    accent: '#4f46e5',
    requiredFields: ['skuCount', 'salesChannels'],
    modules: { pos: true, inventory: true, accounting: true, hr: false },
  },
  ECOMMERCE: {
    kind: 'ecommerce',
    code: 'ECOMMERCE',
    label: 'E-commerce',
    eyebrow: 'Online commerce',
    description: 'Fulfillment, returns, marketplace orders, and inventory sync.',
    accent: '#be123c',
    requiredFields: ['platform', 'fulfillmentModel'],
    modules: { pos: false, inventory: true, accounting: true, hr: false },
  },
  OTHER: DEFAULT_META,
};

export const DETAIL_LABELS: Record<string, string> = {
  controlledSubstances: 'Controlled items handled',
  departmentCount: 'Number of departments',
  freshGoods: 'Fresh goods sold',
  fulfillmentModel: 'Fulfillment model',
  licenseNumber: 'License number',
  monthlyVolume: 'Monthly transaction volume',
  platform: 'Primary sales platform',
  salesChannels: 'Sales channels',
  serviceStyle: 'Service style',
  skuCount: 'Estimated SKUs',
  tableCount: 'Number of tables',
};

export function normalizeBusinessCode(code?: string, name?: string): string {
  const normalized = (code || name || 'OTHER').trim().toUpperCase().replace(/[\s-]+/g, '_');
  if (normalized === 'SUPERMARKET' || normalized === 'GROCERY_STORE') return 'GROCERY';
  if (normalized === 'ONLINE_STORE' || normalized === 'E_COMMERCE') return 'ECOMMERCE';
  return normalized;
}

export function getBusinessMeta(code?: string, name?: string): BusinessProfileMeta {
  return BUSINESS_PROFILE_META[normalizeBusinessCode(code, name)] || DEFAULT_META;
}

export function dashboardPathFor(profile: Pick<OnboardingProfile, 'dashboardKind'> | null): string {
  return `/dashboard/${profile?.dashboardKind || 'generic'}`;
}

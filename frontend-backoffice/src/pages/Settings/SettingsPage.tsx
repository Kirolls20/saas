import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  Building2,
  MapPinHouse,
  Users,
  ShieldCheck,
  Smartphone,
  Package,
  ShoppingBag,
  PercentDiamond,
  BookOpen,
  BellRing,
  CreditCard,
  ChevronRight,
  Save,
} from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button, buttonClass } from '../../components/ui/Button';
import { Card, CardBody } from '../../components/ui/Card';
import { Field, Fieldset, Input, SelectNative, Textarea } from '../../components/ui/Field';
import { Badge } from '../../components/ui/Badge';
import { findNavItem } from '../../routes/navigation';
import { useLocation } from 'react-router-dom';
import { cn } from '../../utils/cn';

interface SettingsNavItem {
  id: string;
  label: string;
  icon: any;
  description?: string;
  group: 'business' | 'operations' | 'finance' | 'system';
}

const NAV_ITEMS: SettingsNavItem[] = [
  { id: 'business', label: 'Business profile', icon: Building2, description: 'Tenant details, tax, currency', group: 'business' },
  { id: 'branches', label: 'Branches', icon: MapPinHouse, description: 'Locations and hours', group: 'business' },
  { id: 'users', label: 'Users', icon: Users, description: 'Invitations and access', group: 'business' },
  { id: 'roles', label: 'Roles and permissions', icon: ShieldCheck, description: 'Role definitions and grants', group: 'business' },

  { id: 'pos', label: 'POS devices', icon: Smartphone, description: 'Terminals and pairings', group: 'operations' },
  { id: 'inventory', label: 'Inventory defaults', icon: Package, description: 'Reorder, receipts, counts', group: 'operations' },
  { id: 'sales', label: 'Sales settings', icon: ShoppingBag, description: 'Orders, discounts, channels', group: 'operations' },
  { id: 'tax', label: 'Tax', icon: PercentDiamond, description: 'Rates, rules, exemptions', group: 'operations' },

  { id: 'accounting', label: 'Accounting', icon: BookOpen, description: 'Chart of accounts, journals', group: 'finance' },
  { id: 'payments', label: 'Payments', icon: CreditCard, description: 'Gateways, terminals, settlement', group: 'finance' },
  { id: 'notifications', label: 'Notifications', icon: BellRing, description: 'Email, push, in-app routing', group: 'system' },
  { id: 'subscription', label: 'Subscription', icon: CreditCard, description: 'Plan, usage, billing', group: 'system' },
];

const GROUPS: { id: SettingsNavItem['group']; label: string }[] = [
  { id: 'business', label: 'Business' },
  { id: 'operations', label: 'Operations' },
  { id: 'finance', label: 'Finance' },
  { id: 'system', label: 'System' },
];

export default function SettingsPage() {
  const { pathname } = useLocation();
  const nav = findNavItem(pathname);
  const [active, setActive] = useState<string>('business');

  const current = NAV_ITEMS.find((n) => n.id === active);

  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <PageHeader
        breadcrumbs={[{ label: 'Administration' }, { label: nav?.label ?? 'Settings' }]}
        title={nav?.label ?? 'Business settings'}
        description={nav?.description ?? 'Tenant profile, tax, currency, and receipts.'}
      />

      {/* Navigation layout — NOT a card grid. Two-pane structure. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[240px_1fr]">
        {/* Left column: grouped category nav. */}
        <nav aria-label="Settings categories" className="space-y-4">
          <Card>
            <CardBody className="!p-2">
              {GROUPS.map((group) => {
                const items = NAV_ITEMS.filter((n) => n.group === group.id);
                return (
                  <div key={group.id} className="mb-3 last:mb-0">
                    <p className="px-2 pb-1.5 pt-2 text-[11px] font-medium uppercase tracking-wide text-ink-muted">
                      {group.label}
                    </p>
                    <ul className="space-y-0.5">
                      {items.map((item) => {
                        const Icon = item.icon;
                        const isActive = active === item.id;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => setActive(item.id)}
                              aria-current={isActive ? 'page' : undefined}
                              className={cn(
                                'group relative w-full flex items-center gap-2 rounded-[4px] px-2 py-1.5 text-left text-[13px] transition-colors duration-100',
                                isActive
                                  ? 'bg-sunken font-medium text-ink'
                                  : 'text-ink-secondary hover:bg-sunken/60 hover:text-ink',
                                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                              )}
                            >
                              {/* Left rule indicator. */}
                              <span
                                aria-hidden
                                className={cn(
                                  'absolute inset-y-1.5 left-0 w-[2px] -translate-x-[3px] rounded-sm transition-opacity duration-120',
                                  isActive ? 'bg-accent opacity-100' : 'bg-transparent opacity-0',
                                )}
                              />
                              <Icon className="size-[16px] shrink-0 text-ink-muted group-hover:text-ink-secondary" />
                              <span className="min-w-0 flex-1 truncate">{item.label}</span>
                              <ChevronRight className={cn('size-3 shrink-0 text-ink-muted transition-opacity duration-100', isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100')} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </CardBody>
          </Card>
        </nav>

        {/* Right column: the currently active settings pane. */}
        <section aria-label={current?.label} className="min-w-0 space-y-4">
          <SettingsPaneContent activeId={active} />
        </section>
      </div>
    </div>
  );
}

function SettingsPaneContent({ activeId }: { activeId: string }) {
  switch (activeId) {
    case 'business':
      return <BusinessPane />;
    case 'branches':
      return <GenericPane title="Branches" subtitle="Each branch runs its own POS sessions, cashboxes, and stock." />;
    case 'users':
      return <GenericPane title="Users" subtitle="Manage invitations, account status, and access for this tenant." />;
    case 'roles':
      return <GenericPane title="Roles and permissions" subtitle="Define roles and decide what each role can see and do." />;
    case 'pos':
      return <GenericPane title="POS devices" subtitle="Register terminals, pair hardware, and monitor connectivity." />;
    case 'inventory':
      return <GenericPane title="Inventory defaults" subtitle="Default reorder behaviour, receipt tolerances, and count modes." />;
    case 'sales':
      return <GenericPane title="Sales settings" subtitle="Order defaults, discount policy, and channel configuration." />;
    case 'tax':
      return <GenericPane title="Tax" subtitle="Tax rates, rules, exemptions, and rounding policy." />;
    case 'accounting':
      return <GenericPane title="Accounting" subtitle="Chart of accounts and journal numbering." />;
    case 'payments':
      return <GenericPane title="Payments" subtitle="Payment gateways, settlement, and reconciliation." />;
    case 'notifications':
      return <GenericPane title="Notifications" subtitle="Which events reach users by email, push, or in-app." />;
    case 'subscription':
      return <GenericPane title="Subscription" subtitle="Current plan, usage, and billing history." />;
    default:
      return null;
  }
}

function BusinessPane() {
  return (
    <>
      <Card>
        <div className="border-b border-line px-4 py-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Business profile</h2>
            <p className="mt-0.5 text-xs text-ink-muted">How the business appears on receipts and documents.</p>
          </div>
          <Badge tone="success">
            <span className="size-1.5 rounded-full bg-current" /> Published
          </Badge>
        </div>

        <CardBody className="space-y-6">
          <Fieldset title="Identity" description="Legal and branding details.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Business name" required htmlFor="biz-name">
                <Input id="biz-name" defaultValue="Freebuff Restaurant LLC" />
              </Field>
              <Field label="Display name" htmlFor="biz-display" description="Shown on receipts">
                <Input id="biz-display" defaultValue="Freebuff" />
              </Field>
              <Field label="Tax registration" htmlFor="biz-tax" description="VAT / tax ID">
                <Input id="biz-tax" defaultValue="445-782-132" />
              </Field>
              <Field label="Commercial register" htmlFor="biz-cr">
                <Input id="biz-cr" defaultValue="12345 / Giza" />
              </Field>
            </div>
          </Fieldset>

          <div className="h-px bg-line -mx-4" aria-hidden />

          <Fieldset title="Locale" description="Currency and formatting rules for documents.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Currency" required htmlFor="biz-currency">
                <SelectNative id="biz-currency" defaultValue="EGP">
                  <option value="EGP">Egyptian Pound (EGP)</option>
                  <option value="USD">US Dollar (USD)</option>
                  <option value="AED">UAE Dirham (AED)</option>
                  <option value="SAR">Saudi Riyal (SAR)</option>
                </SelectNative>
              </Field>
              <Field label="Country" htmlFor="biz-country">
                <SelectNative id="biz-country" defaultValue="EG">
                  <option value="EG">Egypt</option>
                  <option value="AE">UAE</option>
                  <option value="SA">Saudi Arabia</option>
                </SelectNative>
              </Field>
              <Field label="Timezone" htmlFor="biz-tz">
                <SelectNative id="biz-tz" defaultValue="Africa/Cairo">
                  <option value="Africa/Cairo">Africa/Cairo (UTC+2)</option>
                  <option value="Asia/Dubai">Asia/Dubai (UTC+4)</option>
                  <option value="Asia/Riyadh">Asia/Riyadh (UTC+3)</option>
                </SelectNative>
              </Field>
            </div>
          </Fieldset>

          <div className="h-px bg-line -mx-4" aria-hidden />

          <Fieldset title="Contact" description="Customer-facing address and phone.">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Phone" htmlFor="biz-phone" className="sm:col-span-1">
                <Input id="biz-phone" defaultValue="+20 2 333 4444" />
              </Field>
              <Field label="Email" htmlFor="biz-email">
                <Input id="biz-email" defaultValue="hello@freebuff.eg" />
              </Field>
              <Field label="Street address" htmlFor="biz-addr" className="sm:col-span-2">
                <Input id="biz-addr" defaultValue="16 Corniche El Nil, Giza" />
              </Field>
              <Field label="Notes" htmlFor="biz-notes" description="Printed on invoice footers" className="sm:col-span-2">
                <Textarea
                  id="biz-notes"
                  defaultValue="Thank you for your business. Returns accepted within 7 days with receipt."
                  rows={3}
                />
              </Field>
            </div>
          </Fieldset>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="ghost" size="md">Discard changes</Button>
            <Button variant="primary" size="md">
              <Save className="size-3.5" /> Save changes
            </Button>
          </div>
        </CardBody>
      </Card>
    </>
  );
}

function GenericPane({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <Card>
      <div className="border-b border-line px-4 py-3">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
      </div>
      <CardBody>
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-[4px] bg-sunken text-ink-muted">
            <ShieldCheck className="size-4" />
          </div>
          <p className="text-sm font-medium text-ink">{title} settings are coming next</p>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink-muted">
            The form is wired to the sidebar category, title, and save bar so it can be filled in without moving anything.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <Button variant="secondary" size="sm">Learn more</Button>
            <NavLink to="/dashboard" className={buttonClass('ghost', 'sm')}>
              Back to dashboard
            </NavLink>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

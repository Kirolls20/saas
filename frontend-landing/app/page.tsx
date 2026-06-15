"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Boxes,
  Calculator,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Gift,
  Layers3,
  Mail,
  Menu,
  MessageCircle,
  Play,
  PlugZap,
  Receipt,
  ScanBarcode,
  Shield,
  Sparkles,
  Star,
  TableProperties,
  Target,
  TrendingUp,
  Users,
  Utensils,
  WalletCards,
  X,
  Zap
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import clsx from "clsx";
import { LocaleProvider, useDictionary } from "@/components/providers/locale-provider";
import { LocaleDocument } from "@/components/locale-document";
import { ThemeToggle } from "@/components/theme-toggle";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ScrollProgress } from "@/components/scroll-progress";
import { TiltCard } from "@/components/interactive/tilt-card";
//import { RoiCalculator } from "@/components/interactive/roi-calculator";
import { PainPointSolver } from "@/components/interactive/pain-point-solver";
import { ModuleExplorer } from "@/components/interactive/module-explorer";
import { BranchComparison } from "@/components/interactive/branch-comparison";
import { useActiveSection } from "@/components/use-active-section";
import { getDictionary, type Locale, type VerticalKey } from "@/lib/i18n";
import { CASE_STUDY_ACCENTS, getVerticalList, resolveVertical, type SelectedVertical } from "@/lib/vertical-utils";
import { ui } from "@/lib/ui-classes";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
const CALENDLY_URL = process.env.NEXT_PUBLIC_CALENDLY_URL || "https://calendly.com/nexpos/demo";
const DEMO_VIDEO_URL = process.env.NEXT_PUBLIC_DEMO_VIDEO_URL || "https://www.youtube.com/embed/dQw4w9WgXcQ";

const OUTCOME_ICONS = [TrendingUp, Target, Zap, BarChart3] as const;
const PILLAR_ICONS = [Receipt, Boxes, WalletCards, Gift, Users, BarChart3] as const;
const BAR_HEIGHTS = [36, 56, 42, 72, 60, 88, 78];

const COMMAND_CENTER_DATA: Record<string, {
  stats: Array<{ label: string; value: string; trend: string; alert?: boolean }>;
  activities: Array<{ icon: typeof Receipt; text: string; time: string }>;
  topSellers: Array<{ name: string; qty: string }>;
  alerts: Array<{ item: string; detail: string }>;
}> = {
  supermarket: {
    stats: [
      { label: "Revenue", value: "EGP 89,420", trend: "+6% vs yesterday" },
      { label: "Transactions", value: "1,247", trend: "+4% vs yesterday" },
      { label: "Basket Size", value: "EGP 72", trend: "on target" },
      { label: "Alerts", value: "5", trend: "items need reorder", alert: true },
    ],
    activities: [
      { icon: Receipt, text: "Bulk sale — 24 items — EGP 1,840", time: "1 min ago" },
      { icon: Boxes, text: "Rice 5kg — reorder threshold hit", time: "4 min ago" },
      { icon: Gift, text: "Loyalty #4821 — 200 pts redeemed", time: "7 min ago" },
      { icon: TrendingUp, text: "Olive oil promo — +18% lift today", time: "12 min ago" },
      { icon: Users, text: "Delivery received — FreshCo supplier", time: "18 min ago" },
    ],
    topSellers: [
      { name: "Rice 5kg", qty: "×234" },
      { name: "Olive Oil 1L", qty: "×189" },
      { name: "Eggs 30-pack", qty: "×156" },
    ],
    alerts: [
      { item: "Rice 5kg", detail: "45 bags left" },
      { item: "Cooking Oil", detail: "22 bottles left" },
      { item: "Fresh Milk", detail: "18 cartons left" },
    ],
  },
  pharmacy: {
    stats: [
      { label: "Revenue", value: "EGP 18,650", trend: "+9% vs yesterday" },
      { label: "Prescriptions", value: "142", trend: "+12% vs yesterday" },
      { label: "Avg Rx Value", value: "EGP 131", trend: "on target" },
      { label: "Expiry", value: "4", trend: "items within 30 days", alert: true },
    ],
    activities: [
      { icon: Receipt, text: "Prescription #892 — EGP 340", time: "1 min ago" },
      { icon: Shield, text: "Cold chain verified — Insulin batch", time: "3 min ago" },
      { icon: FileText, text: "Insurance claim submitted — EGP 280", time: "6 min ago" },
      { icon: AlertTriangle, text: "Batch A21 Paracetamol — 30 days to expiry", time: "10 min ago" },
      { icon: BadgeCheck, text: "Supplier delivery verified — 48 items", time: "15 min ago" },
    ],
    topSellers: [
      { name: "Paracetamol 500mg", qty: "×89" },
      { name: "Vitamin D3", qty: "×67" },
      { name: "Insulin Pen", qty: "×45" },
    ],
    alerts: [
      { item: "Paracetamol Batch A21", detail: "30 days to expiry" },
      { item: "Insulin Pen B12", detail: "45 days to expiry" },
      { item: "Amoxicillin Batch C7", detail: "60 days to expiry" },
    ],
  },
  restaurant: {
    stats: [
      { label: "Revenue", value: "EGP 42,800", trend: "+15% vs yesterday" },
      { label: "Covers", value: "286", trend: "+10% vs yesterday" },
      { label: "Avg Ticket", value: "EGP 150", trend: "on target" },
      { label: "Kitchen", value: "8", trend: "orders in queue", alert: true },
    ],
    activities: [
      { icon: Receipt, text: "Table 12 — Order #1247 — EGP 680", time: "1 min ago" },
      { icon: Utensils, text: "Kitchen: Table 5 appetizers fired", time: "3 min ago" },
      { icon: WalletCards, text: "Split payment — Table 8 — 3 cards", time: "5 min ago" },
      { icon: Boxes, text: "Delivery order #D-89 — dispatched", time: "8 min ago" },
      { icon: Star, text: "5-star review received — Google", time: "12 min ago" },
    ],
    topSellers: [
      { name: "Chicken Shawarma", qty: "×89" },
      { name: "Caesar Salad", qty: "×67" },
      { name: "Grilled Salmon", qty: "×45" },
    ],
    alerts: [
      { item: "Salmon fillets", detail: "8 portions left" },
      { item: "Caesar dressing", detail: "2 liters left" },
      { item: "Truffle oil", detail: "1 bottle left" },
    ],
  },
  cafe: {
    stats: [
      { label: "Revenue", value: "EGP 24,850", trend: "+12% vs yesterday" },
      { label: "Orders", value: "186", trend: "+8% vs yesterday" },
      { label: "Avg Ticket", value: "EGP 134", trend: "on target" },
      { label: "Alerts", value: "3", trend: "items low stock", alert: true },
    ],
    activities: [
      { icon: Receipt, text: "Order #1247 — Oat Latte + Croissant — EGP 285", time: "2 min ago" },
      { icon: TrendingUp, text: "Oat Latte — 12% of daily sales volume", time: "5 min ago" },
      { icon: Boxes, text: "Croissant stock — 15 units remaining", time: "8 min ago" },
      { icon: Users, text: "Mariam clocked in — morning shift", time: "14 min ago" },
      { icon: Gift, text: "+50 loyalty pts awarded — Ahmed K.", time: "18 min ago" },
    ],
    topSellers: [
      { name: "Oat Latte", qty: "×47" },
      { name: "Croissant", qty: "×38" },
      { name: "Iced Americano", qty: "×31" },
    ],
    alerts: [
      { item: "Oat Milk", detail: "4 cartons left" },
      { item: "Croissant dough", detail: "15 units left" },
      { item: "Vanilla syrup", detail: "2 bottles left" },
    ],
  },
  enterprise: {
    stats: [
      { label: "Revenue", value: "EGP 2.4M", trend: "+3% vs last month" },
      { label: "Entities", value: "42", trend: "active & synced" },
      { label: "Sync Health", value: "99.9%", trend: "uptime this month" },
      { label: "Alerts", value: "2", trend: "items need review", alert: true },
    ],
    activities: [
      { icon: BadgeCheck, text: "Monthly consolidation complete — all entities", time: "2 min ago" },
      { icon: Boxes, text: "Alex branch synced — 234 transactions", time: "5 min ago" },
      { icon: FileText, text: "P&L report generated — Cairo region", time: "8 min ago" },
      { icon: Shield, text: "Audit trail: 12 entries verified", time: "12 min ago" },
      { icon: AlertTriangle, text: "Sync delay detected — Alex branch", time: "15 min ago" },
    ],
    topSellers: [
      { name: "Cairo Branch", qty: "EGP 890k" },
      { name: "Alex Branch", qty: "EGP 650k" },
      { name: "Giza Branch", qty: "EGP 520k" },
    ],
    alerts: [
      { item: "Alex sync delay", detail: "2 min behind" },
      { item: "Cairo budget", detail: "95% utilized" },
    ],
  },
};
const JOURNEY_STEPS = [
  {
    id: "pos",
    label: "POS",
    title: "A sale starts at the counter",
    description: "Fast checkout captures items, customer, payment, discounts, cashier, branch, and tax in one clean transaction.",
    icon: Receipt,
    accent: "from-emerald-500 to-teal-500",
    operatorView: ["Cart: 3 items", "Payment: card + cash", "Customer: loyalty matched"],
    backOffice: ["Receipt issued", "Cash drawer balanced", "Transaction locked for audit"],
    impact: "Every downstream module receives trusted sales data instantly."
  },
  {
    id: "inventory",
    label: "Inventory",
    title: "Stock updates automatically",
    description: "Inventory moves the moment the sale closes, including batches, ingredients, variants, warehouses, and reorder points.",
    icon: Boxes,
    accent: "from-blue-500 to-cyan-500",
    operatorView: ["SKU reduced by 3", "Low-stock alert created", "Transfer suggested"],
    backOffice: ["Supplier reorder draft", "Shrinkage watchlist", "Branch availability synced"],
    impact: "You see what is selling, what is missing, and what needs action before shelves go empty."
  },
  {
    id: "accounting",
    label: "Accounting",
    title: "Finance posts without duplicate entry",
    description: "Sales, tax, discounts, cost of goods, payments, and settlement data flow into accurate financial reporting.",
    icon: Calculator,
    accent: "from-indigo-500 to-blue-500",
    operatorView: ["Revenue journal ready", "Tax liability updated", "COGS calculated"],
    backOffice: ["Daily close packet", "Payment reconciliation", "P&L impact visible"],
    impact: "Month-end gets calmer because finance is built from operational truth, not manual exports."
  },
  {
    id: "crm",
    label: "CRM",
    title: "Customers become relationships",
    description: "Every purchase updates profiles, loyalty points, segments, campaigns, and next-best offers automatically.",
    icon: Gift,
    accent: "from-fuchsia-500 to-violet-500",
    operatorView: ["Points earned: 45", "Favorite category updated", "Offer eligibility checked"],
    backOffice: ["Win-back audience built", "Repeat rate tracked", "Campaign ROI measured"],
    impact: "Marketing knows who bought, what they prefer, and which offer should bring them back."
  },
  {
    id: "hr",
    label: "HR",
    title: "People and permissions stay aligned",
    description: "Cashier activity, commissions, attendance, shift controls, and role permissions connect directly to performance.",
    icon: Users,
    accent: "from-amber-500 to-orange-500",
    operatorView: ["Cashier sale attributed", "Commission rule applied", "Shift exception flagged"],
    backOffice: ["Payroll inputs prepared", "Permission audit trail", "Team performance report"],
    impact: "Managers can reward performance, reduce risk, and control access by branch or role."
  },
  {
    id: "insights",
    label: "Insights",
    title: "Leaders see the full business picture",
    description: "Executives get live dashboards across sales, margin, inventory, staff, customers, and finance without stitching reports together.",
    icon: TableProperties,
    accent: "from-slate-700 to-slate-950",
    operatorView: ["Live margin trend", "Top branch variance", "Forecast risk highlighted"],
    backOffice: ["Board-ready KPIs", "Multi-location comparison", "Action queue by owner"],
    impact: "The business moves from reactive reporting to confident daily decisions."
  }
] as const;

function cn(...inputs: Array<string | undefined | false | null>) {
  return twMerge(clsx(inputs));
}

function isVertical(value: string | null): value is Exclude<VerticalKey, "default"> {
  return !!value && ["supermarket", "pharmacy", "restaurant", "cafe", "enterprise"].includes(value);
}

async function postToApi(path: string, payload: Record<string, string>) {
  if (!API_BASE) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    return { ok: true, fallback: true };
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Request failed");
  }

  return response.json();
}

function Section({
  id,
  eyebrow,
  title,
  description,
  children,
  className
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("px-4 py-20 sm:px-6 lg:px-8 lg:py-28", className)}>
      <div className="mx-auto max-w-7xl">
        {(eyebrow || title) && (
          <div className="mx-auto mb-14 max-w-3xl text-center">
            {eyebrow && (
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">{eyebrow}</p>
            )}
            {title && (
              <h2 className={`text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-tight ${ui.textPrimary}`}>
                {title}
              </h2>
            )}
            {description && <p className={`mt-5 text-lg leading-8 ${ui.textSecondary}`}>{description}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
      whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:ring-offset-2",
        variant === "primary" && ui.btnPrimary,
        variant === "secondary" && ui.btnSecondary,
        variant === "ghost" && ui.btnGhost,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function Header({ onDemo, onSales }: { onDemo: () => void; onSales: () => void }) {
  const [open, setOpen] = useState(false);
  const dict = useDictionary();
  const active = useActiveSection();
  const nav = [
    { label: dict.nav.productTour ?? "Product tour", href: "#journey", id: "journey" },
    { label: dict.nav.why, href: "#why", id: "why" },
    { label: dict.nav.platform, href: "#platform", id: "platform" },
    { label: dict.nav.solutions, href: "#solutions", id: "solutions" },
    { label: dict.nav.pricing, href: "#pricing", id: "pricing" }
  ];

  return (
    <header className={`sticky top-0 z-50 ${ui.header}`}>
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8" aria-label="Main navigation">
        <a href="#" className="flex items-center gap-3" aria-label="NexPOS home">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm dark:bg-emerald-600">
            <Layers3 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className={`text-lg font-bold tracking-tight ${ui.textPrimary}`}>NexPOS</span>
        </a>
        <div className="hidden items-center gap-0.5 lg:flex">
          {nav.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition",
                active === item.id ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300" : cn(ui.textSecondary, "hover:bg-[rgb(var(--elevated))] hover:text-[rgb(var(--foreground))]")
              )}
            >
              {item.label}
            </a>
          ))}
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <ThemeToggle />
          <LocaleSwitcher />
          <Button variant="ghost" onClick={onDemo}>
            <Play className="h-4 w-4" /> {dict.nav.watchDemo}
          </Button>
          <Button variant="primary" onClick={() => document.getElementById("final-cta")?.scrollIntoView({ behavior: "smooth" })}>
            {dict.nav.startTrial}
          </Button>
        </div>
        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <LocaleSwitcher />
          <button className={`rounded-lg p-2 ${ui.textPrimary}`} onClick={() => setOpen((value) => !value)} aria-label={dict.nav.menu}>
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={`overflow-hidden border-t lg:hidden ${ui.border} ${ui.surface}`}
          >
            <div className="mx-auto grid max-w-7xl gap-1 px-4 py-4">
              {nav.map((item) => (
                <a
                  key={item.label}
                  onClick={() => setOpen(false)}
                  href={item.href}
                  className={`rounded-xl px-3 py-3 text-sm font-semibold hover:bg-[rgb(var(--elevated))] ${ui.textPrimary}`}
                >
                  {item.label}
                </a>
              ))}
              <div className={`mt-2 grid gap-2 border-t pt-4 ${ui.border}`}>
                <Button variant="secondary" onClick={onDemo}>
                  {dict.nav.watchDemo}
                </Button>
                <Button onClick={onSales}>{dict.nav.talkSales}</Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero({
  vertical,
  setVertical,
  onDemo,
  onSales
}: {
  vertical: SelectedVertical;
  setVertical: (key: Exclude<VerticalKey, "default">) => void;
  onDemo: () => void;
  onSales: () => void;
}) {
  const dict = useDictionary();

  return (
    <section className={cn("relative overflow-hidden bg-gradient-to-b px-4 pb-8 pt-12 sm:px-6 lg:px-8 lg:pb-12 lg:pt-20", vertical.soft)}>
      <div className="premium-grid absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <Reveal>
            <div>
              <div className={`mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shadow-sm ${ui.border} ${ui.surface} ${ui.textSecondary}`}>
                <Sparkles className="h-4 w-4 text-emerald-600" />
                {dict.hero.badge}
              </div>
              <h1 className={`max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08] ${ui.textPrimary}`}>
                {vertical.headline || dict.defaultVertical.headline}
              </h1>
              <p className={`mt-6 max-w-2xl text-lg leading-8 ${ui.textSecondary}`}>{dict.hero.subheadline}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Button className="min-w-[200px]" onClick={() => document.getElementById("final-cta")?.scrollIntoView({ behavior: "smooth" })}>
                  {dict.hero.ctaPrimary}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
                <Button variant="secondary" onClick={onDemo}>
                  <Play className="h-4 w-4" /> {dict.hero.ctaSecondary}
                </Button>
              </div>
              <p className={`mt-4 text-sm ${ui.textMuted}`}>
                {dict.hero.footnote}{" "}
                <button type="button" onClick={onSales} className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">
                  {dict.hero.talkSales}
                </button>
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <LiveDemo vertical={vertical} setVertical={setVertical} />
          </Reveal>
        </div>
        <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
     
          
        </div>
      </div>
    </section>
  );
}

function LiveDemo({ vertical, setVertical }: { vertical: SelectedVertical; setVertical: (key: Exclude<VerticalKey, "default">) => void }) {
  const dict = useDictionary();
  const verticals = getVerticalList(dict);
  const data = COMMAND_CENTER_DATA[vertical.key] ?? COMMAND_CENTER_DATA.cafe;

  return (
    <TiltCard>
      <div className={`rounded-2xl border p-2 shadow-lift ${ui.border} ${ui.surface}`}>
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 text-white">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-400">{dict.hero.livePreview}</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight">{dict.hero.commandCenter}</h2>
            </div>
            <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 2, repeat: Infinity }} className="rounded-full bg-emerald-400/15 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
              {dict.hero.liveSync}
            </motion.div>
          </div>
          <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
            {verticals.map((item) => (
              <button
                key={item.key}
                onClick={() => setVertical(item.key)}
                className={cn(
                  "min-w-fit rounded-lg border px-3 py-2 text-xs font-semibold transition hover:scale-105",
                  item.key === vertical.key ? "border-white bg-white text-slate-950" : "border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {data.stats.map((stat) => (
              <div key={stat.label} className="rounded-lg bg-white/[0.06] p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-400">{stat.label}</p>
                <p className="mt-1 text-base font-bold tracking-tight">{stat.value}</p>
                <p className={cn("mt-0.5 text-[11px] font-medium", stat.alert ? "text-amber-400" : "text-emerald-400")}>
                  {stat.trend}
                </p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
            <div className="rounded-xl bg-white/[0.04] p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                <p className="text-xs font-semibold text-slate-300">{dict.hero.activityFeed}</p>
              </div>
              <div className="space-y-2.5">
                {data.activities.map((activity, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/[0.08]">
                      <activity.icon className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium text-slate-200">{activity.text}</p>
                      <p className="text-[10px] text-slate-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-xl bg-white/[0.04] p-4">
                <p className="mb-3 text-xs font-semibold text-slate-300">{dict.hero.topSellers}</p>
                <div className="space-y-2">
                  {data.topSellers.map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.08] text-[10px] font-bold text-slate-400">{i + 1}</span>
                        <span className="text-xs font-medium text-slate-200">{item.name}</span>
                      </div>
                      <span className="text-xs font-bold" style={{ color: vertical.accent }}>{item.qty}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-4">
                <div className="mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
                  <p className="text-xs font-semibold text-amber-300">{dict.hero.lowStockAlerts}</p>
                </div>
                <div className="space-y-2">
                  {data.alerts.map((alert, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-200">{alert.item}</span>
                      <span className="text-[11px] font-semibold text-amber-400">{alert.detail}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button className="mt-4 w-full rounded-lg py-2.5 text-sm font-semibold text-white transition hover:opacity-90" style={{ backgroundColor: vertical.accent }}>
            {dict.hero.viewDashboard}
          </button>
        </div>
      </div>
    </TiltCard>
  );
}

function WhyNexPOS() {
  const dict = useDictionary();

  return (
    <Section id="why" eyebrow={dict.why.eyebrow} title={dict.why.title} description={dict.why.description} className={ui.surface}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {dict.why.outcomes.map((item, index) => {
          const Icon = OUTCOME_ICONS[index];
          return (
            <Reveal key={item.title} delay={index * 0.06}>
              <TiltCard>
                <div className={`group h-full p-6 ${ui.card} ${ui.cardHover}`}>
                  <div className="mb-4 inline-flex rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className={`text-lg font-semibold tracking-tight ${ui.textPrimary}`}>{item.title}</h3>
                  <p className={`mt-3 text-sm leading-7 ${ui.textSecondary}`}>{item.description}</p>
                </div>
              </TiltCard>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

function HowItWorks() {
  const dict = useDictionary();

  return (
    <Section eyebrow={dict.howItWorks.eyebrow} title={dict.howItWorks.title} description={dict.howItWorks.description} className={ui.sectionAlt}>
      <div className="grid gap-8 lg:grid-cols-3">
        {dict.howItWorks.steps.map((item, index) => (
          <Reveal key={item.step} delay={index * 0.08}>
            <div className={`relative h-full p-8 ${ui.card}`}>
              <span className="text-sm font-bold text-emerald-600">{item.step}</span>
              <h3 className={`mt-4 text-xl font-semibold tracking-tight ${ui.textPrimary}`}>{item.title}</h3>
              <p className={`mt-3 text-sm leading-7 ${ui.textSecondary}`}>{item.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function PlatformOverview() {
  const dict = useDictionary();

  return (
    <Section id="platform" eyebrow={dict.platform.eyebrow} title={dict.platform.title} description={dict.platform.description} className={ui.surface}>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dict.platform.pillars.map((pillar, index) => {
          const Icon = PILLAR_ICONS[index];
          return (
            <Reveal key={pillar.title} delay={index * 0.05}>
              <div className={`h-full p-6 ${ui.card} ${ui.cardHover}`}>
                <div className="mb-4 inline-flex rounded-xl bg-slate-950 p-2.5 text-white dark:bg-emerald-600">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className={`text-lg font-semibold tracking-tight ${ui.textPrimary}`}>{pillar.title}</h3>
                <p className={`mt-2 text-sm leading-7 ${ui.textSecondary}`}>{pillar.description}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
      <Reveal delay={0.2}>
        <div className="mt-12 rounded-2xl border border-slate-200/80 bg-gradient-to-br from-slate-950 to-slate-900 p-8 text-white lg:p-10 dark:border-slate-700">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <BadgeCheck className="h-8 w-8 text-emerald-400" />
              <h3 className="mt-4 text-2xl font-semibold tracking-tight">{dict.platform.reliabilityTitle}</h3>
              <p className="mt-3 max-w-2xl leading-7 text-slate-300">{dict.platform.reliabilityDescription}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {dict.platform.reliabilityItems.map((item) => (
                <div key={item} className="flex items-center gap-2.5 rounded-xl bg-white/10 px-4 py-3 text-sm font-medium">
                  <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}

function ProductJourney() {
  const [active, setActive] = useState(0);
  const dict = useDictionary();
  const labels = dict.journey ?? {
    eyebrow: "Interactive product tour",
    title: "See how one POS transaction powers the whole back office",
    description:
      "Click through the workflow to understand exactly what a cashier, manager, accountant, HR lead, and operator get from NexPOS.",
    operatorView: "What the operator sees",
    backOfficeView: "What back office receives",
    liveSync: "Live sync across modules"
  };
  const step = JOURNEY_STEPS[active];
  const Icon = step.icon;

  return (
    <Section
      id="journey"
      eyebrow={labels.eyebrow}
      title={labels.title}
      description={labels.description}
      className={ui.sectionAlt}
    >
      <div className="grid gap-6 lg:grid-cols-[0.42fr_0.58fr] lg:items-start">
        <div className={`p-3 ${ui.card}`}>
          <div className="grid gap-2">
            {JOURNEY_STEPS.map((item, index) => {
              const StepIcon = item.icon;
              const selected = active === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActive(index)}
                  className={cn(
                    "group grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-xl border p-4 text-start transition-all",
                    selected
                      ? "border-emerald-400 bg-emerald-50 shadow-sm dark:border-emerald-500/70 dark:bg-emerald-950/40"
                      : cn(ui.border, "bg-[rgb(var(--surface))] hover:-translate-y-0.5 hover:border-emerald-300 dark:hover:border-emerald-700")
                  )}
                  aria-pressed={selected}
                >
                  <span className={cn("flex h-10 w-10 items-center justify-center rounded-lg text-white shadow-sm bg-gradient-to-br", item.accent)}>
                    <StepIcon className="h-4 w-4" />
                  </span>
                  <span>
                    <span className={`block text-sm font-semibold ${ui.textPrimary}`}>{item.label}</span>
                    <span className={`mt-0.5 block text-xs leading-5 ${ui.textMuted}`}>{item.title}</span>
                  </span>
                  <span className={cn("h-2.5 w-2.5 rounded-full", selected ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-600")} />
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.28 }}
            className={`overflow-hidden ${ui.card}`}
          >
            <div className={cn("bg-gradient-to-br p-6 text-white sm:p-8", step.accent)}>
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/90">
                    <Icon className="h-3.5 w-3.5" />
                    {step.label}
                  </div>
                  <h3 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">{step.title}</h3>
                  <p className="mt-3 max-w-2xl leading-7 text-white/82">{step.description}</p>
                </div>
                <div className="rounded-xl bg-white/15 px-4 py-3 text-sm font-semibold backdrop-blur">
                  Step {active + 1} / {JOURNEY_STEPS.length}
                </div>
              </div>
            </div>

            <div className="grid gap-0 lg:grid-cols-2">
              <div className={`border-b p-6 sm:p-8 lg:border-b-0 lg:border-e ${ui.border}`}>
                <p className={`mb-4 flex items-center gap-2 text-sm font-semibold ${ui.textPrimary}`}>
                  <ScanBarcode className="h-4 w-4 text-emerald-600" />
                  {labels.operatorView}
                </p>
                <div className="space-y-3">
                  {step.operatorView.map((item) => (
                    <motion.div
                      key={item}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${ui.border} bg-[rgb(var(--elevated)/0.55)]`}
                    >
                      <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span className={`text-sm font-medium ${ui.textPrimary}`}>{item}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <p className={`mb-4 flex items-center gap-2 text-sm font-semibold ${ui.textPrimary}`}>
                  <FileText className="h-4 w-4 text-blue-600" />
                  {labels.backOfficeView}
                </p>
                <div className="space-y-3">
                  {step.backOffice.map((item) => (
                    <motion.div
                      key={item}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${ui.border} bg-[rgb(var(--surface))]`}
                    >
                      <ArrowRight className="h-4 w-4 shrink-0 text-blue-600 rtl:rotate-180" />
                      <span className={`text-sm font-medium ${ui.textPrimary}`}>{item}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <div className={`border-t p-6 sm:p-8 ${ui.border}`}>
              <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
                <p className={`text-base font-semibold leading-7 ${ui.textPrimary}`}>{step.impact}</p>
                <div className="flex min-w-64 items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                  <Zap className="h-4 w-4" />
                  {labels.liveSync}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Section>
  );
}

function Solutions({ selected, setSelected }: { selected: SelectedVertical; setSelected: (key: Exclude<VerticalKey, "default">) => void }) {
  const dict = useDictionary();
  const verticals = getVerticalList(dict);
  const activeKey = selected.key === "default" ? verticals[0].key : selected.key;
  const display = selected.key === "default" ? verticals[0] : (selected as (typeof verticals)[number]);

  return (
    <Section id="solutions" eyebrow={dict.solutions.eyebrow} title={dict.solutions.title} description={dict.solutions.description} className={ui.surface}>
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {verticals.map((vertical) => (
          <button
            key={vertical.key}
            onClick={() => setSelected(vertical.key)}
            className={cn(
              "min-w-fit rounded-xl border px-4 py-2.5 text-sm font-semibold transition hover:scale-105",
              activeKey === vertical.key ? "border-slate-950 bg-slate-950 text-white shadow-sm dark:border-emerald-500 dark:bg-emerald-600" : cn(ui.border, ui.surface, ui.textSecondary, "hover:border-emerald-300")
            )}
          >
            {vertical.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={display.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28 }} className="grid gap-8 lg:grid-cols-2">
          <div className={`rounded-2xl p-8 ${ui.card} bg-[rgb(var(--elevated)/0.5)]`}>
            <p className="text-sm font-semibold" style={{ color: display.accent }}>
              {dict.solutions.builtFor} {display.persona}
            </p>
            <h3 className={`mt-3 text-2xl font-semibold tracking-tight ${ui.textPrimary}`}>{display.headline}</h3>
            <p className={`mt-4 leading-7 ${ui.textSecondary}`}>{display.problem}</p>
            <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {display.features.map((feature) => (
                <div key={feature} className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 ${ui.card}`}>
                  <Check className="h-4 w-4 shrink-0" style={{ color: display.accent }} />
                  <span className={`text-sm font-medium ${ui.textPrimary}`}>{feature}</span>
                </div>
              ))}
            </div>
            <blockquote className={`mt-8 rounded-xl p-5 ${ui.card}`}>
              <div className="mb-3 flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className={`text-sm leading-7 ${ui.textSecondary}`}>&ldquo;{display.testimonial.quote}&rdquo;</p>
              <footer className={`mt-4 text-sm ${ui.textMuted}`}>
                <span className={`font-semibold ${ui.textPrimary}`}>{display.testimonial.person}</span>
                <span> · {display.testimonial.role}, {display.testimonial.company}</span>
              </footer>
            </blockquote>
          </div>
          <ScreenshotPreview vertical={display} />
        </motion.div>
      </AnimatePresence>
    </Section>
  );
}

function ScreenshotPreview({ vertical }: { vertical: SelectedVertical & { accent: string; label: string } }) {
  const dict = useDictionary();
  const [index, setIndex] = useState(0);
  const screens = dict.solutions.screens;

  useEffect(() => {
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % screens.length), 4000);
    return () => window.clearInterval(timer);
  }, [screens.length]);

  return (
    <TiltCard>
      <div className={`rounded-2xl p-5 shadow-lift ${ui.card}`}>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${ui.textMuted}`}>{vertical.label}</p>
            <h3 className={`mt-1 text-lg font-semibold tracking-tight ${ui.textPrimary}`}>{screens[index]}</h3>
          </div>
          <div className="flex gap-1.5">
            {screens.map((screen, screenIndex) => (
              <button key={screen} onClick={() => setIndex(screenIndex)} className={cn("h-2 rounded-full transition-all", screenIndex === index ? "w-6 bg-slate-950 dark:bg-emerald-500" : "w-2 bg-slate-200 dark:bg-slate-700")} aria-label={screen} />
            ))}
          </div>
        </div>
        <div className={`overflow-hidden rounded-xl border ${ui.border} bg-[rgb(var(--elevated))]`}>
          <div className={`border-b px-4 py-3 ${ui.border} ${ui.surface}`}>
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-[0.8fr_1fr]">
            <div className="space-y-2">
              {vertical.demoRows.map((row) => (
                <div key={row} className={`rounded-lg p-3 shadow-sm ${ui.surface}`}>
                  <p className={`text-[10px] font-medium uppercase tracking-wider ${ui.textMuted}`}>{vertical.label}</p>
                  <p className={`mt-1 text-xs font-semibold ${ui.textPrimary}`}>{row}</p>
                </div>
              ))}
            </div>
            <div className={`rounded-lg p-4 shadow-sm ${ui.surface}`}>
              <div className="mb-3 flex items-center justify-between">
                <span className={`text-xs font-semibold ${ui.textPrimary}`}>{dict.solutions.marginTrend}</span>
                <span className="rounded-full px-2.5 py-1 text-[10px] font-bold text-white" style={{ backgroundColor: vertical.accent }}>+18.4%</span>
              </div>
              <div className="flex h-44 items-end gap-2">
                {[42, 64, 58, 76, 68, 90, 84, 96].map((height, barIndex) => (
                  <motion.div key={barIndex} initial={{ height: 0 }} whileInView={{ height: `${height}%` }} viewport={{ once: true }} transition={{ delay: barIndex * 0.05 }} className="flex-1 rounded-t-md bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-t-md" style={{ backgroundColor: vertical.accent }} />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </TiltCard>
  );
}

function Results() {
  const dict = useDictionary();
  const verticals = getVerticalList(dict);

  return (
    <Section id="results" eyebrow={dict.results.eyebrow} title={dict.results.title} description={dict.results.description} className={ui.sectionAlt}>
      <div className="grid gap-6 lg:grid-cols-3">
        {dict.results.caseStudies.map((study, index) => (
          <Reveal key={study.company} delay={index * 0.08}>
            <TiltCard>
              <article className={`flex h-full flex-col p-7 ${ui.card} ${ui.cardHover}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className={`text-xs font-semibold uppercase tracking-wider ${ui.textMuted}`}>{study.industry}</p>
                    <h3 className={`mt-1 text-lg font-semibold tracking-tight ${ui.textPrimary}`}>{study.company}</h3>
                  </div>
                  <div className="text-end">
                    <p className="text-2xl font-bold tracking-tight" style={{ color: CASE_STUDY_ACCENTS[index] }}>{study.metric}</p>
                    <p className={`text-[11px] font-medium ${ui.textMuted}`}>{study.metricLabel}</p>
                  </div>
                </div>
                <h4 className={`mt-5 text-base font-semibold ${ui.textPrimary}`}>{study.headline}</h4>
                <p className={`mt-2 flex-1 text-sm leading-7 ${ui.textSecondary}`}>{study.summary}</p>
                <a href="#final-cta" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400">
                  {dict.results.readStory} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </a>
              </article>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {verticals.slice(0, 3).map((vertical, index) => (
          <Reveal key={vertical.key} delay={index * 0.06}>
            <div className={`p-6 ${ui.card}`}>
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className={`mt-4 leading-7 ${ui.textSecondary}`}>&ldquo;{vertical.testimonial.quote}&rdquo;</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white" style={{ backgroundColor: vertical.accent }}>
                  {vertical.testimonial.person.split(" ").map((part) => part[0]).join("")}
                </div>
                <div>
                  <p className={`font-semibold ${ui.textPrimary}`}>{vertical.testimonial.person}</p>
                  <p className={`text-sm ${ui.textMuted}`}>{vertical.testimonial.role}, {vertical.testimonial.company}</p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

function SecurityTrust() {
  const dict = useDictionary();
  const icons = [Shield, BadgeCheck, ClipboardCheck] as const;

  return (
    <Section eyebrow={dict.security.eyebrow} title={dict.security.title} className={ui.surface}>
      <div className="mx-auto grid max-w-4xl gap-6 sm:grid-cols-3">
        {dict.security.items.map((item, index) => {
          const Icon = icons[index];
          return (
            <Reveal key={item.title} delay={index * 0.06}>
              <div className="text-center">
                <div className="mx-auto mb-4 inline-flex rounded-2xl bg-slate-950 p-3 text-white dark:bg-emerald-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className={`font-semibold ${ui.textPrimary}`}>{item.title}</h3>
                <p className={`mt-2 text-sm leading-6 ${ui.textSecondary}`}>{item.description}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

function PainPoints() {
  const dict = useDictionary();

  return (
    <Section eyebrow={dict.painPoints.eyebrow} title={dict.painPoints.title} description={dict.painPoints.description} className={ui.surface}>
      <div className="mx-auto max-w-3xl">
        <PainPointSolver />
      </div>
    </Section>
  );
}

function ModuleExplorerSection() {
  const dict = useDictionary();

  return (
    <Section id="modules" eyebrow={dict.moduleExplorer.eyebrow} title={dict.moduleExplorer.title} description={dict.moduleExplorer.description} className={ui.surface}>
      <ModuleExplorer />
    </Section>
  );
}

function BranchComparisonSection() {
  const dict = useDictionary();

  return (
    <Section eyebrow={dict.branchComparison.eyebrow} title={dict.branchComparison.title} description={dict.branchComparison.description} className={ui.sectionAlt}>
      <div className="mx-auto max-w-3xl">
        <BranchComparison />
      </div>
    </Section>
  );
}

function Pricing() {
  const [annual, setAnnual] = useState(false);
  const dict = useDictionary();

  return (
    <Section id="pricing" eyebrow={dict.pricing.eyebrow} title={dict.pricing.title} description={dict.pricing.description} className={ui.sectionAlt}>
      <div className="mb-10 flex justify-center">
        <div className={`inline-flex rounded-xl border p-1 shadow-sm ${ui.border} ${ui.surface}`}>
          {[
            { label: dict.pricing.monthly, value: false },
            { label: dict.pricing.annual, value: true }
          ].map((option) => (
            <button
              key={option.label}
              className={cn("rounded-lg px-5 py-2.5 text-sm font-semibold transition", annual === option.value ? "bg-slate-950 text-white shadow-sm dark:bg-emerald-600" : cn(ui.textMuted, "hover:text-[rgb(var(--foreground))]"))}
              onClick={() => setAnnual(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {dict.pricing.plans.map((plan) => (
          <Reveal key={plan.name}>
            <TiltCard>
              <div className={cn("relative flex h-full flex-col p-8", ui.card, plan.popular && "border-emerald-500/50 shadow-lift ring-1 ring-emerald-500/20")}>
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-4 py-1 text-xs font-bold text-white">{dict.pricing.mostPopular}</span>
                )}
                <h3 className={`text-xl font-semibold tracking-tight ${ui.textPrimary}`}>{plan.name}</h3>
                <div className="mt-4">
                  {plan.price ? (
                    <p className={`text-4xl font-semibold tracking-tight ${ui.textPrimary}`}>
                      EGP {annual ? Math.round(plan.price * 0.8) : plan.price}
                      <span className={`text-base font-medium ${ui.textMuted}`}>{dict.pricing.perMonth}</span>
                    </p>
                  ) : (
                    <p className={`text-4xl font-semibold tracking-tight ${ui.textPrimary}`}>{dict.pricing.custom}</p>
                  )}
                </div>
                <p className={`mt-4 min-h-[4.5rem] text-sm leading-7 ${ui.textSecondary}`}>{plan.description}</p>
                <ul className={`mt-6 space-y-3 border-t pt-6 ${ui.border}`}>
                  {plan.features.map((feature) => (
                    <li key={feature} className={`flex items-center gap-2.5 text-sm ${ui.textPrimary}`}>
                      <Check className="h-4 w-4 shrink-0 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button className="mt-8 w-full" variant={plan.popular ? "primary" : "secondary"} onClick={() => document.getElementById("final-cta")?.scrollIntoView({ behavior: "smooth" })}>
                  {plan.name === "Enterprise" ? dict.pricing.talkSales : dict.pricing.startTrial}
                </Button>
              </div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {dict.pricing.addons.map((item) => (
          <span key={item} className="rounded-full border border-emerald-200/80 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
            {item}
          </span>
        ))}
      </div>
    </Section>
  );
}

function Integrations() {
  const dict = useDictionary();

  return (
    <Section id="integrations" eyebrow={dict.integrations.eyebrow} title={dict.integrations.title} description={dict.integrations.description} className={ui.surface}>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {dict.integrations.items.map((integration, index) => (
          <Reveal key={integration.name} delay={index * 0.03}>
            <div className={`group p-5 transition hover:scale-[1.02] ${ui.card} ${ui.cardHover}`}>
              <PlugZap className="h-5 w-5 text-emerald-600" />
              <p className={`mt-3 font-semibold ${ui.textPrimary}`}>{integration.name}</p>
              <p className={`mt-1 text-xs font-medium uppercase tracking-wider ${ui.textMuted}`}>{dict.integrations.categories[integration.category as keyof typeof dict.integrations.categories] ?? integration.category}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal delay={0.15}>
        <div className="mt-10 rounded-2xl border border-slate-200/80 bg-slate-950 p-8 text-white lg:p-10 dark:border-slate-700">
          <h3 className="text-xl font-semibold tracking-tight">{dict.integrations.customTitle}</h3>
          <p className="mt-3 max-w-2xl leading-7 text-slate-300">{dict.integrations.customDescription}</p>
          <Button variant="secondary" className="mt-6 border-0 bg-white text-slate-950 hover:bg-slate-100" onClick={() => document.getElementById("final-cta")?.scrollIntoView({ behavior: "smooth" })}>
            {dict.integrations.customCta} <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </Button>
        </div>
      </Reveal>
    </Section>
  );
}

function FAQ() {
  const [open, setOpen] = useState(0);
  const dict = useDictionary();

  return (
    <Section eyebrow={dict.faq.eyebrow} title={dict.faq.title} description={dict.faq.description} className={`border-t ${ui.sectionAlt}`}>
      <div className="mx-auto max-w-3xl space-y-3">
        {dict.faq.items.map(([question, answer], index) => (
          <div key={question} className={`overflow-hidden ${ui.card}`}>
            <button className={`flex w-full items-center justify-between gap-4 p-5 text-start font-semibold ${ui.textPrimary}`} onClick={() => setOpen(open === index ? -1 : index)} aria-expanded={open === index}>
              {question}
              <ChevronDown className={cn("h-5 w-5 shrink-0 transition", ui.textMuted, open === index && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {open === index && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <p className={`border-t px-5 pb-5 pt-4 leading-7 ${ui.border} ${ui.textSecondary}`}>{answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </Section>
  );
}

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setCount(Number((value * progress).toFixed(value % 1 ? 1 : 0)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span
      ref={(node) => {
        ref.current = node;
      }}
    >
      {count}
      {suffix}
    </span>
  );
}

function FinalCTA({ vertical }: { vertical: SelectedVertical }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const dict = useDictionary();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    try {
      await postToApi("/api/v1/leads/", {
        email,
        business_name: "",
        vertical: vertical.key,
        phone: "",
        company_size: ""
      });
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="final-cta" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 p-8 text-white shadow-lift lg:p-14">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">{dict.cta.eyebrow}</p>
            <h2 className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">{dict.cta.title}</h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">{dict.cta.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {dict.cta.badges.map((badge) => (
                <span key={badge} className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white/90">{badge}</span>
              ))}
            </div>
          </div>
          <form onSubmit={submit} className={`rounded-2xl p-6 shadow-2xl ${ui.surface}`}>
            <label htmlFor="email" className={`text-sm font-semibold ${ui.textPrimary}`}>{dict.cta.emailLabel}</label>
            <p className={`mt-1 text-sm ${ui.textMuted}`}>{dict.cta.emailHint}</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={dict.cta.emailPlaceholder} className={`min-h-12 flex-1 px-4 ${ui.input}`} />
              <Button type="submit" disabled={status === "loading"} className="sm:min-w-[160px]">
                <Mail className="h-4 w-4" /> {status === "loading" ? dict.cta.submitting : dict.cta.submit}
              </Button>
            </div>
            <p className={cn("mt-3 text-sm", status === "success" ? "text-emerald-600" : status === "error" ? "text-red-600" : ui.textMuted)}>
              {status === "success" && dict.cta.success}
              {status === "error" && dict.cta.error}
              {status === "idle" && (
                <>
                  {dict.cta.preferWalkthrough}{" "}
                  <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 hover:underline dark:text-emerald-500">
                    {dict.cta.scheduleDemo}
                  </a>
                </>
              )}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

function DemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dict = useDictionary();

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] grid place-items-center bg-slate-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <motion.div initial={{ scale: 0.96, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 16 }} className={`w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl ${ui.surface}`}>
            <div className={`flex items-center justify-between border-b px-5 py-4 ${ui.border}`}>
              <h2 className={`text-lg font-semibold ${ui.textPrimary}`}>{dict.demo.title}</h2>
              <button onClick={onClose} className={`rounded-lg p-2 hover:bg-[rgb(var(--elevated))] ${ui.textMuted}`} aria-label={dict.demo.close}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video bg-slate-950">
              <iframe className="h-full w-full" src={DEMO_VIDEO_URL} title="NexPOS demo video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FloatingChat() {
  const dict = useDictionary();

  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-5 end-5 z-40 inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-950 text-white shadow-lift dark:bg-emerald-600"
      aria-label={dict.interactive.chat}
    >
      <MessageCircle className="h-6 w-6" />
    </motion.button>
  );
}

function Footer() {
  const dict = useDictionary();

  return (
    <footer className={`border-t px-4 py-12 sm:px-6 lg:px-8 ${ui.border} ${ui.surface}`}>
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-emerald-600">
                <Layers3 className="h-4 w-4" />
              </span>
              <span className={`text-lg font-bold tracking-tight ${ui.textPrimary}`}>NexPOS</span>
            </div>
            <p className={`mt-4 max-w-sm text-sm leading-7 ${ui.textSecondary}`}>{dict.footer.tagline}</p>
          </div>
          <div>
            <p className={`text-sm font-semibold ${ui.textPrimary}`}>{dict.footer.product}</p>
            <ul className={`mt-4 space-y-2.5 text-sm ${ui.textSecondary}`}>
              <li><a href="#platform" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.platform}</a></li>
              <li><a href="#solutions" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.solutions}</a></li>
              <li><a href="#pricing" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.pricing}</a></li>
              <li><a href="#integrations" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.integrations}</a></li>
            </ul>
          </div>
          <div>
            <p className={`text-sm font-semibold ${ui.textPrimary}`}>{dict.footer.company}</p>
            <ul className={`mt-4 space-y-2.5 text-sm ${ui.textSecondary}`}>
              <li><a href="/en" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.english}</a></li>
              <li><a href="/ar" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.arabic}</a></li>
              <li><a href="#final-cta" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.contact}</a></li>
              <li><a href="#final-cta" className="hover:text-[rgb(var(--foreground))]">{dict.footer.links.security}</a></li>
            </ul>
          </div>
        </div>
        <div className="section-divider mt-10" />
        <p className={`mt-8 text-center text-sm ${ui.textMuted}`}>{dict.footer.copyright}</p>
      </div>
    </footer>
  );
}

function StructuredData() {
  const dict = useDictionary();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "NexPOS",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "49", priceCurrency: "EGP" },
        aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", reviewCount: "2000" }
      },
      {
        "@type": "FAQPage",
        mainEntity: dict.faq.items.map(([question, answer]) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer }
        }))
      },
      {
        "@type": "LocalBusiness",
        name: "NexPOS",
        areaServed: "MENA",
        description: dict.meta.description
      }
    ]
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

function LandingContent() {
  const dict = useDictionary();
  const [verticalKey, setVerticalKey] = useState<VerticalKey>("default");
  const [demoOpen, setDemoOpen] = useState(false);
  const vertical = resolveVertical(dict, verticalKey);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("vertical");
    const fromStorage = window.localStorage.getItem("nexpos-vertical");
    if (isVertical(fromUrl)) {
      setVerticalKey(fromUrl);
      window.localStorage.setItem("nexpos-vertical", fromUrl);
      return;
    }
    if (isVertical(fromStorage)) {
      setVerticalKey(fromStorage);
    }
  }, []);

  function updateVertical(key: Exclude<VerticalKey, "default">) {
    setVerticalKey(key);
    window.localStorage.setItem("nexpos-vertical", key);
    const url = new URL(window.location.href);
    url.searchParams.set("vertical", key);
    window.history.replaceState({}, "", url);
  }

  function openSales() {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <ScrollProgress />
      <StructuredData />
      <Header onDemo={() => setDemoOpen(true)} onSales={openSales} />
      <main className={ui.page}>
        <Hero vertical={vertical} setVertical={updateVertical} onDemo={() => setDemoOpen(true)} onSales={openSales} />
        <ProductJourney />
        <PainPoints />
        <WhyNexPOS />
        <HowItWorks />
        <ModuleExplorerSection />
        <PlatformOverview />
        <Solutions selected={vertical} setSelected={updateVertical} />
        <BranchComparisonSection />
        <SecurityTrust />
        <Pricing />
        <Integrations />
        <FAQ />
        <FinalCTA vertical={vertical} />
      </main>
      <Footer />
      <DemoModal open={demoOpen} onClose={() => setDemoOpen(false)} />
      <FloatingChat />
    </>
  );
}

export default function Home({ locale = "en" }: { locale?: Locale }) {
  const dict = getDictionary(locale);

  return (
    <LocaleProvider locale={locale} dict={dict}>
      <LocaleDocument />
      <LandingContent />
    </LocaleProvider>
  );
}

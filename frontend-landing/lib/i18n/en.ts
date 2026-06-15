import type { Dictionary } from "./types";

export const en: Dictionary = {
  locale: "en",
  dir: "ltr",
  meta: {
    title: "NexPOS — Run Your Entire Business From One Platform",
    description:
      "NexPOS helps growing businesses increase efficiency, control costs, and scale with confidence. Unified POS, inventory, finance, CRM, and operations—built for real-world results."
  },
  nav: {
    why: "Why NexPOS",
    platform: "Platform",
    productTour: "Product tour",
    solutions: "Solutions",
    results: "Results",
    pricing: "Pricing",
    watchDemo: "Watch demo",
    startTrial: "Start free trial",
    talkSales: "Talk to sales",
    menu: "Toggle menu"
  },
  hero: {
    badge: "All-in-one platform for growing businesses",
    subheadline:
    "Stop juggling disconnected systems. Manage POS, inventory, cost control, accounting, HR, CRM, and multi-branch operations from one intelligent platform built to help ANY business increase profitability and scale with confidence.",
    ctaPrimary: "Start free 14-day trial",
    ctaSecondary: "Watch 2-min demo",
    footnote: "No credit card required · Setup in under 10 minutes ·",
    talkSales: "Or talk to sales",
    trustedOperators: "Trusted by leading operators",
    livePreview: "Live preview",
    commandCenter: "NexPOS Command Center",
    liveSync: "Live sync",
    todaysOps: "Today's operations",
    viewDashboard: "View full dashboard",
    impact: "Impact",
    weeklyPerformance: "Weekly performance",
    activityFeed: "Live Activity",
    topSellers: "Top Sellers Today",
    lowStockAlerts: "Low Stock Alerts",
    unitsLeft: "left"
  },
  defaultVertical: {
    label: "All businesses",
    persona: "Founder / Operator",
    soft: "from-slate-50 via-white to-emerald-50/50",
    headline: "Run your entire business from one intelligent platform",
    problem:
      "Growing companies lose time and money when sales, inventory, finance, and customer data live in disconnected tools.",
    features: [
      "Unified operations hub",
      "Real-time inventory control",
      "Automated financial reporting",
      "Customer loyalty & CRM",
      "Team permissions & HR",
      "Executive insights"
    ],
    testimonial: {
      quote: "NexPOS gave us one operating rhythm across teams—without a painful ERP rollout.",
      person: "Sara Adel",
      role: "Founder",
      company: "NexPOS Customer"
    },
    metrics: ["10 min average setup", "All modules connected", "Zero spreadsheet chaos"],
    demoRows: ["Inventory synced across locations", "Sale posted to ledger", "Customer reward applied"]
  },
  verticals: {
    supermarket: {
      label: "Supermarket",
      persona: "Owner / Manager",
      soft: "from-emerald-50/80 via-white to-slate-50",
      headline: "Keep shelves stocked and margins protected",
      problem:
        "When stock, suppliers, and promotions live in separate systems, stockouts cost sales and shrinkage erodes profit before anyone notices.",
      features: [
        "Smart reorder alerts",
        "Supplier order automation",
        "Promotion ROI tracking",
        "Multi-branch stock sync",
        "Shrinkage visibility",
        "Margin dashboards"
      ],
      testimonial: {
        quote: "NexPOS cut our stockouts by 41% in one quarter. Branch managers finally operate from the same numbers.",
        person: "Mariam Hassan",
        role: "Operations Manager",
        company: "FreshMart Cairo"
      },
      metrics: ["41% fewer stockouts", "3 branches synced", "EGP 82k margin recovered"],
      demoRows: ["Rice 5kg — 150 units in stock", "Olive oil — reorder today", "Apples — promo driving +12% lift"]
    },
    pharmacy: {
      label: "Pharmacy",
      persona: "Pharmacist / Owner",
      soft: "from-sky-50/80 via-white to-slate-50",
      headline: "Control every operation from a single platform",
      problem:
        "Batch tracking, expiry dates, recalls, and insurer rules must stay aligned—without slowing down the counter or risking compliance fines.",
      features: [
        "Batch & expiry tracking",
        "Automated recall alerts",
        "Prescription workflows",
        "Insurance billing",
        "Controlled item audit trails",
        "Compliance reporting"
      ],
      testimonial: {
        quote: "Expiry losses dropped immediately. Our team trusts the alerts because every sale ties back to the right batch.",
        person: "Dr. Omar Nabil",
        role: "Owner",
        company: "CarePlus Pharmacy"
      },
      metrics: ["99.7% batch accuracy", "EGP 36k waste avoided", "24/7 recall readiness"],
      demoRows: ["Paracetamol 500mg — batch A21", "Insulin pen — cold chain OK", "Recall alert — supplier matched"]
    },
    restaurant: {
      label: "Restaurant",
      persona: "Chef / Owner",
      soft: "from-orange-50/80 via-white to-slate-50",
      headline: "Turn menu popularity into real profit",
      problem:
        "High-volume dishes can hide low margins. Without connected recipe costs, table flow, and waste data, profit leaks every service.",
      features: [
        "Recipe cost tracking",
        "Menu profitability analysis",
        "Table & kitchen coordination",
        "Waste reduction insights",
        "Ingredient auto-depletion",
        "Peak-hour reporting"
      ],
      testimonial: {
        quote: "We found dishes that looked popular but quietly lost money. NexPOS paid for itself in six weeks.",
        person: "Nadine Farouk",
        role: "Founder",
        company: "Bistro 19"
      },
      metrics: ["8.4% food cost reduction", "18 min faster table turns", "EGP 45 avg ticket"],
      demoRows: ["Café Latte — 34% margin", "Chicken shawarma — top seller", "Table 12 — split payment ready"]
    },
    cafe: {
      label: "Café",
      persona: "Owner / Barista",
      soft: "from-amber-50/80 via-white to-slate-50",
      headline: "Turn every cup into tracked profit",
      problem:
        "Cafés juggle high-volume orders, perishable ingredients, and loyalty programs — without real-time cost visibility, margins disappear between the beans and the balance sheet.",
      features: [
        "Recipe & ingredient costing",
        "Waste & shrinkage tracking",
        "Loyalty & prepaid cards",
        "Table & takeaway management",
        "Peak-hour staffing insights",
        "Supplier order automation"
      ],
      testimonial: {
        quote: "We discovered our bestselling latte had the thinnest margin. NexPOS helped us reprice the menu and recover EGP 38k per quarter.",
        person: "Youssef Karim",
        role: "Owner",
        company: "Brew & Co Cairo"
      },
      metrics: ["38k margin recovered", "6 cafés synced", "4.9 customer rating"],
      demoRows: ["Oat Latte — 42% margin", "Croissant — reorder at 15 units", "Happy Hour — +28% uplift"]
    },
    enterprise: {
      label: "Enterprise",
      persona: "CFO / COO",
      soft: "from-slate-100 via-white to-slate-50",
      headline: "Enterprise control without a multi-year rollout",
      problem:
        "Large teams need governed data, consolidated reporting, and reliable operations—without forcing every department into brittle spreadsheets.",
      features: [
        "Multi-entity consolidation",
        "Executive dashboards",
        "Role-based governance",
        "Custom workflows",
        "Dedicated success team",
        "Enterprise SLA"
      ],
      testimonial: {
        quote: "We connected finance, operations, and store data without a year-long implementation. That was the breakthrough.",
        person: "Karim Mansour",
        role: "COO",
        company: "MENA Retail Group"
      },
      metrics: ["42 entities consolidated", "99.9% uptime", "6 systems connected"],
      demoRows: ["Entity: Cairo Foods LLC", "Sync healthy across regions", "Consolidated P&L ready"]
    }
  },
  // stats: [
  //   { label: "Businesses on NexPOS", value: 2000, suffix: "+" },
  //   { label: "Transactions processed", value: 15, suffix: "M+" },
  //   { label: "Platform uptime", value: 99.9, suffix: "%" },
  //   { label: "Customer satisfaction", value: 4.8, suffix: "/5" }
  // ],
  trustLogos: ["FreshMart", "CarePlus", "Bistro 19", "Urban Thread", "MENA Group"],
  why: {
    eyebrow: "Why NexPOS",
    title: "Built for business outcomes, not feature checklists",
    description:
      "Stop juggling disconnected tools. NexPOS gives operators one source of truth—so you spend less time on admin and more time growing.",
    outcomes: [
      {
        title: "Increase revenue",
        description:
          "Faster checkout, smarter promotions, and loyalty programs that turn one-time buyers into repeat customers."
      },
      {
        title: "Control costs",
        description: "See margin leaks in real time—from recipe costs and waste to shrinkage and supplier pricing."
      },
      {
        title: "Save hours every week",
        description: "Automate reordering, reporting, and reconciliation so your team focuses on customers—not admin."
      },
      {
        title: "Scale with confidence",
        description: "Add locations, teams, and workflows without rebuilding your stack or losing visibility."
      }
    ]
  },
  howItWorks: {
    eyebrow: "How it works",
    title: "Go live in days, not months",
    description:
      "A straightforward path from setup to scale—without consultants, custom code, or months of configuration.",
    steps: [
      {
        step: "01",
        title: "Connect your business",
        description:
          "Import products, customers, and opening balances in under 10 minutes—with guided setup and migration support."
      },
      {
        step: "02",
        title: "Automate daily operations",
        description:
          "POS, inventory, finance, and customer data stay in sync automatically—no manual exports or duplicate entry."
      },
      {
        step: "03",
        title: "Scale on your terms",
        description:
          "Add locations, modules, and integrations as you grow. One platform from your first sale to your hundredth store."
      }
    ]
  },
  platform: {
    eyebrow: "Unified platform",
    title: "Every part of your business, connected in real time",
    description:
      "When sales, inventory, finance, and customer data share one platform, errors disappear and decisions get faster.",
    pillars: [
      {
        title: "Sell without friction",
        description: "Fast checkout, offline resilience, and every payment method—so revenue never waits on your systems."
      },
      {
        title: "Stock with precision",
        description: "Real-time inventory across locations with smart alerts that prevent stockouts and over-ordering."
      },
      {
        title: "Finance that closes itself",
        description: "Sales, costs, and taxes flow into accurate reports—without end-of-month spreadsheet marathons."
      },
      {
        title: "Customers who come back",
        description: "Loyalty, campaigns, and purchase history that turn transactions into long-term relationships."
      },
      {
        title: "Teams that stay aligned",
        description: "Permissions, scheduling, and commissions tied to real performance—not guesswork."
      },
      {
        title: "Insights that drive decisions",
        description: "Executive dashboards and location comparisons that make weekly meetings productive."
      }
    ],
    reliabilityTitle: "Enterprise-grade reliability, operator-friendly design",
    reliabilityDescription:
      "Bank-level data isolation, 99.9% uptime, and live sync across every location—so your team always works from numbers they can trust.",
    reliabilityItems: [
      "Live dashboard updates",
      "Low-stock & margin alerts",
      "Role-based access control",
      "Audit-ready reporting"
    ]
  },
  journey: {
    eyebrow: "Interactive product tour",
    title: "See how one POS transaction powers the whole back office",
    description:
      "Click through the workflow to understand exactly what a cashier, manager, accountant, HR lead, and operator get from NexPOS.",
    operatorView: "What the operator sees",
    backOfficeView: "What back office receives",
    liveSync: "Live sync across modules"
  },
  features: {
    eyebrow: "Capabilities",
    title: "Everything you need to run and grow—without switching systems",
    description:
      "Deep operational coverage across POS, inventory, finance, CRM, and HR—designed to solve real business problems.",
    modules: [
      {
        title: "Point of Sale",
        outcome: "Keep checkout fast and revenue flowing",
        bullets: [
          "Serve customers in seconds—even when internet drops",
          "Accept every payment method your customers expect",
          "Automatic receipts reduce disputes and save staff time",
          "Every sale instantly updates inventory and finance"
        ]
      },
      {
        title: "Inventory Management",
        outcome: "Never lose a sale to empty shelves",
        bullets: [
          "Real-time stock levels across every location",
          "Smart reorder points prevent costly stockouts",
          "Multi-warehouse transfers without manual tracking",
          "Batch tracking and stocktakes that auditors trust"
        ]
      },
      {
        title: "Cost Control",
        outcome: "Protect margins on every menu item",
        bullets: [
          "Recipe costing tied to live ingredient prices",
          "Spot high-volume, low-margin dishes instantly",
          "Track waste and usage vs. theoretical costs",
          "Menu engineering backed by real profit data"
        ]
      },
      {
        title: "Accounting & Finance",
        outcome: "Close books faster with fewer errors",
        bullets: [
          "Sales flow directly into your ledger",
          "Tax-ready reports across currencies",
          "Integrated payment reconciliation",
          "Financial dashboards executives actually use"
        ]
      },
      {
        title: "CRM & Loyalty",
        outcome: "Turn transactions into relationships",
        bullets: [
          "Complete customer purchase history",
          "Points, tiers, and targeted rewards",
          "Campaigns that drive measurable repeat visits",
          "Insights that inform merchandising decisions"
        ]
      },
      {
        title: "HR & Payroll",
        outcome: "Run teams with clarity and control",
        bullets: [
          "Role-based permissions by location",
          "Scheduling and attendance in one place",
          "Commission tracking tied to real sales",
          "Payroll calculations without spreadsheet risk"
        ]
      }
    ]
  },
  solutions: {
    eyebrow: "Industry solutions",
    title: "Purpose-built for how your business actually operates",
    description:
      "Whether you run stores, kitchens, pharmacies, or enterprise groups—NexPOS adapts to your workflows from day one.",
    builtFor: "Built for",
    screens: ["Operations", "Inventory", "Reports"],
    marginTrend: "Margin trend"
  },
  results: {
    eyebrow: "Customer results",
    title: "Real outcomes from operators like you",
    description:
      "NexPOS customers don't just adopt software—they improve margins, reduce waste, and scale with confidence.",
    readStory: "Read full story",
    caseStudies: [
      {
        company: "FreshMart Cairo",
        industry: "Supermarket",
        headline: "41% fewer stockouts in one quarter",
        summary:
          "By centralizing inventory and supplier orders, FreshMart recovered EGP 82k in margin and gave branch managers a shared source of truth.",
        metric: "41%",
        metricLabel: "stockout reduction"
      },
      {
        company: "Bistro 19",
        industry: "Restaurant",
        headline: "Paid for itself in six weeks",
        summary:
          "Recipe costing revealed hidden margin leaks. The team re-engineered their menu and cut food costs by 8.4% without sacrificing volume.",
        metric: "8.4%",
        metricLabel: "food cost saved"
      },
      {
        company: "CarePlus Pharmacy",
        industry: "Pharmacy",
        headline: "Expiry waste eliminated",
        summary:
          "Batch-level tracking and automated alerts helped CarePlus avoid EGP 36k in expired inventory while staying audit-ready for recalls.",
        metric: "EGP 36k",
        metricLabel: "waste avoided"
      }
    ]
  },
  painPoints: {
    eyebrow: "Sound familiar?",
    title: "Problems every growing business faces",
    description:
      "If any of these resonate, you are not alone. NexPOS was built to solve each one through automation and real-time visibility.",
    items: [
      {
        problem: "Stock levels never match the books",
        problemDescription: "Inventory discrepancies pile up. You suspect theft or waste but have no trail to prove it or fix it.",
        solution: "Real-time inventory with full audit trails",
        solutionDescription: "Every stock movement is logged—sales, transfers, adjustments, waste. Know exactly where every unit went, across every location.",
        module: "Inventory Management"
      },
      {
        problem: "Reporting takes hours every week",
        problemDescription: "Your team exports spreadsheets, reconciles numbers, and builds reports by hand. By the time you see the data, it is already stale.",
        solution: "Automated reports that build themselves",
        solutionDescription: "Sales flow directly into accounting. P&L, cash flow, tax, and operational reports generate automatically—accurate and on time.",
        module: "Financial Management"
      },
      {
        problem: "Nothing talks to each other",
        problemDescription: "POS in one app, accounting in another, inventory in a spreadsheet. Double entry, missed updates, and conflicting numbers.",
        solution: "One unified platform, one database",
        solutionDescription: "Every module shares the same data. A sale updates inventory, posts to accounting, and earns loyalty points—automatically, no export needed.",
        module: "Platform"
      },
      {
        problem: "Cash discrepancies you cannot explain",
        problemDescription: "Petty cash, refunds, and drawer variances add up silently. Reconciliation happens days later—if at all.",
        solution: "Shift-level cash tracking and reconciliation",
        solutionDescription: "Cash in, cash out, petty cash, and drawer counts tracked per shift. Variances surface instantly so you can act the same day.",
        module: "Cash Management"
      },
      {
        problem: "Managing multiple locations is chaos",
        problemDescription: "Comparing branch performance means chasing data from each location. Pricing, menus, and promotions drift apart.",
        solution: "Centralized multi-branch dashboards",
        solutionDescription: "See every branch side-by-side—sales, costs, inventory, staff performance—from one screen. Push pricing and promotions to all locations at once.",
        module: "Multi-Branch Management"
      },
      {
        problem: "Customers visit once and never return",
        problemDescription: "No loyalty program, no purchase history, no way to bring back the customers you already paid to acquire.",
        solution: "CRM with loyalty, points, and campaigns",
        solutionDescription: "Every purchase updates customer profiles. Run targeted campaigns, reward repeat visits, and measure what actually brings people back.",
        module: "CRM & Loyalty"
      }
    ]
  },
  moduleExplorer: {
    eyebrow: "Complete platform",
    title: "14 modules, one intelligent platform",
    description:
      "Every module is purpose-built for real operations. Click any module to see exactly what it does and how it helps your business.",
    categories: {
      Operations: "Operations",
      Finance: "Finance",
      People: "People & Customers",
      Growth: "Growth & Scale"
    },
    modules: [
      {
        name: "Point of Sale",
        category: "Operations",
        description: "Fast checkout for dine-in, takeaway, and delivery—offline ready, every payment method.",
        features: ["Table management", "Split bills & discounts", "Multiple payment methods", "Offline mode"],
        benefit: "Faster service, fewer cashier errors, accurate sales tracking"
      },
      {
        name: "Kitchen Display",
        category: "Operations",
        description: "Digital screens replace paper tickets. Kitchen staff see orders in real time with prep timers.",
        features: ["Real-time order notifications", "Preparation tracking", "Cooking time monitoring", "Kitchen analytics"],
        benefit: "Faster food prep, fewer mistakes, better kitchen communication"
      },
      {
        name: "Inventory Management",
        category: "Operations",
        description: "Track every ingredient and stock movement across all locations in real time.",
        features: ["Stock counting & transfers", "Waste management", "Expiry tracking", "Low-stock alerts"],
        benefit: "Reduced food waste, reduced theft, accurate stock valuation"
      },
      {
        name: "Recipe Management",
        category: "Operations",
        description: "Every menu item has a detailed recipe with ingredient quantities and cost calculations.",
        features: ["Ingredient quantities", "Preparation instructions", "Recipe cost calculation", "Portion control"],
        benefit: "Consistent food quality, accurate cost calculations, standardized operations"
      },
      {
        name: "Cost Control",
        category: "Finance",
        description: "The most valuable module—see actual vs theoretical consumption and stop margin leaks.",
        features: ["Food cost analysis", "Actual vs theoretical", "Variance reporting", "Waste tracking"],
        benefit: "Increased profit margins, reduced losses, better operational control"
      },
      {
        name: "Purchasing",
        category: "Finance",
        description: "Automate procurement from purchase requests to goods receiving and invoice verification.",
        features: ["Purchase orders", "Supplier management", "Goods receiving", "Invoice verification"],
        benefit: "Better supplier relationships, lower purchasing costs, fewer shortages"
      },
      {
        name: "Supplier Management",
        category: "Finance",
        description: "Central supplier database with price comparisons and performance ratings.",
        features: ["Supplier profiles", "Price comparisons", "Performance ratings", "Contract management"],
        benefit: "Improved purchasing decisions, better negotiation power"
      },
      {
        name: "Cash Management",
        category: "Finance",
        description: "Complete cash flow monitoring—petty cash, reconciliation, and daily closing procedures.",
        features: ["Cash in/out tracking", "Petty cash management", "Cash reconciliation", "Shift closing"],
        benefit: "Reduced cash leakage, better accountability, accurate balances"
      },
      {
        name: "Financial Management",
        category: "Finance",
        description: "Revenue, expenses, P&L, and financial dashboards—everything finance needs.",
        features: ["Revenue tracking", "Expense management", "P&L reports", "Budget tracking"],
        benefit: "Better financial decisions, real-time profitability visibility"
      },
      {
        name: "Human Resources",
        category: "People",
        description: "Employee records, attendance, scheduling, performance tracking, and payroll integration.",
        features: ["Employee records", "Attendance tracking", "Scheduling", "Performance tracking"],
        benefit: "Reduced admin work, better workforce management"
      },
      {
        name: "CRM & Loyalty",
        category: "People",
        description: "Customer profiles, loyalty programs, points system, and marketing campaigns.",
        features: ["Customer profiles", "Loyalty programs", "Points & tiers", "Marketing campaigns"],
        benefit: "Increased customer retention, higher repeat sales"
      },
      {
        name: "Delivery Management",
        category: "Growth",
        description: "Track delivery orders, manage drivers, define zones, and monitor performance.",
        features: ["Order tracking", "Driver management", "Delivery zones", "Performance monitoring"],
        benefit: "Faster deliveries, better customer experience"
      },
      {
        name: "Multi-Branch",
        category: "Growth",
        description: "Manage all branches from one platform—comparison, central control, consolidated reporting.",
        features: ["Branch comparison", "Central inventory", "Central pricing", "Consolidated reporting"],
        benefit: "Easier expansion, better operational consistency"
      },
      {
        name: "Reporting & BI",
        category: "Growth",
        description: "Sales, inventory, financial, and operational reports that drive data-driven decisions.",
        features: ["Sales analytics", "Inventory reports", "Financial reports", "Operational dashboards"],
        benefit: "Data-driven decisions, better forecasting, improved profitability"
      }
    ]
  },
  branchComparison: {
    eyebrow: "Multi-branch control",
    title: "Every branch, one dashboard",
    description:
      "Compare performance across all locations in real time. Spot underperformers, replicate winners, and make decisions backed by data.",
    metrics: ["Sales", "Food Cost %", "Staff Efficiency"],
    branches: [
      { name: "Downtown", values: [92, 28, 87] },
      { name: "Mall Branch", values: [78, 34, 72] },
      { name: "Airport", values: [85, 31, 91] }
    ]
  },
  security: {
    eyebrow: "Security & compliance",
    title: "Enterprise trust, built in",
    items: [
      {
        title: "SOC 2 compliant",
        description: "Rigorous security controls audited for enterprise readiness."
      },
      {
        title: "GDPR ready",
        description: "Privacy-by-design with data residency options for MENA."
      },
      {
        title: "256-bit encryption",
        description: "Data encrypted in transit and at rest, with role-based access."
      }
    ]
  },
  pricing: {
    eyebrow: "Pricing",
    title: "Plans that scale with your ambition",
    description: "Transparent pricing with no hidden fees. Start free for 14 days—upgrade when you're ready to grow.",
    monthly: "Monthly",
    annual: "Annual · Save 20%",
    perMonth: "/mo",
    custom: "Custom",
    mostPopular: "Most popular",
    talkSales: "Talk to sales",
    startTrial: "Start free trial",
    addons: [
      "Restaurant Cost Control: +EGP 20/mo",
      "Pharmacy Compliance: +EGP 15/mo",
      "30-day money-back guarantee"
    ],
    plans: [
      {
        name: "Starter",
        price: 49,
        description: "Single location with POS, inventory, and email support. Ideal for getting started fast.",
        features: ["1 location", "POS + inventory", "Email support", "1 user included"]
      },
      {
        name: "Growth",
        price: 99,
        description: "Multi-location operations with all modules, priority support, and team collaboration.",
        features: ["Multi-location", "All modules included", "Priority support", "10 users included"],
        popular: true
      },
      {
        name: "Enterprise",
        price: 0,
        description: "Unlimited scale with SSO, custom integrations, dedicated success, and SLA guarantees.",
        features: ["Unlimited locations", "SSO & custom workflows", "Dedicated success manager", "Enterprise SLA"]
      }
    ]
  },
  integrations: {
    eyebrow: "Integrations",
    title: "Works with the tools you already rely on",
    description:
      "Connect payments, delivery platforms, accounting software, and hardware—without disrupting daily operations.",
    categories: {
      Payments: "Payments",
      Delivery: "Delivery",
      Accounting: "Accounting",
      Messaging: "Messaging",
      SMS: "SMS",
      Hardware: "Hardware",
      Enterprise: "Enterprise"
    },
    customTitle: "Need a custom integration?",
    customDescription:
      "Our team connects payment gateways, delivery platforms, accounting tools, and hardware—so your entire stack works as one.",
    customCta: "Talk to our team",
    items: [
      { name: "Stripe", category: "Payments" },
      { name: "Paymob", category: "Payments" },
      { name: "Fawry", category: "Payments" },
      { name: "Talabat", category: "Delivery" },
      { name: "Uber Eats", category: "Delivery" },
      { name: "QuickBooks", category: "Accounting" },
      { name: "WhatsApp Business", category: "Messaging" },
      { name: "Twilio", category: "SMS" },
      { name: "Receipt printers", category: "Hardware" },
      { name: "Barcode scanners", category: "Hardware" },
      { name: "Digital scales", category: "Hardware" },
      { name: "Custom connectors", category: "Enterprise" }
    ]
  },
  faq: {
    eyebrow: "FAQ",
    title: "Answers before your first call",
    description: "Everything you need to know about getting started, security, and scaling with NexPOS.",
    items: [
      [
        "Can we migrate existing data?",
        "Yes. NexPOS supports CSV imports, guided migration, and hands-on data cleanup for products, customers, suppliers, and opening balances."
      ],
      [
        "How quickly can we go live?",
        "Most teams launch their first location in under 10 minutes. Multi-location rollouts typically complete within days, not months."
      ],
      [
        "Can I cancel any time?",
        "Monthly plans can be cancelled any time. Annual plans include a 30-day money-back guarantee."
      ],
      [
        "Does it work if internet drops?",
        "Yes. The POS continues core selling flows offline and syncs automatically when connectivity returns—so you never miss a sale."
      ],
      [
        "Do you support multiple locations?",
        "Growth supports multi-location teams with centralized reporting. Enterprise adds multi-entity consolidation, SSO, and dedicated SLAs."
      ],
      [
        "Is my data secure?",
        "NexPOS uses enterprise-grade encryption, role-based access controls, and tenant isolation. We are SOC 2 compliant and GDPR ready."
      ]
    ]
  },
  cta: {
    eyebrow: "Get started today",
    title: "Ready to run your business on one platform?",
    description:
      "Join 2,000+ operators who replaced spreadsheet chaos with clarity. Start your free trial—or schedule a personalized walkthrough with our team.",
    badges: ["14-day free trial", "No credit card", "Setup in 10 minutes"],
    emailLabel: "Work email",
    emailHint: "We'll send onboarding details within minutes.",
    emailPlaceholder: "you@company.com",
    submit: "Start free trial",
    submitting: "Sending…",
    success: "You're in! Check your inbox for next steps.",
    error: "Something went wrong. Please try again in a moment.",
    scheduleDemo: "Schedule a demo",
    preferWalkthrough: "Prefer a live walkthrough?"
  },
  demo: {
    title: "See NexPOS in action",
    close: "Close demo modal"
  },
  footer: {
    tagline:
      "The operating platform for growing businesses across MENA. Sell, stock, finance, and scale—from one place.",
    product: "Product",
    company: "Company",
    links: {
      platform: "Platform",
      solutions: "Solutions",
      pricing: "Pricing",
      integrations: "Integrations",
      english: "English",
      arabic: "Arabic",
      contact: "Contact",
      security: "Security"
    },
    copyright: "© 2026 NexPOS. All rights reserved."
  },
  interactive: {
    roiTitle: "Estimate your savings",
    roiLocations: "Number of locations",
    roiTransactions: "Monthly transactions",
    roiSavings: "Estimated monthly savings",
    roiPerMonth: "per month",
    chat: "Open support chat",
    themeLight: "Switch to light mode",
    themeDark: "Switch to dark mode",
    language: "Change language"
  }
};

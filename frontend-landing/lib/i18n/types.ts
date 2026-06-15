export type Locale = "en" | "ar";

export type VerticalKey = "default" | "supermarket" | "pharmacy" | "restaurant" | "cafe" | "enterprise";

export type VerticalContent = {
  label: string;
  persona: string;
  soft: string;
  headline: string;
  problem: string;
  features: string[];
  testimonial: {
    quote: string;
    person: string;
    role: string;
    company: string;
  };
  metrics: string[];
  demoRows: string[];
};

export type Dictionary = {
  locale: Locale;
  dir: "ltr" | "rtl";
  meta: {
    title: string;
    description: string;
  };
  nav: {
    why: string;
    platform: string;
    productTour?: string;
    solutions: string;
    results: string;
    pricing: string;
    watchDemo: string;
    startTrial: string;
    talkSales: string;
    menu: string;
  };
  hero: {
    badge: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    footnote: string;
    talkSales: string;
    trustedOperators: string;
    livePreview: string;
    commandCenter: string;
    liveSync: string;
    todaysOps: string;
    viewDashboard: string;
    impact: string;
    weeklyPerformance: string;
    activityFeed: string;
    topSellers: string;
    lowStockAlerts: string;
    unitsLeft: string;
  };
  defaultVertical: VerticalContent;
  verticals: Record<Exclude<VerticalKey, "default">, VerticalContent>;
  stats: Array<{ label: string; value: number; suffix: string }>;
  trustLogos: string[];
  why: {
    eyebrow: string;
    title: string;
    description: string;
    outcomes: Array<{ title: string; description: string }>;
  };
  howItWorks: {
    eyebrow: string;
    title: string;
    description: string;
    steps: Array<{ step: string; title: string; description: string }>;
  };
  platform: {
    eyebrow: string;
    title: string;
    description: string;
    pillars: Array<{ title: string; description: string }>;
    reliabilityTitle: string;
    reliabilityDescription: string;
    reliabilityItems: string[];
  };
  journey?: {
    eyebrow: string;
    title: string;
    description: string;
    operatorView: string;
    backOfficeView: string;
    liveSync: string;
  };
  features: {
    eyebrow: string;
    title: string;
    description: string;
    modules: Array<{ title: string; outcome: string; bullets: string[] }>;
  };
  solutions: {
    eyebrow: string;
    title: string;
    description: string;
    builtFor: string;
    screens: string[];
    marginTrend: string;
  };
  results: {
    eyebrow: string;
    title: string;
    description: string;
    readStory: string;
    caseStudies: Array<{
      company: string;
      industry: string;
      headline: string;
      summary: string;
      metric: string;
      metricLabel: string;
    }>;
  };
  painPoints: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<{
      problem: string;
      problemDescription: string;
      solution: string;
      solutionDescription: string;
      module: string;
    }>;
  };
  moduleExplorer: {
    eyebrow: string;
    title: string;
    description: string;
    categories: Record<string, string>;
    modules: Array<{
      name: string;
      category: string;
      description: string;
      features: string[];
      benefit: string;
    }>;
  };
  branchComparison: {
    eyebrow: string;
    title: string;
    description: string;
    metrics: string[];
    branches: Array<{ name: string; values: number[] }>;
  };
  security: {
    eyebrow: string;
    title: string;
    items: Array<{ title: string; description: string }>;
  };
  pricing: {
    eyebrow: string;
    title: string;
    description: string;
    monthly: string;
    annual: string;
    perMonth: string;
    custom: string;
    mostPopular: string;
    talkSales: string;
    startTrial: string;
    addons: string[];
    plans: Array<{
      name: string;
      price: number;
      description: string;
      features: string[];
      popular?: boolean;
    }>;
  };
  integrations: {
    eyebrow: string;
    title: string;
    description: string;
    categories: Record<string, string>;
    customTitle: string;
    customDescription: string;
    customCta: string;
    items: Array<{ name: string; category: string }>;
  };
  faq: {
    eyebrow: string;
    title: string;
    description: string;
    items: Array<[string, string]>;
  };
  cta: {
    eyebrow: string;
    title: string;
    description: string;
    badges: string[];
    emailLabel: string;
    emailHint: string;
    emailPlaceholder: string;
    submit: string;
    submitting: string;
    success: string;
    error: string;
    scheduleDemo: string;
    preferWalkthrough: string;
  };
  demo: {
    title: string;
    close: string;
  };
  footer: {
    tagline: string;
    product: string;
    company: string;
    links: {
      platform: string;
      solutions: string;
      pricing: string;
      integrations: string;
      english: string;
      arabic: string;
      contact: string;
      security: string;
    };
    copyright: string;
  };
  interactive: {
    roiTitle: string;
    roiLocations: string;
    roiTransactions: string;
    roiSavings: string;
    roiPerMonth: string;
    chat: string;
    themeLight: string;
    themeDark: string;
    language: string;
  };
};

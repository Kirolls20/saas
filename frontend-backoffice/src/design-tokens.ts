export const tokens = {
  radius: {
    xs: '3px',
    sm: '4px',
    md: '6px',
    lg: '8px',
  },
  spacing: {
    1: '2px',
    2: '4px',
    3: '6px',
    4: '8px',
    5: '12px',
    6: '16px',
    7: '20px',
    8: '24px',
    9: '32px',
    10: '40px',
    11: '48px',
    12: '64px',
  },
  fontSize: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    lg: '1.25rem',
    xl: '1.5rem',
    '2xl': '2rem',
    '3xl': '3rem',
  },
  transition: {
    fast: '120ms ease-out',
    base: '160ms ease-out',
    slow: '240ms ease-out',
  },
} as const;

export const STATUS_TONES = {
  success: { label: 'Success', tone: 'success' as const },
  warning: { label: 'Warning', tone: 'warning' as const },
  danger: { label: 'Error', tone: 'danger' as const },
  neutral: { label: 'Neutral', tone: 'neutral' as const },
  accent: { label: 'Info', tone: 'accent' as const },
} as const;

export type StatusTone = keyof typeof STATUS_TONES;

export const SEMANTIC_STATUSES = {
  completed: STATUS_TONES.success,
  paid: STATUS_TONES.success,
  active: STATUS_TONES.success,
  received: STATUS_TONES.success,
  approved: STATUS_TONES.success,

  pending: STATUS_TONES.warning,
  'low stock': STATUS_TONES.warning,
  'awaiting approval': STATUS_TONES.warning,
  'partially received': STATUS_TONES.warning,
  ordered: STATUS_TONES.warning,
  draft: STATUS_TONES.neutral,

  failed: STATUS_TONES.danger,
  cancelled: STATUS_TONES.danger,
  'out of stock': STATUS_TONES.danger,
  rejected: STATUS_TONES.danger,

  archived: STATUS_TONES.neutral,
  inactive: STATUS_TONES.neutral,
  closed: STATUS_TONES.neutral,
} as const;

export type SemanticStatus = keyof typeof SEMANTIC_STATUSES;

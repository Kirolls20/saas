/**
 * Chart colours as literal hex values.
 *
 * SVG `fill`/`stroke` are presentation attributes and cannot resolve
 * `var(--token)`, so the charts need the resolved palette per theme.
 * Keep these in sync with the token values in `src/index.css`.
 */

export interface ChartPalette {
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipBorder: string;
  series: readonly [string, string, string, string, string];
  accent: string;
  success: string;
  warning: string;
  danger: string;
  textPrimary: string;
  textSecondary: string;
}

const LIGHT: ChartPalette = {
  grid: '#e8eaee',
  axis: '#8b93a1',
  tooltipBg: '#ffffff',
  tooltipBorder: '#e4e7eb',
  series: ['#1f5fd0', '#0f9d8f', '#d98613', '#8b5cf6', '#64748b'],
  accent: '#1f5fd0',
  success: '#17784a',
  warning: '#a86400',
  danger: '#c0354a',
  textPrimary: '#14171c',
  textSecondary: '#4d5560',
};

const DARK: ChartPalette = {
  grid: '#262b33',
  axis: '#79828f',
  tooltipBg: '#1c2026',
  tooltipBorder: '#374050',
  series: ['#6ea0ff', '#45c4b0', '#e0a63c', '#b18cff', '#8b95a3'],
  accent: '#6ea0ff',
  success: '#4cc38a',
  warning: '#e0a63c',
  danger: '#f2778c',
  textPrimary: '#eef1f5',
  textSecondary: '#a9b1bd',
};

export function chartPalette(mode: 'light' | 'dark'): ChartPalette {
  return mode === 'dark' ? DARK : LIGHT;
}

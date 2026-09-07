const fs = require('fs');
const c = `import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import './RegisterPage.css';

/* ─── Data ─── */
const BUSINESS_TYPES = [
  { v: 'supermarket', l: 'Supermarket' },
  { v: 'restaurant', l: 'Restaurant' },
  { v: 'retail', l: 'Retail Store' },
  { v: 'pharmacy', l: 'Pharmacy' },
  { v: 'bakery', l: 'Bakery' },
  { v: 'cafe', l: 'Caf\u00e9' },
  { v: 'grocery', l: 'Grocery' },
  { v: 'wholesale', l: 'Wholesale' },
  { v: 'other', l: 'Other' },
];
const COUNTRIES = [
  { c: 'EG', n: 'Egypt' }, { c: 'SA', n: 'Saudi Arabia' }, { c: 'AE', n: 'UAE' },
  { c: 'MA', n: 'Morocco' }, { c: 'TN', n: 'Tunisia' }, { c: 'JO', n: 'Jordan' },
  { c: 'IQ', n: 'Iraq' }, { c: 'KW', n: 'Kuwait' }, { c: 'QA', n: 'Qatar' },
  { c: 'BH', n: 'Bahrain' }, { c: 'OM', n: 'Oman' }, { c: 'LB', n: 'Lebanon' },
  { c: 'LY', n: 'Libya' },
];
const CURRENCIES = [
  { code: 'EGP', name: 'Egyptian Pound', sym: 'E\u00a3' },
  { code: 'SAR', name: 'Saudi Riyal', sym: 'SAR' },
  { code: 'AED', name: 'UAE Dirham', sym: 'AED' },
  { code: 'KWD', name: 'Kuwaiti Dinar', sym: 'KWD' },
  { code: 'QAR', name: 'Qatari Riyal', sym: 'QAR' },
  { code: 'BHD', name: 'Bahraini Dinar', sym: 'BHD' },
  { code: 'OMR', name: 'Omani Rial', sym: 'OMR' },
  { code: 'JOD', name: 'Jordanian Dinar', sym: 'JOD' },
  { code: 'MAD', name: 'Moroccan Dirham', sym: 'MAD' },
  { code: 'TND', name: 'Tunisian Dinar', sym: 'TND' },
  { code: 'LBP', name: 'Lebanese Pound', sym: 'LBP' },
  { code: 'IQD', name: 'Iraqi Dinar', sym: 'IQD' },
  { code: 'LYD', name: 'Libyan Dinar', sym: 'LYD' },
];

/* ─── Helpers ─── */
function pwStrength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 1) return { s, l: 'Weak', c: '#ff3b30' };
  if (s <= 2) return { s, l: 'Fair', c: '#ff9500' };
  if (s <= 3) return { s, l: 'Good', c: '#007aff' };
  return { s, l: 'Strong', c: '#34c759' };
}

/* ─── Styles ─── */
const S = {
  page: { minHeight: '100vh', display: 'flex', background: '#f5f5f7', fontFamily: "system-ui, -apple-system, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', Arial, sans-serif" } as React.CSSProperties,
  brand: { flex: '0 0 45%', background: 'linear-gradient(160deg, #1d1d1f 0%, #2c2c2e 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px', position: 'relative', overflow: 'hidden' } as React.CSSProperties,
  brandOverlay: { position: 'absolute', top: -120, right: -120, width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,113,227,0.08)', filter: 'blur(80px)', pointerEvents: 'none' } as React.CSSProperties,
  brandOverlay2: { position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(52,199,89,0.06)', filter: 'blur(60px)', pointerEvents: 'none' } as React.CSSProperties,
  brandTitle: { fontSize: 36, fontWeight: 700, color: '#f5f5f7', lineHeight: 1.2, marginBottom: 16, letterSpacing: '-0.02em', position: 'relative', zIndex: 1 } as React.CSSProperties,
  brandSub: { fontSize: 17, color: '#a1a1a6', lineHeight: 1.6, maxWidth: 380, position: 'relative', zIndex: 1 } as React.CSSProperties,
  brandDots: { display: 'flex', gap: 8, marginTop: 40, position: 'relative', zIndex: 1 } as React.CSSProperties,
  formSide: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', overflow: 'auto' } as React.CSSProperties,
  card: { width: '100%', maxWidth: 460 } as React.CSSProperties,
  header: { marginBottom: 36 } as React.CSSProperties,
  progressRow: { display: 'flex', gap: 4, marginBottom: 28 } as React.CSSProperties,
  progressFill: (active: boolean, done: boolean) => ({ height: 3, borderRadius: 2, flex: 1, background: done ? '#1d1d1f' : active ? '#1d1d1f' : '#d2d2d7', transition: 'background 0.3s', opacity: done || active ? 1 : 0.4 }) as React.CSSProperties,
  stepLabel: { fontSize: 12, fontWeight: 500, color: '#86868b', textTransform: 'uppercase' as const, letterSpacing: '0.06em', marginBottom: 4 } as React.CSSProperties,
  title: { fontSize: 24, fontWeight: 600, color: '#1d1d1f', margin: '0 0 4px', letterSpacing: '-0.01em' } as React.CSSProperties,
  subtitle: { fontSize: 14, color: '#86868b', margin: 0 } as React.CSSProperties,
  field: { marginBottom: 20 } as React.CSSProperties,
  label: { display: 'block', fontSize: 13, fontWeight: 500, color: '#1d1d1f', marginBottom: 6 } as React.CSSProperties,
  input: (focus: boolean, err?: boolean) => ({ width: '100%', padding: '11px 14px', border: '1px solid ' + (err ? '#ff3b30' : focus ? '#007aff' : '#d2d2d7'), borderRadius: 10, fontSize: 15, color: '#1d1d1f', background: '#fff', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit', transition: 'border-color 0.2s, box-shadow 0.2s', boxShadow: focus ? '0 0 0 3px rgba(0,122,255,0.12)' : 'none' }) as React.CSSProperties,
  select: (focus: boolean, hasVal: boolean, err?: boolean) => ({ width: '100%', padding: '11px 14px', border: '1px solid ' + (err ? '#ff3b30' : focus ? '#007aff' : '#d2d2d7'), borderRadius: 10, fontSize: 15, color: hasVal ? '#1d1d1f' : '#86868b', background: '#fff', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit', cursor: 'pointer', transition: 'border-color 0.2s', boxShadow: focus ? '0 0 0 3px rgba(0,122,255,0.12)' : 'none' }) as React.CSSProperties,
  error: { fontSize: 12, color: '#ff3b30', marginTop: 4, display: 'block' } as React.CSSProperties,
  row: { display: 'flex', gap: 12 } as React.CSSProperties,
  btnPrimary: (disabled: boolean) => ({ width: '100%', padding: '12px 20px', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, background: '#1d1d1f', color: '#fff', cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, fontFamily: 'inherit', transition: 'opacity 0.2s, transform 0.1s', marginTop: 8 }) as React.CSSProperties,
  btnSecondary: { padding: '10px 18px', border: '1px solid #d2d2d7', borderRadius: 10, fontSize: 14, fontWeight: 500, background: '#fff', color: '#1d1d1f', cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s', flex: '0 0 auto' } as React.CSSProperties,
  navRow: { display: 'flex', gap: 12, marginTop: 8 } as React.CSSProperties,
  errorBanner: { background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 14px', marginBottom: 20, color: '#991b1b', fontSize: 13 } as React.CSSProperties,
  reviewCard: { background: '#f9f9fb', borderRadius: 12, padding: '16px 20px', border: '1px solid #e8e8ed', marginBottom: 24 } as React.CSSProperties,
  reviewRow: { display: 'flex', justifyContent: 'space-between', padding: '7px 0' } as React.CSSProperties,
  reviewLabel: { fontSize: 13, color: '#86868b' } as React.CSSProperties,
  reviewValue: { fontSize: 14, color: '#1d1d1f', fontWeight: 500 } as React.CSSProperties,
  pwWrap: { position: 'relative' } as React.CSSProperties,
  pwToggle: { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#86868b', fontSize: 13, fontWeight: 500, fontFamily: 'inherit' } as React.CSSProperties,
  strengthBar: { display: 'flex', gap: 3, marginTop: 8 } as React.CSSProperties,
  strengthSeg: (filled: boolean, color: string) => ({ height: 3, flex: 1, borderRadius: 2, background: filled ? color : '#e8e8ed', transition: 'background 0.3s' }) as React.CSSProperties,
};

/* ─── Icons (inline SVG) ─── */
const EyeIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const EyeOffIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.1

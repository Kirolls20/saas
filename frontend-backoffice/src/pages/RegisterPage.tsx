import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import './RegisterPage.css';
import  { getAuthConfig } from '../auth/config';
 

type BusinessType = {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
}

type Country = {
  country_name: string;
  country_code: string;
}



function ps(pw: string) {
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

const Eye = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
const EyeOff = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
const Spin = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ animation: 'spin .7s linear infinite', marginRight: 8 }}><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="32" strokeDashoffset="8" strokeLinecap="round"/></svg>;

const PG: React.CSSProperties = { minHeight: '100vh', display: 'flex', background: '#f5f5f7', fontFamily: "system-ui,-apple-system,'SF Pro Display','Helvetica Neue',Arial,sans-serif" };
const BR: React.CSSProperties = { flex: '0 0 45%', background: 'linear-gradient(160deg,#1d1d1f 0%,#2c2c2e 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '60px 56px', position: 'relative', overflow: 'hidden' };
const FS: React.CSSProperties = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', overflow: 'auto' };
const CD: React.CSSProperties = { width: '100%', maxWidth: 460 };
const PR: React.CSSProperties = { display: 'flex', gap: 4, marginBottom: 28 };
const HD: React.CSSProperties = { marginBottom: 36 };
const LB: React.CSSProperties = { display: 'block', fontSize: 13, fontWeight: 500, color: '#1d1d1f', marginBottom: 6 };
const FD: React.CSSProperties = { marginBottom: 20 };
const ER: React.CSSProperties = { fontSize: 12, color: '#ff3b30', marginTop: 4, display: 'block' };
const RW: React.CSSProperties = { display: 'flex', gap: 12 };
const NW: React.CSSProperties = { display: 'flex', gap: 12, marginTop: 8 };
const SB: React.CSSProperties = { padding: '10px 18px', border: '1px solid #d2d2d7', borderRadius: 10, fontSize: 14, fontWeight: 500, background: '#fff', color: '#1d1d1f', cursor: 'pointer', fontFamily: 'inherit' };

function inp(f: string, fc: string | null, er: Record<string, string>, tc: Record<string, boolean>): React.CSSProperties {
  const err = er[f] && tc[f], foc = fc === f;
  return { width: '100%', padding: '11px 14px', border: '1px solid ' + (err ? '#ff3b30' : foc ? '#007aff' : '#d2d2d7'), borderRadius: 10, fontSize: 15, color: '#1d1d1f', background: '#fff', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit', transition: 'border-color .2s,box-shadow .2s', boxShadow: foc ? '0 0 0 3px rgba(0,122,255,.12)' : 'none' };
}
function sel(f: string, fc: string | null, er: Record<string, string>, tc: Record<string, boolean>, hv: boolean): React.CSSProperties {
  const err = er[f] && tc[f], foc = fc === f;
  return { width: '100%', padding: '11px 14px', border: '1px solid ' + (err ? '#ff3b30' : foc ? '#007aff' : '#d2d2d7'), borderRadius: 10, fontSize: 15, color: hv ? '#1d1d1f' : '#86868b', background: '#fff', outline: 'none', boxSizing: 'border-box' as const, fontFamily: 'inherit', cursor: 'pointer', transition: 'border-color .2s', boxShadow: foc ? '0 0 0 3px rgba(0,122,255,.12)' : 'none' };
}
const PB = (d: boolean): React.CSSProperties => ({ width: '100%', padding: '12px 20px', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, background: '#1d1d1f', color: '#fff', cursor: d ? 'not-allowed' : 'pointer', opacity: d ? 0.4 : 1, fontFamily: 'inherit', marginTop: 8 });

export default function RegisterPage() {
  const nav = useNavigate();
  const { register } = useAuth();
  const fi = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [dir, setDir] = useState<'f'|'b'>('f');
  const [ld, setLd] = useState(false);
  const [err, setErr] = useState<string|null>(null);
  const [ok, setOk] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [er, setEr] = useState<Record<string,string>>({});
  const [tc, setTc] = useState<Record<string,boolean>>({});
  const [fc, setFc] = useState<string|null>(null);
  const [sp, setSp] = useState(false);
  const [sc, setSc] = useState(false);
  const [fn, setFn] = useState('');
  const [em, setEm] = useState('');
  const [pw, setPw] = useState('');
  const [cp, setCp] = useState('');
  const [bn, setBn] = useState('');
  const [bt, setBt] = useState('');
  const [co, setCo] = useState('');

  const [ph, setPh] = useState('');
  const st = ps(pw);


  // State for business types
  const [businessTypes, setBusinessTypes] = useState<BusinessType[]>([]);
  const [loadingBusinessTypes, setLoadingBusinessTypes] = useState(true);

  useEffect(() => {
  const fetchBusinessTypes = async () => {
    try {
      const { apiBaseUrl } = getAuthConfig();

      const url = `${apiBaseUrl}/api/tenants/business-types/`;

      console.log("Fetching:", url);

      const response = await fetch(url);

      console.log("Status:", response.status);
      console.log("OK:", response.ok);

      const data = await response.json();

      console.log("Business Types Response:", data);

      const types = Array.isArray(data)
        ? data
        : data.results ?? [];

      console.log("Business Types Array:", types);

      setBusinessTypes(types);
    } catch (error) {
      console.error("Business Types Error:", error);
      setBusinessTypes([]);
    } finally {
      setLoadingBusinessTypes(false);
    }
  };

  fetchBusinessTypes();
}, []);


  // state for countries
  const [countries, setCountries] = useState<Country[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(true);

  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const { apiBaseUrl } = getAuthConfig();

        const url = `${apiBaseUrl}/api/settings/countries/`;
        const response = await fetch(url);
        const data = await response.json();

        const countriesList = Array.isArray(data)
          ? data
          : data.results ?? [];

        console.log("Countries Array:", countriesList);

        setCountries(countriesList);
      } catch (error) {
        console.error("Countries Error:", error);
        setCountries([]);
      } finally {
        setLoadingCountries(false);
      }
    };

    fetchCountries();
  }, []);

  useEffect(() => { if (fi.current) fi.current.focus(); }, [step]);

  const v1 = useCallback(() => {
    const e: Record<string,string> = {};
    if (!fn.trim()) e.fn = 'Full name is required';
    if (!em.trim()) e.em = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) e.em = 'Please enter a valid email';
    if (!pw) e.pw = 'Password is required';
    else if (pw.length < 8) e.pw = 'At least 8 characters';
    if (!cp) e.cp = 'Please confirm your password';
    else if (pw !== cp) e.cp = 'Passwords do not match';
    return e;
  }, [fn, em, pw, cp]);

  const v2 = useCallback(() => {
    const e: Record<string,string> = {};
    if (!bn.trim()) e.bn = 'Business name is required';
    if (!bt) e.bt = 'Please select a type';
    if (!co) e.co = 'Please select a country';
    return e;
  }, [bn, bt, co]);

  const can1 = fn.trim() && em.trim() && pw.length >= 8 && cp && pw === cp;
  const can2 = bn.trim() && bt && co;

  const go = useCallback(() => {
    if (step === 1) { const e = v1(); setEr(e); setTc({fn:true,em:true,pw:true,cp:true}); if (Object.keys(e).length) return; }
    if (step === 2) { const e = v2(); setEr(e); setTc({bn:true,bt:true,co:true}); if (Object.keys(e).length) return; }
    setDir('f'); setEr({}); setStep(s => Math.min(s+1,3));
  }, [step, v1, v2]);

  const bk = useCallback(() => { setDir('b'); setEr({}); setStep(s => Math.max(s-1,1)); }, []);

  const sub = async () => {
    setErr(null); setLd(true);
    try {
      const parts = fn.trim().split(/\s+/);
      const res = await register({ email: em, password: pw, first_name: parts[0]||'', last_name: parts.slice(1).join(' ')||'', tenant_name: bn, business_type: bt, country: co });
      if (res.api_key) setApiKey(res.api_key);
      setOk(true);
    } catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Registration failed'); }
    finally { setLd(false); }
  };

  const an: React.CSSProperties = dir === 'f' ? { animation: 'fadeSlideRight .3s ease' } : { animation: 'fadeSlideLeft .3s ease' };

  if (ok) {
    return (
      <div style={PG}>
        <div style={BR}>
          <div style={{ position: 'absolute', top: -120, right: -120, width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,113,227,.08)', filter: 'blur(80px)' }} />
          <div style={{ fontSize: 36, fontWeight: 700, color: '#f5f5f7', letterSpacing: '-.02em', position: 'relative', zIndex: 1 }}>Freebuff</div>
          <div style={{ fontSize: 17, color: '#a1a1a6', lineHeight: 1.6, maxWidth: 380, marginTop: 16, position: 'relative', zIndex: 1 }}>The modern platform for managing your business operations, inventory, and sales.</div>
        </div>
        <div style={FS}>
          <div style={CD}>
            <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#007aff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', animation: 'scaleIn .4s cubic-bezier(.175,.885,.32,1.275)' }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22,7 12,13 2,7"/></svg>
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 600, color: '#1d1d1f', textAlign: 'center', margin: '0 0 8px' }}>Check your email</h1>
            <p style={{ fontSize: 14, color: '#86868b', textAlign: 'center', marginBottom: 8, lineHeight: 1.5 }}>We've sent a verification link to</p>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#1d1d1f', textAlign: 'center', marginBottom: 24 }}>{em}</p>
            <p style={{ fontSize: 13, color: '#86868b', textAlign: 'center', marginBottom: 24, lineHeight: 1.5 }}>Click the link in the email to verify your address.<br/>Your business account is pending activation.</p>
            {apiKey && (
              <div style={{ background: '#f9f9fb', border: '1px solid #e8e8ed', borderRadius: 10, padding: '14px 16px', marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 500, color: '#86868b', textTransform: 'uppercase' as const, letterSpacing: '.04em' }}>Your API Key</span>
                  <button onClick={() => { navigator.clipboard.writeText(apiKey); }} style={{ background: 'none', border: 'none', fontSize: 12, color: '#007aff', cursor: 'pointer', fontWeight: 500, fontFamily: 'inherit' }}>Copy</button>
                </div>
                <code style={{ fontSize: 13, color: '#1d1d1f', fontFamily: 'SF Mono, Menlo, monospace', wordBreak: 'break-all', lineHeight: 1.5 }}>{apiKey}</code>
                <p style={{ fontSize: 11, color: '#86868b', marginTop: 6, margin: '6px 0 0' }}>Save this key — it won't be shown again.</p>
              </div>
            )}
            <button style={PB(false)} onClick={() => nav('/login', { state: { message: 'Verification email sent. Please check your inbox.' } })}>Continue to sign in</button>
          </div>
        </div>
      </div>
    );
  }

  const titles: Record<number, {t:string; s:string}> = {
    1: { t: 'Create your account', s: 'Start with the basics' },
    2: { t: 'Set up your business', s: 'Tell us about your company' },
    3: { t: 'Review & launch', s: 'Almost there' },
  };

  return (
    <div style={PG}>
      <div style={BR}>
        <div style={{ position: 'absolute', top: -120, right: -120, width: 400, height: 400, borderRadius: '50%', background: 'rgba(0,113,227,.08)', filter: 'blur(80px)' }} />
        <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(52,199,89,.06)', filter: 'blur(60px)' }} />
        <div style={{ fontSize: 36, fontWeight: 700, color: '#f5f5f7', letterSpacing: '-.02em', position: 'relative', zIndex: 1 }}>Freebuff</div>
        <div style={{ fontSize: 17, color: '#a1a1a6', lineHeight: 1.6, maxWidth: 380, marginTop: 16, position: 'relative', zIndex: 1 }}>The modern platform for managing your business operations, inventory, and sales — all in one place.</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 40, position: 'relative', zIndex: 1 }}>
          {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: step > i ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.2)', transition: 'background .3s' }} />)}
        </div>
      </div>
      <div style={FS}>
        <div style={CD}>
          <div style={PR}>{[1,2,3].map(i => <div key={i} style={{ height: 3, borderRadius: 2, flex: 1, background: step >= i ? '#1d1d1f' : '#d2d2d7', opacity: step >= i ? 1 : .4, transition: 'background .3s' }} />)}</div>
          <div style={HD}>
            <div style={{ fontSize: 12, fontWeight: 500, color: '#86868b', textTransform: 'uppercase' as const, letterSpacing: '.06em', marginBottom: 4 }}>Step {step} of 3</div>
            <h1 style={{ fontSize: 24, fontWeight: 600, color: '#1d1d1f', margin: '0 0 4px' }}>{titles[step].t}</h1>
            <p style={{ fontSize: 14, color: '#86868b', margin: 0 }}>{titles[step].s}</p>
          </div>
          {err && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 14px', marginBottom: 20, color: '#991b1b', fontSize: 13 }}>{err}</div>}

          {step === 1 && (
            <div style={an}>
              <div style={FD}>
                <label style={LB}>Full name</label>
                <input ref={fi} type="text" placeholder="e.g. Kirolls Sabri" value={fn} onChange={e => setFn(e.target.value)} onFocus={() => setFc('fn')} onBlur={() => setFc(null)} style={inp('fn',fc,er,tc)} />
                {er.fn && tc.fn && <span style={ER}>{er.fn}</span>}
              </div>
              <div style={FD}>
                <label style={LB}>Email address</label>
                <input type="email" placeholder="you@company.com" value={em} onChange={e => setEm(e.target.value)} onFocus={() => setFc('em')} onBlur={() => setFc(null)} style={inp('em',fc,er,tc)} />
                {er.em && tc.em && <span style={ER}>{er.em}</span>}
              </div>
              <div style={FD}>
                <label style={LB}>Password</label>
                <div style={{ position: 'relative' }}>
                  <input type={sp ? 'text' : 'password'} placeholder="At least 8 characters" value={pw} onChange={e => setPw(e.target.value)} onFocus={() => setFc('pw')} onBlur={() => setFc(null)} style={{ ...inp('pw',fc,er,tc), paddingRight: 44 }} />
                  <button type="button" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#86868b' }} onClick={() => setSp(!sp)} tabIndex={-1}>{sp ? <EyeOff /> : <Eye />}</button>
                </div>
                {pw.length > 0 && (
                  <div style={{ display: 'flex', gap: 3, marginTop: 8, alignItems: 'center' }}>
                    {[0,1,2,3,4].map(i => <div key={i} style={{ height: 3, flex: 1, borderRadius: 2, background: i < st.s ? st.c : '#e8e8ed', transition: 'background .3s' }} />)}
                    <span style={{ fontSize: 12, color: st.c, fontWeight: 500, marginLeft: 8, minWidth: 48 }}>{st.l}</span>
                  </div>
                )}
                {er.pw && tc.pw && <span style={ER}>{er.pw}</span>}
              </div>
              <div style={FD}>
                <label style={LB}>Confirm password</label>
                <div style={{ position: 'relative' }}>
                  <input type={sc ? 'text' : 'password'} placeholder="Re-enter your password" value={cp} onChange={e => setCp(e.target.value)} onFocus={() => setFc('cp')} onBlur={() => setFc(null)} style={{ ...inp('cp',fc,er,tc), paddingRight: 44 }} />
                  <button type="button" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#86868b' }} onClick={() => setSc(!sc)} tabIndex={-1}>{sc ? <EyeOff /> : <Eye />}</button>
                </div>
                {er.cp && tc.cp && <span style={ER}>{er.cp}</span>}
              </div>
              <button style={PB(!can1)} onClick={go} disabled={!can1}>Continue</button>
            </div>
          )}

          {step === 2 && (
            <div style={an}>
              <div style={FD}>
                <label style={LB}>Business name</label>
                <input ref={fi} type="text" placeholder="e.g. ABC Supermarket" value={bn} onChange={e => setBn(e.target.value)} onFocus={() => setFc('bn')} onBlur={() => setFc(null)} style={inp('bn',fc,er,tc)} />
                {er.bn && tc.bn && <span style={ER}>{er.bn}</span>}
              </div>
              <div style={RW}>
                <div style={{ ...FD, flex: 1 }}>
                  <label style={LB}>Business type</label>
                  <select
                    value={bt}
                    onChange={e => setBt(e.target.value)}
                    onFocus={() => setFc('bt')}
                    onBlur={() => setFc(null)}
                    style={sel('bt', fc, er, tc, !!bt)}
                    disabled={loadingBusinessTypes}>
                    <option value="" disabled>
                      {loadingBusinessTypes
                        ? 'Loading business types...'
                        : 'Select type'}
                    </option>

                    {businessTypes.map(type => (
                      <option key={type.id} value={type.slug}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  {er.bt && tc.bt && <span style={ER}>{er.bt}</span>}
                </div>
                <div style={{ ...FD, flex: 1 }}>
                  <label style={LB}>Country</label>
                  <select
                    value={co}
                    onChange={e => setCo(e.target.value)}
                    onFocus={() => setFc('co')}
                    onBlur={() => setFc(null)}
                    style={sel('co', fc, er, tc, !!co)}
                    disabled={loadingCountries}>
                    <option value="" disabled>
                      {loadingCountries
                        ? 'Loading countries...'
                        : 'Select country'}
                    </option>   
                    {countries.map(country => (
                      <option key={country.country_code} value={country.country_code}>
                        {country.country_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={FD}>
                <label style={LB}>Phone <span style={{ color: '#86868b', fontWeight: 400 }}>(optional)</span></label>
                <input type="tel" placeholder="+20 100 000 0000" value={ph} onChange={e => setPh(e.target.value)} style={inp('',null,{},{})} />
              </div>
              <div style={NW}>
                <button style={SB} onClick={bk}>Back</button>
                <button style={{ ...PB(!can2), flex: 1, marginTop: 0 }} onClick={go} disabled={!can2}>Continue</button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={an}>
              <div style={{ background: '#f9f9fb', borderRadius: 12, padding: '16px 20px', border: '1px solid #e8e8ed', marginBottom: 24 }}>
                {[
                  { l: 'Full name', v: fn },
                  { l: 'Email', v: em },
                  { l: 'Business', v: bn },
                  {l: 'Type',v: businessTypes.find(type => type.slug === bt)?.name || bt},
                  { l: 'Country', v: countries.find(c => c.country_code === co)?.country_name || co },
                  ...(ph ? [{ l: 'Phone', v: ph }] : []),
                ].map((r, i, a) => (
                  <div key={r.l} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: i < a.length - 1 ? '1px solid #e8e8ed' : 'none' }}>
                    <span style={{ fontSize: 13, color: '#86868b' }}>{r.l}</span>
                    <span style={{ fontSize: 14, color: '#1d1d1f', fontWeight: 500 }}>{r.v}</span>
                  </div>
                ))}
              </div>
              <div style={NW}>
                <button style={SB} onClick={bk} disabled={ld}>Back</button>
                <button style={{ ...PB(ld), flex: 1, marginTop: 0 }} onClick={sub} disabled={ld}>
                  {ld ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spin /> Creating account...</span> : 'Create account'}
                </button>
              </div>
            </div>
          )}

          <p style={{ textAlign: 'center', marginTop: 28, fontSize: 13, color: '#86868b' }}>
            Already have an account? <a href="/login" style={{ color: '#0066cc', textDecoration: 'none', fontWeight: 500 }}>Sign in</a>
          </p>
        </div>
      </div>
    </div>
  );
}

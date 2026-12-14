import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  IconMail, IconLock, IconArrowRight, IconPhone, IconListDetails, IconCalendarEvent, IconHome, IconCheck, IconInbox, IconAlertTriangle,
  IconBox, IconUsers, IconCurrencyPound, IconMessage, IconShieldCheck, IconTool, IconCalendar, IconArrowLeft,
} from '@tabler/icons-react';
import { Check, Tile, Tag, Avatar, hexA } from '../components/ui';
import { IMG } from '../components/bits';
import { useStore } from '../data/store';

export function Login() {
  const nav = useNavigate();
  const st = useStore();
  const [who, setWho] = useState(st.me);
  const [forgot, setForgot] = useState(false);
  const [sent, setSent] = useState(false);
  const me = st.users.find(u => u.id === who)!;
  const [code, setCode] = useState(false);
  const [keep, setKeep] = useState(true);
  const [digits, setDigits] = useState(['4', '8', '2', '1', '9', '3']);
  const [tries, setTries] = useState(0);
  const [err, setErr] = useState('');
  const locked = tries >= 3;
  const verify = () => { if (digits.join('') === '482193') { st.set('me', () => who); return nav('/welcome/1'); } const t = tries + 1; setTries(t); setErr(t >= 3 ? '' : `That code isn’t right. ${3 - t} ${3 - t === 1 ? 'try' : 'tries'} left before the account locks.`); };
  return (
    <div className="auth">
      <div className="auth-photo">
        <img className="bgp" src={IMG.house} alt="" />
        <span className="glass-pill" style={{ alignSelf: 'flex-start', background: 'rgba(11,31,27,.55)', fontSize: 16, padding: '9px 14px' }}><img src="images/mark.svg" style={{ height: 24 }} alt="" />Jadeite</span>
        <div className="vstack" style={{ gap: 14 }}>
          <span className="glass-pill" style={{ alignSelf: 'flex-start' }}>Jadeite Glazing · Quote Builder</span>
          <h1 style={{ fontSize: 34, lineHeight: 1.2, letterSpacing: -0.5 }}>Draw it once. Price it. Get it signed.</h1>
          <p style={{ fontSize: 15, color: '#d3e3de', lineHeight: 1.55 }}>Design every window and door on a tablet in the customer's home, show them a picture of their house, and send a quote they can sign online.</p>
          <div className="hstack" style={{ gap: 10, flexWrap: 'wrap' }}>
            <span className="glass-pill"><IconListDetails size={15} />Draw-once designer</span>
            <span className="glass-pill"><IconCalendarEvent size={15} />Live prices</span>
            <span className="glass-pill"><IconHome size={15} />Sign online</span>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, display: 'grid', placeItems: 'center', alignContent: 'center', gap: 20 }}>
        <div className="card" style={{ width: 460, padding: 36, gap: 20, boxShadow: 'var(--shadow)' }}>
          <div className="hstack" style={{ gap: 10 }}><img src="images/mark.svg" style={{ height: 34 }} alt="" /><b style={{ fontSize: 21 }}>Jadeite</b></div>
          {forgot ? (
            <>
              <div className="vstack" style={{ gap: 6 }}><h2 style={{ fontSize: 26, fontWeight: 700 }}>Forgot your password?</h2><span className="muted" style={{ fontSize: 14 }}>We will email you a link to set a new one. It works for 1 hour.</span></div>
              <div className="field"><label>Email address</label><div className="input-icon"><IconMail size={18} /><input className="input" style={{ height: 46, fontSize: 14 }} defaultValue={me.email} /></div></div>
              {sent ? <div className="alert ok small"><IconCheck size={16} />Sent. Check your email for the link.</div> : <button className="btn btn-primary btn-lg btn-block" onClick={() => setSent(true)}>Email me a link<IconArrowRight size={17} /></button>}
              <button className="link" onClick={() => { setForgot(false); setSent(false); }}><IconArrowLeft size={14} />Back to sign in</button>
            </>
          ) : !code ? (
            <>
              <div className="vstack" style={{ gap: 6 }}><h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.4 }}>Welcome back</h2><span className="muted" style={{ fontSize: 14 }}>Sign in to the Jadeite Quote Builder.</span></div>
              <div className="field"><label>Demo: sign in as</label><div className="hstack" style={{ gap: 6, flexWrap: 'wrap' }}>{st.users.filter(u => ['tf', 'jw', 'mh'].includes(u.id)).map(u => <button key={u.id} className={`chip ${who === u.id ? 'on' : ''}`} onClick={() => setWho(u.id)}>{u.name} · {u.role}</button>)}</div></div>
              <div className="field"><label>Email address</label><div className="input-icon"><IconMail size={18} /><input className="input" style={{ height: 46, fontSize: 14 }} value={me.email} readOnly /></div></div>
              <div className="field"><label>Password</label><div className="input-icon"><IconLock size={18} /><input className="input" type="password" style={{ height: 46, fontSize: 14 }} defaultValue="password123" /></div></div>
              <div className="between"><Check on={keep} onChange={setKeep} label={<span className="t2">Keep me signed in</span>} /><button className="link" onClick={() => setForgot(true)}>Forgot password?</button></div>
              <button className="btn btn-primary btn-lg btn-block" onClick={() => setCode(true)}>Sign in<IconArrowRight size={17} /></button>
              <div className="alert info small"><IconLock size={16} />For your safety we’ll text a 6-digit code to your phone after you sign in.</div>
            </>
          ) : locked ? (
            <>
              <div className="vstack" style={{ gap: 8 }}><span className="tile" style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--err-bg)', color: 'var(--err)' }}><IconLock size={26} /></span><h2 style={{ fontSize: 26, fontWeight: 700 }}>Account locked</h2><span className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>The code was wrong 3 times, so we have locked the account to keep customer information safe.</span></div>
              <div className="alert info small"><IconPhone size={16} />Ask your admin to unlock it, or call the office on 01732 793 792.</div>
              <button className="btn btn-grey btn-lg btn-block" onClick={() => { setTries(0); setCode(false); setDigits(['4', '8', '2', '1', '9', '3']); }}>Back to sign in</button>
            </>
          ) : (
            <>
              <div className="vstack" style={{ gap: 6 }}><h2 style={{ fontSize: 26, fontWeight: 700 }}>Enter your code</h2><span className="muted" style={{ fontSize: 14 }}>We sent a 6-digit code to your phone ending <b>•• 482</b>.</span></div>
              <div className="hstack" style={{ gap: 10 }}>{digits.map((d, i) => <input key={i} className="input" value={d} maxLength={1} onChange={e => { const v = e.target.value.replace(/\D/g, ''); setDigits(ds => ds.map((x, j) => (j === i ? v : x))); setErr(''); if (v && e.target.nextElementSibling) (e.target.nextElementSibling as HTMLInputElement).focus(); }} style={{ width: 54, height: 58, textAlign: 'center', fontSize: 22, fontWeight: 700, borderColor: err ? 'var(--err)' : undefined }} />)}</div>
              {err && <div className="alert err small"><IconLock size={16} />{err}</div>}
              <button className="btn btn-primary btn-lg btn-block" onClick={verify}>Verify and continue<IconArrowRight size={17} /></button>
              <div className="between small"><button className="link" onClick={() => setCode(false)}><IconArrowLeft size={14} />Back</button><span className="muted">Didn’t get it? <button className="link">Send again</button></span></div>
              <span className="tiny muted">Demo: the right code is 482193. Change a number to see what happens with a wrong code.</span>
            </>
          )}
        </div>
        <span className="hstack muted" style={{ gap: 8 }}><IconPhone size={15} />Need help? Call the office on 01732 793 792</span>
        <span className="small muted">© 2026 Jadeite Systems · Jadeite Glazing · Privacy · Terms</span>
      </div>
    </div>
  );
}

const STEPS = [
  { photo: IMG.window, t: 'Draw it once', d: 'Pick a product, draw the frame on the grid, then split it into panes. Sizes snap to 10mm and can be typed in.',
    pts: [[IconBox, 'Every product in one place', 'PVCu, aluminium, timber, heritage and steel-look ranges.', '#0b6e5c'], [IconTool, 'Set every part', 'Openers, frame, colours, glass, bars, handles and extras.', '#0b6e5c'], [IconCurrencyPound, 'The price follows', 'Selling price changes with every choice. Tap it to see the cost.', '#e0a100']] },
  { photo: IMG.house, t: 'Show it on their home', d: 'Upload a photo of the house and place the new windows on it, so the customer can see the finished job.',
    pts: [[IconHome, 'Pictures in the quote', 'The pictures go into the quote PDF.', '#0b6e5c'], [IconUsers, 'Copy colours in one go', 'Use one item’s colours and handles on the rest.', '#0b6e5c'], [IconShieldCheck, 'Finished quotes are locked', 'Make a new version to change one.', '#1f9d5b']] },
  { photo: IMG.bifold, t: 'Signed, then ordered', d: 'Email the quote or send a link. The customer signs online, then the orders go to each supplier.',
    pts: [[IconMessage, 'Sign on any phone', 'You are told when they open it and when they sign.', '#0b6e5c'], [IconInbox, 'Leads from the website', 'Homeowners design on our website and it lands here.', '#0b6e5c'], [IconCalendar, 'One order per supplier', 'Checked, sent and confirmed in one place.', '#0b6e5c']] },
];

export function Welcome() {
  const { step = '1' } = useParams();
  const i = Math.min(3, Math.max(1, +step)) - 1;
  const nav = useNavigate();
  const s = STEPS[i];
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)' }}>
      <div className="hstack" style={{ height: 72, padding: '0 40px', background: '#fff', borderBottom: '1px solid var(--border)', gap: 16 }}>
        <span className="hstack" style={{ gap: 10 }}><img src="images/mark.svg" style={{ height: 30 }} alt="" /><b style={{ fontSize: 19 }}>Jadeite</b></span>
        <div className="hstack" style={{ margin: '0 auto', gap: 10 }}>
          {['Draw', 'Show', 'Sign and order'].map((n, j) => (
            <React.Fragment key={n}>
              <span className="hstack" style={{ gap: 8 }}>
                <span className="tile" style={{ width: 26, height: 26, borderRadius: 13, background: j < i ? 'var(--ok)' : j === i ? 'var(--primary)' : 'var(--grey-btn)', color: j < i ? '#fff' : j === i ? 'var(--deep)' : 'var(--muted)', fontSize: 12, fontWeight: 700 }}>{j < i ? <IconCheck size={14} stroke={3} /> : j + 1}</span>
                <span style={{ fontWeight: j === i ? 600 : 400, color: j === i ? 'var(--text)' : 'var(--muted)' }}>{n}</span>
              </span>
              {j < 2 && <span style={{ width: 36, height: 2, borderRadius: 1, background: j < i ? 'var(--ok)' : 'var(--border-input)' }} />}
            </React.Fragment>
          ))}
        </div>
        <Link to="/" className="b muted">Skip for now</Link>
      </div>
      <div style={{ flex: 1, display: 'flex', gap: 40, padding: 40 }}>
        <div className="vstack" style={{ flex: 1, justifyContent: 'center', gap: 22, maxWidth: 640 }}>
          <span style={{ alignSelf: 'flex-start' }}><Tag tone="jade">Step {i + 1} of 3</Tag></span>
          <h1 style={{ fontSize: 38, letterSpacing: -0.6, lineHeight: 1.15 }}>{s.t}</h1>
          <p style={{ fontSize: 16, color: 'var(--text-2)', lineHeight: 1.55 }}>{s.d}</p>
          <div className="vstack" style={{ gap: 12 }}>
            {s.pts.map(([I, a, b, c]: any) => (
              <div key={a} className="card hstack" style={{ flexDirection: 'row', padding: 14, gap: 14, alignItems: 'center' }}>
                <Tile icon={<I size={20} />} color={c} size={42} />
                <div className="vstack" style={{ gap: 3 }}><b style={{ fontSize: 15 }}>{a}</b><span className="muted">{b}</span></div>
              </div>
            ))}
          </div>
          <div className="hstack" style={{ gap: 12, marginTop: 6 }}>
            {i > 0 && <button className="btn btn-grey btn-lg" onClick={() => nav(`/welcome/${i}`)}>Back</button>}
            <button className="btn btn-primary btn-lg" onClick={() => nav(i < 2 ? `/welcome/${i + 2}` : '/')}>{i < 2 ? 'Next' : 'Start quoting'}<IconArrowRight size={17} /></button>
          </div>
        </div>
        <div style={{ width: 600, flex: '0 0 600px', borderRadius: 10, overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'flex-end', padding: 28, minHeight: 700 }}>
          <img src={s.photo} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(11,31,27,0) 40%, rgba(11,31,27,.45))' }} />
          <div className="card" style={{ position: 'relative', width: '100%', boxShadow: '0 8px 24px rgba(0,0,0,.14)' }}>
            <div className="hstack" style={{ gap: 12 }}>
              {[['2', 'Quotes still being designed', 'warn'], ['1', 'Signed and ready to order', 'ok']].map(([v, l, tone]) => (
                <div key={l} className="hstack" style={{ flex: 1, gap: 12, background: 'var(--bg)', borderRadius: 8, padding: 12 }}>
                  <div className="vstack" style={{ gap: 1 }}><b style={{ fontSize: 22 }}>{v}</b><span className="tiny t2">{l}</span></div><span className="ml-auto"><Tag tone={`solid-${tone}`}>{tone === 'ok' ? 'Signed' : 'Draft'}</Tag></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

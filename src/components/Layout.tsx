// Top menu laid out like Framepoint (Leads, Customers, Orders, Pulse, Sales Agent, Help, Account) in the Jadeite design.
import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { IconHelpCircle, IconLogout, IconUser, IconRefresh, IconSettings, IconUsers, IconChevronDown, IconCheck, IconChevronRight, IconQuestionMark, IconPlayerPlay } from '@tabler/icons-react';
import { useStore } from '../data/store';
import { Avatar } from './ui';

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, [open, close]);
  return ref;
}

export function TopBar() {
  const st = useStore();
  const nav = useNavigate();
  const [help, setHelp] = useState(false);
  const [acc, setAcc] = useState(false);
  const [switching, setSwitching] = useState(false);
  const helpRef = useOutside(help, () => setHelp(false));
  const accRef = useOutside(acc, () => { setAcc(false); setSwitching(false); });
  const leads = st.leads.filter(l => !l.archived && !l.customer).length;
  const me = st.meUser;
  const items: [string, string, number?][] = [['/leads', 'Leads', leads], ['/customers', 'Customers'], ['/orders', 'Orders'], ['/pulse', 'Pulse'], ['/sales-agent', 'Sales Agent']];
  const go = (to: string) => { setHelp(false); setAcc(false); setSwitching(false); nav(to); };
  return (
    <header className="fp-top">
      <Link to="/customers" className="fp-brand"><img src="images/mark.svg" alt="" /><b>Jadeite</b><span>Quote Builder</span></Link>
      <nav className="fp-nav">
        {items.map(([to, label, n]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `fp-link ${isActive ? 'on' : ''}`}>{label}{n ? <em>{n}</em> : null}</NavLink>
        ))}
      </nav>
      <div className="fp-right">
        <div ref={helpRef} style={{ position: 'relative' }}>
          <button className="fp-icon" onClick={() => { setHelp(!help); setAcc(false); }} aria-label="Help"><IconQuestionMark size={18} /></button>
          {help && (
            <div className="popover" style={{ width: 220, padding: 6 }}>
              <button className="nav-item menu-row" onClick={() => go('/help/faq')}><IconHelpCircle size={17} /><span>FAQ</span></button>
              <button className="nav-item menu-row" onClick={() => go('/help/videos')}><IconPlayerPlay size={17} /><span>How To Videos</span></button>
            </div>
          )}
        </div>
        <div ref={accRef} style={{ position: 'relative' }}>
          <button className="fp-account" onClick={() => { setAcc(!acc); setHelp(false); setSwitching(false); }}>
            <Avatar i={me.initials} size={30} bg="#00c7a1" fg="#0b1f1b" /><span className="vstack" style={{ alignItems: 'flex-start', gap: 0 }}><b>{me.name.split(' ')[0]}</b><span className="tiny muted">{me.role}</span></span><IconChevronDown size={15} />
          </button>
          {acc && (
            <div className="popover" style={{ width: 270 }}>
              <div className="hstack" style={{ padding: 14, gap: 10, borderBottom: '1px solid var(--border)' }}><Avatar i={me.initials} size={38} bg="#00c7a1" fg="#0b1f1b" /><div className="vstack" style={{ gap: 1 }}><b>{me.name}</b><span className="tiny muted">{me.title} · {me.role}</span></div></div>
              {!switching ? (
                <div style={{ padding: 6 }}>
                  <button className="nav-item menu-row" onClick={() => go('/profile')}><IconUser size={17} /><span>My Profile</span></button>
                  {st.isAdmin && <button className="nav-item menu-row" onClick={() => go('/settings')}><IconSettings size={17} /><span>Settings</span></button>}
                  <button className="nav-item menu-row" onClick={() => setSwitching(true)}><IconUsers size={17} /><span>Switch demo person</span><IconChevronRight size={15} className="chev" /></button>
                  <button className="nav-item menu-row" onClick={() => { st.reset(); go('/customers'); }}><IconRefresh size={17} /><span>Reset demo data</span></button>
                  <button className="nav-item menu-row" onClick={() => go('/login')}><IconLogout size={17} /><span>Sign out</span></button>
                </div>
              ) : (
                <div style={{ padding: 6 }}>
                  <div className="tiny muted" style={{ padding: '6px 10px' }}>See the Quote Builder as:</div>
                  {st.users.filter(u => u.active).map(u => (
                    <button key={u.id} className="nav-item menu-row" style={{ height: 44 }} onClick={() => { st.set('me', () => u.id); go('/customers'); }}>
                      <Avatar i={u.initials} size={28} /><div className="vstack" style={{ alignItems: 'flex-start', gap: 0 }}><b style={{ fontSize: 12.5 }}>{u.name}</b><span className="tiny muted">{u.role} · {u.title}</span></div>{u.id === st.me && <IconCheck size={16} className="ml-auto" color="#0b6e5c" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export function AppLayout() {
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <div className="fp-app">
      <TopBar />
      <main className="fp-content"><Outlet /></main>
      <footer className="fp-foot"><span>© 2026 Jadeite Systems · Jadeite Glazing</span><span><Link to="/help/faq">Terms &amp; Conditions</Link> · <Link to="/help/faq">Privacy Policy</Link> · <Link to="/help/faq">Cookie Policy</Link></span></footer>
    </div>
  );
}

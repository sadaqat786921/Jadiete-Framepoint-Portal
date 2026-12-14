// Menu laid out like Framepoint (Leads, Customers, Orders, Pulse, Sales Agent, Help, Account) in the Jadeite design.
// Two options to show the client: a top bar (like Framepoint) or a side bar (like the rest of the Jadeite platform).
import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  IconHelpCircle, IconLogout, IconUser, IconRefresh, IconSettings, IconUsers, IconChevronDown, IconCheck, IconChevronRight, IconQuestionMark, IconPlayerPlay,
  IconInbox, IconTruckDelivery, IconChartBar, IconMessageChatbot, IconLayoutNavbar, IconLayoutSidebar, IconUserCircle,
} from '@tabler/icons-react';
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

const MENU: { to: string; label: string; icon: any; badge?: boolean }[] = [
  { to: '/leads', label: 'Leads', icon: IconInbox, badge: true }, { to: '/customers', label: 'Customers', icon: IconUsers }, { to: '/orders', label: 'Orders', icon: IconTruckDelivery },
  { to: '/pulse', label: 'Pulse', icon: IconChartBar }, { to: '/sales-agent', label: 'Sales Agent', icon: IconMessageChatbot },
];

// Switch to show the client both menu styles.
export function LayoutSwitch({ dark }: { dark?: boolean }) {
  const st = useStore();
  return (
    <div className={`lay-switch ${dark ? 'dark' : ''}`} title="Choose the menu style">
      <button className={st.layout === 'top' ? 'on' : ''} onClick={() => st.set('layout', () => 'top')}><IconLayoutNavbar size={15} />Top bar</button>
      <button className={st.layout === 'side' ? 'on' : ''} onClick={() => st.set('layout', () => 'side')}><IconLayoutSidebar size={15} />Side bar</button>
    </div>
  );
}

function AccountMenu({ dark }: { dark?: boolean }) {
  const st = useStore();
  const nav = useNavigate();
  const [acc, setAcc] = useState(false);
  const [switching, setSwitching] = useState(false);
  const ref = useOutside(acc, () => { setAcc(false); setSwitching(false); });
  const me = st.meUser;
  const go = (to: string) => { setAcc(false); setSwitching(false); nav(to); };
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className={`fp-account ${dark ? '' : 'light'}`} onClick={() => { setAcc(!acc); setSwitching(false); }}>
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
  );
}

function HelpMenu({ dark }: { dark?: boolean }) {
  const nav = useNavigate();
  const [help, setHelp] = useState(false);
  const ref = useOutside(help, () => setHelp(false));
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button className={`fp-icon ${dark ? '' : 'light'}`} onClick={() => setHelp(!help)} aria-label="Help"><IconQuestionMark size={18} /></button>
      {help && (
        <div className="popover" style={{ width: 220, padding: 6 }}>
          <button className="nav-item menu-row" onClick={() => { setHelp(false); nav('/help/faq'); }}><IconHelpCircle size={17} /><span>FAQ</span></button>
          <button className="nav-item menu-row" onClick={() => { setHelp(false); nav('/help/videos'); }}><IconPlayerPlay size={17} /><span>How To Videos</span></button>
        </div>
      )}
    </div>
  );
}

export function TopBar() {
  const st = useStore();
  const leads = st.leads.filter(l => !l.archived && !l.customer).length;
  return (
    <header className="fp-top">
      <Link to="/customers" className="fp-brand"><img src="images/mark.svg" alt="" /><b>Jadeite</b><span>Quote Builder</span></Link>
      <nav className="fp-nav">
        {MENU.map(m => <NavLink key={m.to} to={m.to} className={({ isActive }) => `fp-link ${isActive ? 'on' : ''}`}>{m.label}{m.badge && leads ? <em>{leads}</em> : null}</NavLink>)}
      </nav>
      <div className="fp-right">
        <LayoutSwitch dark />
        <HelpMenu dark />
        <AccountMenu dark />
      </div>
    </header>
  );
}

function SideBar() {
  const st = useStore();
  const leads = st.leads.filter(l => !l.archived && !l.customer).length;
  const item = (to: string, label: string, Icon: any, n?: number) => (
    <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Icon size={18} stroke={1.8} /><span>{label}</span>{n ? <em className="count" style={{ fontStyle: 'normal' }}>{n}</em> : null}</NavLink>
  );
  return (
    <aside className="sidebar">
      <div className="brand"><img src="images/mark.svg" alt="" /><b>Jadeite</b></div>
      <div className="workspace"><span className="ws-logo"><img src="images/mark.svg" alt="" /></span><span>Quote Builder</span></div>
      <div className="nav-label">Menu</div>
      {MENU.map(m => item(m.to, m.label, m.icon, m.badge ? leads : undefined))}
      <div className="nav-label">Help</div>
      {item('/help/faq', 'FAQ', IconHelpCircle)}
      {item('/help/videos', 'How To Videos', IconPlayerPlay)}
      <div className="nav-label">Account</div>
      {item('/profile', 'My Profile', IconUserCircle)}
      {st.isAdmin && item('/settings', 'Settings', IconSettings)}
    </aside>
  );
}

export function AppLayout() {
  const st = useStore();
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  const foot = <footer className="fp-foot"><span>© 2026 Jadeite Systems · Jadeite Glazing</span><span><Link to="/help/faq">Terms &amp; Conditions</Link> · <Link to="/help/faq">Privacy Policy</Link> · <Link to="/help/faq">Cookie Policy</Link></span></footer>;
  if (st.layout === 'side') return (
    <div className="app">
      <SideBar />
      <div className="main">
        <header className="header"><span className="small muted">Jadeite Quote Builder</span><div className="spacer" /><LayoutSwitch /><HelpMenu /><AccountMenu /></header>
        <main className="fp-content"><Outlet /></main>
        {foot}
      </div>
    </div>
  );
  return (
    <div className="fp-app">
      <TopBar />
      <main className="fp-content"><Outlet /></main>
      {foot}
    </div>
  );
}

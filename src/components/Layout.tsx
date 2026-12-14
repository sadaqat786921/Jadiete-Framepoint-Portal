import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import {
  IconLayoutDashboard, IconFileText, IconUsers, IconWorld, IconTruckDelivery, IconChartBar, IconSettings, IconSearch, IconBell, IconMenu2, IconChevronRight,
  IconArrowRight, IconHelpCircle, IconLogout, IconUser, IconSelector, IconRefresh, IconSignature, IconInbox, IconPackage, IconApps, IconUserCircle, IconCheck,
} from '@tabler/icons-react';
import { useStore } from '../data/store';
import { custName, qRef } from '../data/qb';
import { Avatar, Tile, Tag } from './ui';
import { IMG } from './bits';

type NavDef = { to: string; label: string; icon: any; end?: boolean; admin?: boolean };
const NAV: { section: string; items: NavDef[] }[] = [
  { section: 'Main', items: [{ to: '/', label: 'Home', icon: IconLayoutDashboard, end: true }, { to: '/quotes', label: 'Quotes', icon: IconFileText }, { to: '/customers', label: 'Customers', icon: IconUsers }] },
  { section: 'Sales', items: [{ to: '/leads', label: 'Website leads', icon: IconInbox }, { to: '/orders', label: 'Supplier orders', icon: IconTruckDelivery }, { to: '/reports', label: 'Reports', icon: IconChartBar }] },
  { section: 'Grow', items: [{ to: '/website', label: 'Website designer', icon: IconWorld }] },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const st = useStore();
  const live: Record<string, number> = {
    '/quotes': st.visibleQuotes.filter(q => !q.archived && q.status === 'Draft').length,
    '/leads': st.leads.filter(l => !l.archived && !l.customer).length,
    '/orders': st.orders.flatMap(o => o.parts).filter(p => p.status === 'New' || p.status === 'Ready to send').length,
  };
  const toOrder = st.visibleQuotes.filter(q => q.status === 'Signed' && !q.archived);
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="brand">
        <img src="images/mark.svg" alt="" />
        <b>Jadeite</b>
        <button className="collapse" onClick={onToggle} aria-label="Collapse menu"><IconMenu2 size={20} /></button>
      </div>
      <div className="workspace">
        <span className="ws-logo"><img src="images/mark.svg" alt="" /></span>
        <span>Jadeite · Quote Builder</span>
        <IconSelector size={15} className="ml-auto muted" style={{ marginLeft: 'auto' }} />
      </div>
      {NAV.map(s => (
        <React.Fragment key={s.section}>
          <div className="nav-label">{s.section}</div>
          {s.items.map(it => (
            <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={it.label}>
              <it.icon size={18} stroke={1.8} />
              <span>{it.label}</span>
              {live[it.to] ? <em className="count" style={{ fontStyle: 'normal' }}>{live[it.to]}</em> : null}
            </NavLink>
          ))}
        </React.Fragment>
      ))}
      <div className="nav-label">Account</div>
      {st.isAdmin && <NavLink to="/settings" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Settings"><IconSettings size={18} stroke={1.8} /><span>Settings</span><IconChevronRight size={15} className="chev" /></NavLink>}
      <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="My profile"><IconUserCircle size={18} stroke={1.8} /><span>My profile</span></NavLink>
      <NavLink to="/help" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Help"><IconHelpCircle size={18} stroke={1.8} /><span>Help and guides</span></NavLink>
      <div className="promo">
        <img src={IMG.house} alt="" style={{ objectPosition: 'center 40%' }} />
        <div>
          <b>{toOrder.length ? `${toOrder.length} signed quote${toOrder.length === 1 ? '' : 's'} to order` : 'Start a new quote'}</b>
          <p>{toOrder.length ? 'The customer has signed. Send the orders to the suppliers.' : 'Draw the windows once and the price follows.'}</p>
          <Link to={toOrder.length ? `/quotes/${toOrder[0].id}` : '/quotes?new=1'}>{toOrder.length ? 'Open it' : 'New quote'} <IconArrowRight size={13} /></Link>
        </div>
      </div>
    </aside>
  );
}

const PAGES = [
  ['Home', '/'], ['Quotes', '/quotes'], ['Customers', '/customers'], ['Website leads', '/leads'], ['Supplier orders', '/orders'], ['Reports', '/reports'], ['Website designer', '/website'], ['My profile', '/profile'], ['Help and guides', '/help'], ['Settings', '/settings'],
];
function CommandSearch({ onClose }: { onClose: () => void }) {
  const st = useStore();
  const [q, setQ] = useState('');
  const nav = useNavigate();
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  const s = q.toLowerCase().trim();
  const cust = st.visibleCustomers.filter(c => !s || (custName(c) + c.postcode + c.address + c.email).toLowerCase().includes(s)).slice(0, 5);
  const quotes = st.visibleQuotes.filter(x => !s || (qRef(x) + x.name + custName(st.customers.find(c => c.id === x.customer))).toLowerCase().includes(s)).slice(0, 5);
  const pages = PAGES.filter(([n, to]) => (st.isAdmin || to !== '/settings') && (!s || n.toLowerCase().includes(s)));
  const go = (to: string) => { onClose(); nav(to); };
  const Row = ({ to, icon, title, sub, tag }: { to: string; icon: React.ReactNode; title: string; sub: string; tag?: React.ReactNode }) => (
    <button onClick={() => go(to)} className="nav-item" style={{ width: '100%', border: 0, background: 'none', height: 50, gap: 12 }}>
      {icon}<div className="vstack" style={{ alignItems: 'flex-start', gap: 1 }}><b style={{ fontSize: 13 }}>{title}</b><span className="tiny muted">{sub}</span></div>{tag && <span className="ml-auto">{tag}</span>}
    </button>
  );
  return (
    <div className="overlay" onMouseDown={onClose} style={{ alignItems: 'flex-start' }}>
      <div className="cmd" onMouseDown={e => e.stopPropagation()}>
        <div className="hstack" style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', gap: 10 }}>
          <IconSearch size={18} color="#6b7a78" />
          <input ref={ref} value={q} onChange={e => setQ(e.target.value)} placeholder="Search customers, quote numbers or pages…" style={{ border: 0, outline: 0, fontSize: 15, flex: 1 }} />
          <kbd className="tiny muted">Esc</kbd>
        </div>
        <div style={{ maxHeight: 460, overflowY: 'auto', padding: 8 }}>
          {quotes.length > 0 && <div className="nav-label">Quotes</div>}
          {quotes.map(x => <Row key={x.id} to={`/quotes/${x.id}`} icon={<Tile icon={<IconFileText size={17} />} size={34} />} title={`${qRef(x)} · ${x.name}`} sub={custName(st.customers.find(c => c.id === x.customer))} tag={<Tag tone={x.status === 'Signed' ? 'ok' : 'grey'}>{x.status}</Tag>} />)}
          {cust.length > 0 && <div className="nav-label">Customers</div>}
          {cust.map(c => <Row key={c.id} to={`/customers/${c.id}`} icon={<Avatar i={(c.first[0] + (c.last[0] || '')).toUpperCase()} size={34} />} title={custName(c)} sub={`${c.address} · ${c.postcode}`} />)}
          {pages.length > 0 && <div className="nav-label">Pages</div>}
          {pages.map(([n, to]) => <Row key={to} to={to} icon={<Tile icon={<IconApps size={17} />} size={34} color="#3a4a4a" />} title={n} sub="Go to page" />)}
          {!quotes.length && !cust.length && !pages.length && <div className="small muted" style={{ padding: 16 }}>Nothing matches “{q}”.</div>}
        </div>
      </div>
    </div>
  );
}

const noteIcon: Record<string, any> = { sign: IconSignature, lead: IconInbox, order: IconPackage, quote: IconFileText };
export function Header() {
  const st = useStore();
  const [search, setSearch] = useState(false);
  const [bell, setBell] = useState(false);
  const [menu, setMenu] = useState(false);
  const [switching, setSwitching] = useState(false);
  const nav = useNavigate();
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, []);
  const unread = st.notes.filter(n => !n.read).length;
  const me = st.meUser;
  return (
    <header className="header">
      <div className="search" onClick={() => setSearch(true)}><IconSearch size={16} />Search<kbd>⌘K</kbd></div>
      <div className="spacer" />
      <Tag tone={me.role === 'Admin' ? 'solid-info' : me.role === 'Manager' ? 'jade' : 'grey'}>{me.role === 'Admin' ? 'Admin' : me.role === 'Manager' ? 'Manager' : 'User'}</Tag>
      <div style={{ position: 'relative' }}>
        <button className="icon-btn" onClick={() => { setBell(!bell); setMenu(false); }} aria-label="Notifications"><IconBell size={18} />{unread > 0 && <span className="dot" />}</button>
        {bell && (
          <div className="popover">
            <div className="between" style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)' }}><b style={{ fontSize: 14 }}>Notifications</b><button className="link" onClick={() => st.set('notes', ns => ns.map(n => ({ ...n, read: true })))}>Mark all as read</button></div>
            <div className="list" style={{ maxHeight: 420, overflowY: 'auto' }}>
              {st.notes.map(n => {
                const I = noteIcon[n.icon];
                return (
                  <button key={n.id} className="hstack" onClick={() => { setBell(false); st.set('notes', ns => ns.map(x => (x.id === n.id ? { ...x, read: true } : x))); nav(n.to); }} style={{ padding: '12px 16px', gap: 12, alignItems: 'flex-start', width: '100%', border: 0, background: n.read ? '#fff' : 'var(--tint-2)', textAlign: 'left' }}>
                    <Tile icon={<I size={17} />} size={34} radius={17} color={n.icon === 'sign' ? '#1f9d5b' : '#0b6e5c'} />
                    <div className="vstack" style={{ gap: 2, flex: 1, minWidth: 0 }}><b style={{ fontSize: 13 }}>{n.title}</b><span className="small muted">{n.sub}</span></div>
                    <span className="tiny muted">{n.when}</span>
                  </button>
                );
              })}
              {st.notes.length === 0 && <div className="small muted" style={{ padding: 16 }}>Nothing new.</div>}
            </div>
          </div>
        )}
      </div>
      <div style={{ position: 'relative' }}>
        <button className="me" onClick={() => { setMenu(!menu); setBell(false); setSwitching(false); }}>{me.initials}</button>
        {menu && (
          <div className="popover" style={{ width: 270 }}>
            <div className="hstack" style={{ padding: 14, gap: 10, borderBottom: '1px solid var(--border)' }}><Avatar i={me.initials} size={38} bg="#00c7a1" fg="#0b1f1b" /><div className="vstack" style={{ gap: 1 }}><b>{me.name}</b><span className="tiny muted">{me.title} · {me.role}</span></div></div>
            {!switching ? (
              <div style={{ padding: 6 }}>
                <button className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => { setMenu(false); nav('/profile'); }}><IconUser size={17} /><span>My profile</span></button>
                <button className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => setSwitching(true)}><IconUsers size={17} /><span>Switch demo person</span><IconChevronRight size={15} className="chev" /></button>
                <button className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => { setMenu(false); nav('/welcome/1'); }}><IconHelpCircle size={17} /><span>Take the tour again</span></button>
                <button className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => { setMenu(false); st.reset(); nav('/'); }}><IconRefresh size={17} /><span>Reset demo data</span></button>
                <button className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => nav('/login')}><IconLogout size={17} /><span>Sign out</span></button>
              </div>
            ) : (
              <div style={{ padding: 6 }}>
                <div className="tiny muted" style={{ padding: '6px 10px' }}>See the Quote Builder as:</div>
                {st.users.filter(u => u.active).map(u => (
                  <button key={u.id} className="nav-item" style={{ width: '100%', border: 0, background: 'none', height: 44 }} onClick={() => { st.set('me', () => u.id); setMenu(false); nav('/'); }}>
                    <Avatar i={u.initials} size={28} /><div className="vstack" style={{ alignItems: 'flex-start', gap: 0 }}><b style={{ fontSize: 12.5 }}>{u.name}</b><span className="tiny muted">{u.role} · {u.title}</span></div>{u.id === st.me && <IconCheck size={16} className="ml-auto" color="#0b6e5c" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {search && <CommandSearch onClose={() => setSearch(false)} />}
    </header>
  );
}

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const loc = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <div className="app">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className="main">
        <Header />
        <main className="content"><Outlet /></main>
        <footer className="footer"><span>© 2026 Jadeite Systems · Jadeite Glazing</span><span>Quote Builder · Help · Privacy</span></footer>
      </div>
    </div>
  );
}

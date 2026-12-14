// Customers list and the customer page (Quotes for X), laid out like Framepoint.
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  IconPlus, IconSearch, IconFileText, IconChevronDown, IconChevronUp, IconPencil, IconArchive, IconArchiveOff, IconUsers, IconCamera, IconEye, IconCopy, IconDots,
  IconChartBar, IconTruckDelivery, IconDownload, IconLock, IconChevronRight,
} from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import { QB, totals, custName, custInitials, qRef, Item, STATUS_TONE } from '../data/qb';
import { Tag, Avatar, Empty, useToast, toneColor } from '../components/ui';
import { StatusTag, Confirm } from '../components/bits';
import { WindowDrawing } from '../components/Drawing';
import { CustomerModal } from '../components/Modals';
import { startOrder } from './Preview';

export function QuoteThumb({ q, size = 56 }: { q: QB; size?: number }) {
  const it = q.lines.find(l => l.type === 'design' && (l as Item).drawn) as Item | undefined;
  return <div className="thumbbox" style={{ width: size, height: size * 0.82 }}>{it ? <WindowDrawing item={it} /> : <IconFileText size={18} color="#6b7a78" />}</div>;
}

export function Customers() {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [find, setFind] = useState('');
  const [who, setWho] = useState<string>(st.me);
  const [archived, setArchived] = useState(false);
  const [add, setAdd] = useState(false);
  const [arch, setArch] = useState<string | null>(null);
  const canArchive = st.isManager;
  const base = st.visibleCustomers.filter(c => who === 'all' || c.owner === who);
  const list = base.filter(c => c.archived === archived && (custName(c) + c.postcode + c.address + c.email + c.phone).toLowerCase().includes(find.toLowerCase()));
  const owners = st.users.filter(u => u.active && (st.isManager || !st.settings.segmentation || u.id === st.me));
  return (
    <>
      <div className="between">
        <div className="vstack" style={{ gap: 4 }}><h1 className="fp-h1">My customers</h1><span className="small muted">Everyone you have quoted for. Open a customer to see and start their quotes.</span></div>
        <div className="hstack" style={{ gap: 10 }}>
          <select className="input" style={{ width: 210 }} value={who} onChange={e => setWho(e.target.value)}>
            {owners.map(u => <option key={u.id} value={u.id}>{u.name.split(' ')[0]}'s Customers</option>)}
            {(st.isManager || !st.settings.segmentation) && <option value="all">All Customers</option>}
          </select>
          <Link to="/pulse" className="fp-iconbtn" title="Pulse (analytics)"><IconChartBar size={18} /></Link>
          <button className="btn btn-primary" onClick={() => setAdd(true)}><IconPlus size={16} />New Customer</button>
        </div>
      </div>
      <div className="hstack" style={{ gap: 10 }}>
        <div className="input-icon" style={{ flex: 1 }}><IconSearch size={16} /><input className="input" placeholder="Search" value={find} onChange={e => setFind(e.target.value)} /></div>
        {canArchive && <div className="seg"><button className={!archived ? 'on' : ''} onClick={() => setArchived(false)}>Live</button><button className={archived ? 'on' : ''} onClick={() => setArchived(true)}>Archived</button></div>}
      </div>
      <div className="vstack" style={{ gap: 10 }}>
        {list.map(c => {
          const qs = st.quotes.filter(q => q.customer === c.id && !q.archived);
          const latest = qs[0];
          return (
            <div key={c.id} className="fp-row" style={{ cursor: 'pointer' }} onClick={() => nav(`/customers/${c.id}`)}>
              <Avatar i={custInitials(c)} size={40} />
              <div className="vstack" style={{ gap: 2, flex: 1, minWidth: 0 }}><b>{custName(c)}</b><span className="small muted">{c.address}, {c.postcode}</span></div>
              <div className="vstack" style={{ gap: 2, width: 170 }}><span className="tiny muted">Phone</span><span className="small">{c.phone || '—'}</span></div>
              <div className="vstack" style={{ gap: 2, width: 120 }}><span className="tiny muted">Quotes</span><span className="small">{qs.length}</span></div>
              <div className="vstack" style={{ gap: 2, width: 160 }}><span className="tiny muted">Last edited</span><span className="small">{latest ? latest.edited : c.created}</span></div>
              {canArchive && <button className="fp-iconbtn" title={c.archived ? 'Restore customer' : 'Archive customer'} onClick={e => { e.stopPropagation(); c.archived ? (st.set('customers', cs => cs.map(x => (x.id === c.id ? { ...x, archived: false } : x))), toast(`${custName(c)} restored`)) : setArch(c.id); }}>{c.archived ? <IconArchiveOff size={17} /> : <IconArchive size={17} />}</button>}
              <IconChevronRight size={18} color="#6b7a78" />
            </div>
          );
        })}
        {list.length === 0 && <div className="card"><Empty icon={<IconUsers size={22} />} title={archived ? 'No archived customers' : "You don't have any customers yet"} sub={archived ? '' : 'Create a new customer to start a quote.'} action={!archived && <button className="btn btn-primary" onClick={() => setAdd(true)}><IconPlus size={16} />New Customer</button>} /></div>}
      </div>
      {add && <CustomerModal onClose={() => setAdd(false)} onSaved={c => { toast(`A new customer profile for ${custName(c)} has been created`); nav(`/customers/${c.id}`); }} />}
      {arch && <Confirm title="Archive this customer?" body="The customer and their quotes move to Archived. You can restore them at any time." cta="Archive customer" onClose={() => setArch(null)} onYes={() => { st.set('customers', cs => cs.map(x => (x.id === arch ? { ...x, archived: true } : x))); toast('Customer archived'); }} />}
    </>
  );
}

// One quote row, as on Framepoint: colour bar, reference, status, total, items and makeovers, and the "..." icons.
export function QuoteRow({ q, onArchive }: { q: QB; onArchive: (q: QB) => void }) {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const t = totals(q, st.settings);
  const status = q.archived ? 'Archived' : q.status === 'Signed' ? 'Accepted' : q.status;
  return (
    <div className="fp-row" style={{ cursor: 'pointer', paddingLeft: 20 }} onClick={() => nav(`/quotes/${q.id}`)}>
      <span className="bar" style={{ background: q.archived ? '#c5cfcc' : toneColor[STATUS_TONE[q.status]] || '#6b7a78' }} />
      <QuoteThumb q={q} size={52} />
      <div className="vstack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
        <b className="hstack" style={{ gap: 6 }}>{qRef(q)}{q.status !== 'Draft' && <IconLock size={14} color="#e0a100" />}<span className="muted" style={{ fontWeight: 400 }}>· {q.name}</span></b>
        <span className="small muted">{status} - Edited {q.edited}</span>
      </div>
      <div className="vstack" style={{ gap: 2, width: 150, alignItems: 'flex-end' }}><b style={{ fontSize: 15 }}>{gbp(t.final)}</b><span className="tiny muted">{q.lines.length} item{q.lines.length === 1 ? '' : 's'} | {q.makeovers.length} makeover{q.makeovers.length === 1 ? '' : 's'}</span></div>
      <div className="hstack" style={{ gap: 6 }} onClick={e => e.stopPropagation()}>
        {open && (
          <>
            <button className="fp-iconbtn" title="Visualiser tool" onClick={() => nav(`/quotes/${q.id}?tab=visualiser`)}><IconCamera size={17} /></button>
            <button className="fp-iconbtn" title="Preview quote PDF" onClick={() => nav(`/quotes/${q.id}/preview`)}><IconEye size={17} /></button>
            <button className="fp-iconbtn" title="Copy quote" onClick={() => { const n = st.copyQuote(q.id); toast(`Copied as ${qRef(n)}`); nav(`/quotes/${n.id}`); }}><IconCopy size={17} /></button>
            <button className="fp-iconbtn" title={q.archived ? 'Restore quote' : 'Archive quote'} onClick={() => (q.archived ? (st.setQuote(q.id, { archived: false }, 'Quote restored'), toast('Quote restored')) : onArchive(q))}>{q.archived ? <IconArchiveOff size={17} /> : <IconArchive size={17} />}</button>
          </>
        )}
        <button className="fp-iconbtn" title="More" onClick={() => setOpen(!open)}><IconDots size={17} /></button>
      </div>
    </div>
  );
}

export function CustomerPage() {
  const { id = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const c = st.customers.find(x => x.id === id);
  const [tab, setTab] = useState<'quotes' | 'orders'>('quotes');
  const [edit, setEdit] = useState(false);
  const [details, setDetails] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [arch, setArch] = useState<QB | null>(null);
  const [order, setOrder] = useState<QB | null>(null);
  if (!c) return <div className="card"><Empty icon={<IconUsers size={22} />} title="Customer not found" action={<Link className="btn btn-primary" to="/customers">Back to my customers</Link>} /></div>;
  const all = st.quotes.filter(q => q.customer === c.id);
  const qs = all.filter(q => showArchived || !q.archived);
  const orders = st.orders.filter(o => o.customer === c.id);
  const accepted = all.filter(q => q.status === 'Signed' && !q.archived);
  const newQuote = () => { const q = st.newQuote(c.id, 'Untitled Quote'); toast('New quote started'); nav(`/quotes/${q.id}`); };
  return (
    <>
      <div className="fp-crumb"><Link to="/customers">My customers</Link><IconChevronRight size={14} /><span>Quotes for {custName(c)}</span></div>
      <div className="between">
        <h1 className="fp-h1">{custName(c)}</h1>
        <div className="hstack" style={{ gap: 10 }}>
          {accepted.length > 0 && <button className="btn btn-dark" onClick={() => setOrder(accepted[0])}><IconTruckDelivery size={16} />Start Order</button>}
          <button className="btn btn-primary" disabled={c.archived} onClick={newQuote}><IconPlus size={16} />New Quote</button>
        </div>
      </div>
      {c.archived && <div className="alert warn small"><IconArchive size={16} />This customer is archived.{st.isManager && <button className="btn btn-dark btn-xs ml-auto" onClick={() => { st.set('customers', cs => cs.map(x => (x.id === c.id ? { ...x, archived: false } : x))); toast('Customer restored'); }}>Restore</button>}</div>}
      <div className="fp-expander">
        <button onClick={() => setDetails(!details)}>Customer details{details ? <IconChevronUp size={17} /> : <IconChevronDown size={17} />}<span className="ml-auto" /><span className="btn btn-outline btn-sm" onClick={e => { e.stopPropagation(); setEdit(true); }}><IconPencil size={15} />Edit</span></button>
        {details && (
          <div style={{ padding: '0 16px 16px' }}>
            <div className="spec">
              {[['Full name', custName(c)], ['Phone', [c.phone, c.phone2].filter(Boolean).join(' · ') || '—'], ['Email', c.email || '—'], ['Address', `${c.address}, ${c.postcode}`], ['Internal customer reference', c.ref || '—'], ['Payment terms', c.terms], ['Stage payments', c.stages.map(s => `${s.label} ${s.pct}%`).join(' · ')]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
            </div>
          </div>
        )}
      </div>
      <div className="fp-tabs">
        <button className={tab === 'quotes' ? 'on' : ''} onClick={() => setTab('quotes')}>Quotes</button>
        {orders.length > 0 && <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>Orders</button>}
      </div>
      {tab === 'quotes' && (
        <div className="vstack" style={{ gap: 10 }}>
          {all.some(q => q.archived) && <span className="hstack small" style={{ gap: 8 }}><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} />Show archived quotes</span>}
          {qs.map(q => <QuoteRow key={q.id} q={q} onArchive={setArch} />)}
          {qs.length === 0 && <div className="card"><Empty icon={<IconFileText size={22} />} title="You don't have any quotes for this customer yet." action={!c.archived && <button className="btn btn-primary" onClick={newQuote}><IconPlus size={16} />New Quote</button>} /></div>}
        </div>
      )}
      {tab === 'orders' && (
        <div className="vstack" style={{ gap: 10 }}>
          {orders.flatMap(o => o.parts.map(p => (
            <div key={p.id} className="fp-row" style={{ cursor: 'pointer' }} onClick={() => nav(`/orders/${o.id}`)}>
              <div className="vstack" style={{ gap: 2, flex: 1 }}><b>{p.ref}</b><span className="small muted">{p.supplier} · {p.lines.length} items</span></div>
              <Tag tone={p.status === 'Accepted' ? 'ok' : p.status === 'Sent' ? 'info' : p.status === 'Ready to send' ? 'warn' : 'grey'}>{p.status}</Tag>
              <button className="fp-iconbtn" title="Part Order PDF" onClick={e => { e.stopPropagation(); toast(`${p.ref}.pdf downloaded`); }}><IconDownload size={17} /></button>
            </div>
          )))}
        </div>
      )}
      {edit && <CustomerModal value={c} onClose={() => setEdit(false)} onSaved={() => toast('Customer details updated')} />}
      {arch && <Confirm title="Archive this quote?" body={`${qRef(arch)} will be archived. You can restore it at any time.`} cta="Archive quote" onClose={() => setArch(null)} onYes={() => { st.setQuote(arch.id, { archived: true }, 'Quote archived'); toast('Quote archived'); }} />}
      {order && <Confirm title="Start the order?" body={<>Quote <b>{qRef(order)}</b> was accepted. One part order is made for each manufacturer so you can check and send them.</>} cta="Start Order" onClose={() => setOrder(null)} onYes={() => { const o = startOrder(st as any, order); toast('Order started'); nav(`/orders/${o.id}`); }} />}
    </>
  );
}
export { StatusTag };

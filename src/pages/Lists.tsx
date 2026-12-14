// Home, Quotes list and Customers.
import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  IconPlus, IconSearch, IconFileText, IconChevronRight, IconSignature, IconPencil, IconInbox, IconTruckDelivery, IconSend, IconArchive, IconArchiveOff, IconUsers, IconUserPlus,
  IconCurrencyPound, IconTrophy, IconClock, IconPhone, IconMail, IconMapPin, IconArrowRight, IconChartBar,
} from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import { QB, totals, custName, custInitials, qRef, Item, STATUS_WORDS } from '../data/qb';
import { PageHead, Tag, Avatar, Tile, Empty, Tabs, useToast } from '../components/ui';
import { StatusTag, Confirm, IMG } from '../components/bits';
import { WindowDrawing } from '../components/Drawing';
import { NewQuoteModal, CustomerModal } from '../components/Modals';

function QuoteThumb({ q }: { q: QB }) {
  const it = q.lines.find(l => l.type === 'design' && (l as Item).drawn) as Item | undefined;
  return <div className="thumbbox" style={{ width: 56, height: 46 }}>{it ? <WindowDrawing item={it} /> : <IconFileText size={18} color="#6b7a78" />}</div>;
}

export function Home() {
  const st = useStore();
  const nav = useNavigate();
  const [newQ, setNewQ] = useState(false);
  const live = st.visibleQuotes.filter(q => !q.archived);
  const val = (qs: QB[]) => qs.reduce((a, q) => a + totals(q, st.settings).final, 0);
  const drafts = live.filter(q => q.status === 'Draft');
  const waiting = live.filter(q => q.status === 'Sent' || q.status === 'Locked');
  const signed = live.filter(q => q.status === 'Signed');
  const leads = st.leads.filter(l => !l.archived && !l.customer);
  const me = st.meUser;
  return (
    <>
      <PageHead title={`Good morning, ${me.name.split(' ')[0]}`} crumbs={[{ label: 'Friday 16 October' }]} actions={<button className="btn btn-primary" onClick={() => setNewQ(true)}><IconPlus size={16} />New quote</button>} />
      <div className="grid-4">
        {[[IconPencil, 'Still being designed', drafts.length, gbp(val(drafts)), '/quotes?show=Draft'], [IconSend, 'Waiting for the customer', waiting.length, gbp(val(waiting)), '/quotes?show=Sent'], [IconSignature, 'Signed · ready to order', signed.length, gbp(val(signed)), '/quotes?show=Signed'], [IconInbox, 'New website leads', leads.length, 'Designed by homeowners', '/leads']].map(([I, l, n, s, to]: any) => (
          <Link key={l} to={to} className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 }}><Tile icon={<I size={22} />} size={48} /><div className="vstack" style={{ gap: 2 }}><span className="small t2">{l}</span><b style={{ fontSize: 22 }}>{n}</b><span className="tiny muted">{s}</span></div></Link>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 20 }}>
        <div className="card flush">
          <div className="toolbar"><b>Carry on where you left off</b><Link to="/quotes" className="link ml-auto">All quotes</Link></div>
          <div className="list">
            {[...live].sort((a, b) => (a.status === 'Draft' ? -1 : 1) - (b.status === 'Draft' ? -1 : 1)).slice(0, 6).map(q => (
              <button key={q.id} className="hstack row-btn" onClick={() => nav(`/quotes/${q.id}`)}>
                <QuoteThumb q={q} />
                <div className="vstack" style={{ gap: 2, flex: 1, minWidth: 0, textAlign: 'left' }}><b>{custName(st.customers.find(c => c.id === q.customer))} · {q.name}</b><span className="tiny muted">{qRef(q)} · {q.lines.length} items · changed {q.edited}</span></div>
                <b>{gbp(totals(q, st.settings).final)}</b><StatusTag q={q} /><IconChevronRight size={16} color="#6b7a78" />
              </button>
            ))}
          </div>
        </div>
        <div className="vstack" style={{ gap: 20 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
            <img src={IMG.bifold} alt="" style={{ height: 130, objectFit: 'cover', width: '100%' }} />
            <div className="vstack" style={{ padding: 16, gap: 8 }}><b style={{ fontSize: 15 }}>Draw it once, price it straight away</b><span className="small t2">Pick a product, draw the frame with your finger or mouse, then choose openers, colours, glass and handles. The price follows every change.</span><button className="btn btn-dark btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setNewQ(true)}>Start a quote<IconArrowRight size={15} /></button></div>
          </div>
          <div className="card">
            <div className="between"><b>Website leads</b><Link to="/leads" className="link">See all</Link></div>
            {leads.slice(0, 3).map(l => <Link key={l.id} to={`/leads?open=${l.id}`} className="hstack" style={{ gap: 10 }}><Avatar i={l.name.split(' ').map(x => x[0]).join('').slice(0, 2)} size={34} /><div className="vstack" style={{ gap: 1, flex: 1 }}><b className="small">{l.name} · {l.town}</b><span className="tiny muted">{l.items.length} item{l.items.length === 1 ? '' : 's'} designed · {l.created}</span></div><IconChevronRight size={15} color="#6b7a78" /></Link>)}
            {leads.length === 0 && <span className="small muted">No new leads.</span>}
          </div>
          <div className="card">
            <div className="between"><b>Orders to send</b><Link to="/orders" className="link">Supplier orders</Link></div>
            {st.orders.flatMap(o => o.parts.filter(p => p.status === 'New' || p.status === 'Ready to send').map(p => ({ o, p }))).slice(0, 3).map(({ o, p }) => <Link key={p.id} to={`/orders/${o.id}`} className="hstack small" style={{ gap: 10 }}><Tile icon={<IconTruckDelivery size={16} />} size={32} /><span className="vstack" style={{ gap: 0, flex: 1 }}><b>{p.supplier}</b><span className="tiny muted">{custName(st.customers.find(c => c.id === o.customer))}</span></span><Tag tone="warn">{p.status}</Tag></Link>)}
            {!st.orders.some(o => o.parts.some(p => p.status === 'New' || p.status === 'Ready to send')) && <span className="small muted">Nothing waiting to be sent.</span>}
          </div>
        </div>
      </div>
      {newQ && <NewQuoteModal onClose={() => setNewQ(false)} />}
    </>
  );
}

export function Quotes() {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [f, setF] = useState(params.get('show') || 'All');
  const [who, setWho] = useState('all');
  const [find, setFind] = useState('');
  const [newQ, setNewQ] = useState(params.get('new') === '1');
  const [arch, setArch] = useState<QB | null>(null);
  const filters = ['All', 'Draft', 'Locked', 'Sent', 'Signed', 'Ordered', 'Archived'];
  const label: Record<string, string> = { All: 'All', Draft: 'Designing', Locked: 'Finished', Sent: 'Sent', Signed: 'Signed', Ordered: 'Ordered', Archived: 'Archived' };
  const match = (q: QB, s: string) => (s === 'Archived' ? q.archived : !q.archived && (s === 'All' || q.status === s));
  const base = st.visibleQuotes.filter(q => who === 'all' || q.owner === who);
  const list = base.filter(q => match(q, f) && (qRef(q) + q.name + custName(st.customers.find(c => c.id === q.customer)) + (st.customers.find(c => c.id === q.customer)?.postcode || '')).toLowerCase().includes(find.toLowerCase()));
  return (
    <>
      <PageHead title="Quotes" crumbs={[{ label: 'Home', to: '/' }, { label: 'Quotes' }]} actions={<button className="btn btn-primary" onClick={() => setNewQ(true)}><IconPlus size={16} />New quote</button>} />
      <div className="card flush">
        <div className="toolbar">
          <div className="input-icon" style={{ width: 300 }}><IconSearch size={16} /><input className="input" style={{ height: 36 }} placeholder="Search customer, postcode or quote number" value={find} onChange={e => setFind(e.target.value)} /></div>
          {filters.map(s => <button key={s} className={`chip ${f === s ? 'on' : ''}`} onClick={() => setF(s)}>{label[s]}<span className="n">{base.filter(q => match(q, s)).length}</span></button>)}
          {(st.isManager || !st.settings.segmentation) && <select className="input ml-auto" style={{ width: 190, height: 36 }} value={who} onChange={e => setWho(e.target.value)}><option value="all">Everyone's quotes</option>{st.users.filter(u => u.active).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select>}
        </div>
        <table className="tbl">
          <thead><tr><th></th><th>Quote</th><th>Customer</th><th>Items</th><th>Total inc VAT</th><th>Salesperson</th><th>Changed</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map(q => { const c = st.customers.find(x => x.id === q.customer); return (
              <tr key={q.id} className="click" onClick={() => nav(`/quotes/${q.id}`)}>
                <td style={{ width: 70 }}><QuoteThumb q={q} /></td>
                <td><b>{qRef(q)}</b><div className="tiny muted">{q.name}</div></td>
                <td><b>{custName(c)}</b><div className="tiny muted">{c?.postcode}</div></td>
                <td className="t2">{q.lines.length}</td>
                <td className="b">{gbp(totals(q, st.settings).final)}</td>
                <td className="t2">{st.users.find(u => u.id === q.owner)?.name}</td>
                <td className="t2">{q.edited}</td>
                <td><StatusTag q={q} /></td>
                <td onClick={e => e.stopPropagation()}><button className="icon-btn" title={q.archived ? 'Bring back' : 'Archive'} onClick={() => (q.archived ? (st.setQuote(q.id, { archived: false }, 'Quote brought back from the archive'), toast('Quote restored')) : setArch(q))}>{q.archived ? <IconArchiveOff size={15} /> : <IconArchive size={15} />}</button></td>
              </tr>); })}
            {list.length === 0 && <tr><td colSpan={9}><Empty icon={<IconFileText size={22} />} title="No quotes here" sub="Try another filter, or start a new quote." /></td></tr>}
          </tbody>
        </table>
      </div>
      {newQ && <NewQuoteModal onClose={() => setNewQ(false)} />}
      {arch && <Confirm title="Archive this quote?" body={`${qRef(arch)} moves to Archived. You can bring it back at any time.`} cta="Archive" onClose={() => setArch(null)} onYes={() => { st.setQuote(arch.id, { archived: true }, 'Quote archived'); toast('Quote archived'); }} />}
    </>
  );
}

export function Customers() {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [find, setFind] = useState('');
  const [who, setWho] = useState(st.isManager ? 'all' : st.me);
  const [tab, setTab] = useState('live');
  const [add, setAdd] = useState(false);
  const [arch, setArch] = useState<string | null>(null);
  const base = st.visibleCustomers.filter(c => who === 'all' || c.owner === who);
  const list = base.filter(c => (tab === 'archived' ? c.archived : !c.archived) && (custName(c) + c.postcode + c.address + c.email + c.phone).toLowerCase().includes(find.toLowerCase()));
  const canArchive = st.isManager;
  return (
    <>
      <PageHead title="Customers" crumbs={[{ label: 'Home', to: '/' }, { label: 'Customers' }]} actions={<button className="btn btn-primary" onClick={() => setAdd(true)}><IconUserPlus size={16} />New customer</button>} />
      <div className="card flush">
        <div className="toolbar">
          <div className="input-icon" style={{ width: 300 }}><IconSearch size={16} /><input className="input" style={{ height: 36 }} placeholder="Search name, address, postcode or phone" value={find} onChange={e => setFind(e.target.value)} /></div>
          <button className={`chip ${tab === 'live' ? 'on' : ''}`} onClick={() => setTab('live')}>Customers<span className="n">{base.filter(c => !c.archived).length}</span></button>
          <button className={`chip ${tab === 'archived' ? 'on' : ''}`} onClick={() => setTab('archived')}>Archived<span className="n">{base.filter(c => c.archived).length}</span></button>
          <select className="input ml-auto" style={{ width: 200, height: 36 }} value={who} onChange={e => setWho(e.target.value)}>
            {(st.isManager || !st.settings.segmentation) && <option value="all">Everyone's customers</option>}
            {st.users.filter(u => u.active && (st.isManager || !st.settings.segmentation || u.id === st.me)).map(u => <option key={u.id} value={u.id}>{u.id === st.me ? 'My customers' : `${u.name}'s customers`}</option>)}
          </select>
        </div>
        <table className="tbl">
          <thead><tr><th>Customer</th><th>Address</th><th>Phone</th><th>Quotes</th><th>Salesperson</th><th>Added</th><th></th></tr></thead>
          <tbody>
            {list.map(c => { const qs = st.quotes.filter(q => q.customer === c.id && !q.archived); return (
              <tr key={c.id} className="click" onClick={() => nav(`/customers/${c.id}`)}>
                <td><div className="hstack" style={{ gap: 10 }}><Avatar i={custInitials(c)} size={32} /><div className="vstack" style={{ gap: 1 }}><b>{custName(c)}</b><span className="tiny muted">{c.email || 'No email'}</span></div></div></td>
                <td className="t2">{c.address}, {c.postcode}</td><td className="t2">{c.phone}</td>
                <td>{qs.length ? <Tag tone="jade">{qs.length} quote{qs.length === 1 ? '' : 's'}</Tag> : <span className="tiny muted">None yet</span>}</td>
                <td className="t2">{st.users.find(u => u.id === c.owner)?.name}</td><td className="t2">{c.created}</td>
                <td onClick={e => e.stopPropagation()}>{canArchive && <button className="icon-btn" title={c.archived ? 'Bring back' : 'Archive'} onClick={() => (c.archived ? (st.set('customers', cs => cs.map(x => (x.id === c.id ? { ...x, archived: false } : x))), toast(`${custName(c)} brought back`)) : setArch(c.id))}>{c.archived ? <IconArchiveOff size={15} /> : <IconArchive size={15} />}</button>}</td>
              </tr>); })}
            {list.length === 0 && <tr><td colSpan={7}><Empty icon={<IconUsers size={22} />} title={tab === 'archived' ? 'No archived customers' : 'No customers yet'} sub={tab === 'archived' ? '' : 'Add a new customer to start a quote.'} action={tab !== 'archived' && <button className="btn btn-primary" onClick={() => setAdd(true)}>Add a new customer</button>} /></td></tr>}
          </tbody>
        </table>
      </div>
      {!canArchive && <span className="tiny muted">Only managers and admins can archive customers.</span>}
      {add && <CustomerModal onClose={() => setAdd(false)} onSaved={c => { toast(`${custName(c)} added`); nav(`/customers/${c.id}`); }} />}
      {arch && <Confirm title="Archive this customer?" body="They move to Archived with their quotes. You can bring them back at any time." cta="Archive" onClose={() => setArch(null)} onYes={() => { st.set('customers', cs => cs.map(x => (x.id === arch ? { ...x, archived: true } : x))); toast('Customer archived'); }} />}
    </>
  );
}

export function CustomerPage() {
  const { id = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const c = st.customers.find(x => x.id === id);
  const [tab, setTab] = useState('quotes');
  const [edit, setEdit] = useState(false);
  const [newQ, setNewQ] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  if (!c) return <Empty icon={<IconUsers size={22} />} title="Customer not found" action={<Link className="btn btn-primary" to="/customers">Back</Link>} />;
  const qs = st.quotes.filter(q => q.customer === c.id && (showArchived || !q.archived));
  const orders = st.orders.filter(o => o.customer === c.id);
  return (
    <>
      <PageHead title={custName(c)} crumbs={[{ label: 'Customers', to: '/customers' }, { label: custName(c) }]} actions={<><button className="btn btn-outline" onClick={() => setEdit(true)}><IconPencil size={16} />Change details</button><button className="btn btn-primary" disabled={c.archived} onClick={() => setNewQ(true)}><IconPlus size={16} />New quote</button></>} />
      {c.archived && <div className="alert warn small"><IconArchive size={16} />This customer is archived.{st.isManager && <button className="btn btn-dark btn-xs ml-auto" onClick={() => { st.set('customers', cs => cs.map(x => (x.id === c.id ? { ...x, archived: false } : x))); toast('Customer brought back'); }}>Bring back</button>}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.2fr', gap: 20 }}>
        <div className="card">
          <div className="hstack" style={{ gap: 12 }}><Avatar i={custInitials(c)} size={46} /><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 16 }}>{custName(c)}</b><span className="tiny muted">Customer since {c.created}</span></div></div>
          {[[IconPhone, c.phone || '—'], [IconPhone, c.phone2 || 'No other phone'], [IconMail, c.email || 'No email'], [IconMapPin, `${c.address}, ${c.postcode}`]].map(([I, v]: any, i) => <span key={i} className="hstack small t2" style={{ gap: 8 }}><I size={15} />{v}</span>)}
          <div className="spec">{[['Salesperson', st.users.find(u => u.id === c.owner)?.name || '—'], ['Our reference', c.ref || '—'], ['Payment terms', c.terms], ['Stages', c.stages.map(s => `${s.pct}%`).join(' · ')]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
        </div>
        <div className="vstack" style={{ gap: 16 }}>
          <Tabs value={tab} onChange={setTab} items={[{ id: 'quotes', label: 'Quotes', n: qs.length }, { id: 'orders', label: 'Orders', n: orders.length }]} />
          {tab === 'quotes' && (
            <div className="card flush">
              <div className="toolbar"><span className="hstack small" style={{ gap: 8 }}><input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} />Show archived versions</span></div>
              <div className="list">
                {qs.map(q => (
                  <button key={q.id} className="hstack row-btn" onClick={() => nav(`/quotes/${q.id}`)}>
                    <QuoteThumb q={q} />
                    <div className="vstack" style={{ gap: 2, flex: 1, textAlign: 'left' }}><b>{qRef(q)} · {q.name}</b><span className="tiny muted">{STATUS_WORDS[q.status]} · {q.lines.length} items · {q.makeovers.length} picture{q.makeovers.length === 1 ? '' : 's'} · changed {q.edited}</span></div>
                    <b>{gbp(totals(q, st.settings).final)}</b><StatusTag q={q} />{q.status === 'Signed' && <Tag tone="ok">Ready to order</Tag>}<IconChevronRight size={16} color="#6b7a78" />
                  </button>
                ))}
                {qs.length === 0 && <Empty icon={<IconFileText size={22} />} title="No quotes for this customer yet" action={!c.archived && <button className="btn btn-primary" onClick={() => setNewQ(true)}>Start a quote</button>} />}
              </div>
            </div>
          )}
          {tab === 'orders' && (
            <div className="card flush"><div className="list">
              {orders.map(o => <button key={o.id} className="hstack row-btn" onClick={() => nav(`/orders/${o.id}`)}><Tile icon={<IconTruckDelivery size={18} />} size={40} /><div className="vstack" style={{ gap: 2, flex: 1, textAlign: 'left' }}><b>Orders for {o.ref}</b><span className="tiny muted">{o.parts.map(p => `${p.supplier} · ${p.status}`).join(' · ')}</span></div><IconChevronRight size={16} color="#6b7a78" /></button>)}
              {orders.length === 0 && <Empty icon={<IconTruckDelivery size={22} />} title="No orders yet" sub="Orders start when a quote is signed." />}
            </div></div>
          )}
        </div>
      </div>
      {edit && <CustomerModal value={c} onClose={() => setEdit(false)} onSaved={() => toast('Details saved')} />}
      {newQ && <NewQuoteModal customerId={c.id} onClose={() => setNewQ(false)} />}
    </>
  );
}
export { IconCurrencyPound, IconTrophy, IconClock, IconChartBar };

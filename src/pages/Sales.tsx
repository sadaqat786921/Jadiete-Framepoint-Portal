// Website leads, supplier orders, reports and the website designer.
import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  IconSearch, IconLayoutList, IconLayoutGrid, IconChevronDown, IconChevronUp, IconFileText, IconArchive, IconArchiveOff, IconPhone, IconMail, IconInbox, IconTruckDelivery,
  IconSend, IconCheck, IconFileDownload, IconEye, IconChevronRight, IconWorld, IconCopy, IconPlayerPlay, IconPlus, IconTrash, IconMapPin, IconUsers, IconCurrencyPound, IconChartBar, IconInfoCircle, IconPrinter,
} from '@tabler/icons-react';
import { useStore, gbp, fmtDate } from '../data/store';
import {
  Lead, LeadItem, Item, Order, PartOrder, PartStatus, PRODUCTS, productById, newItem, DOOR_STYLES, stylesFor, pane, isDoorKind, custName, qRef, totals, linePrice, itemCost, uid, REPORT, MONTHS,
  COLOURS, RANGES, Range, nameOf, Customer,
} from '../data/qb';
import { PageHead, Tag, Avatar, Tile, Empty, Tabs, Modal, Field, Switch, Check, Seg, useToast } from '../components/ui';
import { Confirm, NumberInput } from '../components/bits';
import { WindowDrawing } from '../components/Drawing';
import { BarChart, Donut, AreaLine, HBars } from '../components/charts';
import { specRows } from './Preview';

export function leadToItem(li: LeadItem, location: string): Item {
  const p = productById(li.productId);
  const it = newItem(p.id, location || 'From the website', 'Supply & fit · take out the old one');
  if (isDoorKind(p.kind)) {
    const style = stylesFor(p).find(s => s.make(p).cols.length === li.panes) || stylesFor(p)[0];
    const sh = style.make(p);
    Object.assign(it, { ...sh, w: li.w, h: li.h, cols: sh.cols.map(c => ({ ...c, w: Math.round(li.w / sh.cols.length), panes: c.panes.map(pp => ({ ...pp, h: li.h })) })) });
  } else {
    const w = Math.round(li.w / li.panes);
    it.w = li.w; it.h = li.h; it.cols = Array.from({ length: li.panes }, (_, i) => ({ w: i === li.panes - 1 ? li.w - w * (li.panes - 1) : w, panes: [pane(li.h, i === 0 ? 'left' : i === li.panes - 1 && li.panes > 2 ? 'right' : 'fixed')] }));
  }
  it.drawn = true;
  it.finish = { frame: { out: li.colour, in: 'Smooth white' }, sash: { out: li.colour, in: 'Smooth white' }, cill: li.colour };
  return it;
}

export function Leads() {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'open' | 'archived'>('open');
  const [grid, setGrid] = useState(false);
  const [find, setFind] = useState('');
  const [open, setOpen] = useState<string | null>(params.get('open'));
  const list = st.leads.filter(l => (tab === 'open' ? !l.archived : l.archived) && (l.name + l.town + l.postcode + l.email).toLowerCase().includes(find.toLowerCase()));
  const toQuote = (l: Lead) => {
    let cust: Customer | undefined = st.customers.find(c => c.email && c.email === l.email);
    if (!cust) { const [first, ...rest] = l.name.split(' '); cust = st.addCustomer({ title: '', first, last: rest.join(' '), address: l.town, postcode: l.postcode, phone: l.phone, phone2: '', email: l.email, ref: l.id, terms: st.settings.terms, stages: st.settings.stages.map(s => ({ ...s })) }); }
    const q = st.newQuote(cust.id, `Website design ${l.id}`, cust);
    l.items.forEach(li => st.addLine(q.id, leadToItem(li, li.note), undefined));
    st.set('leads', ls => ls.map(x => (x.id === l.id ? { ...x, customer: cust!.id } : x)));
    toast(`Quote ${q.ref}-v1 started from the website design`);
    nav(`/quotes/${q.id}`);
  };
  const Card = ({ l }: { l: Lead }) => {
    const isOpen = open === l.id || grid;
    return (
      <div className="card" style={{ padding: 0, gap: 0 }}>
        <button className="hstack row-btn" style={{ borderBottom: isOpen ? '1px solid var(--border)' : 0 }} onClick={() => setOpen(open === l.id ? null : l.id)}>
          <div className="thumbbox" style={{ width: 52, height: 44 }}><WindowDrawing item={leadToItem(l.items[0], '')} /></div>
          <div className="vstack" style={{ gap: 2, flex: 1, textAlign: 'left' }}><b>{l.name} <span className="muted" style={{ fontWeight: 400 }}>· {l.town}</span></b><span className="tiny muted">Sent {l.created}</span></div>
          {l.customer ? <Tag tone="ok">Quote started</Tag> : <Tag tone="warn">{l.items.length} item{l.items.length === 1 ? '' : 's'}</Tag>}
          {!grid && (isOpen ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />)}
        </button>
        {isOpen && (
          <div className="vstack" style={{ padding: 16, gap: 12 }}>
            <div className="grid-4" style={{ gap: 12 }}>{[['Contact', `${l.email} · ${l.phone}`], ['Postcode', l.postcode], ['Came from', l.source], ['Last activity', l.last]].map(([k, v]) => <div key={k} className="vstack" style={{ gap: 2 }}><span className="tiny muted">{k}</span><span className="small b">{v}</span></div>)}</div>
            {l.message && <div className="small t2" style={{ background: 'var(--tint)', borderRadius: 10, padding: '10px 12px' }}>“{l.message}”</div>}
            <div className="hstack" style={{ gap: 10, flexWrap: 'wrap' }}>{l.items.map((li, i) => (
              <div key={i} className="hstack" style={{ gap: 10, padding: 10, border: '1px solid var(--border)', borderRadius: 10 }}><span style={{ width: 70, height: 56 }}><WindowDrawing item={leadToItem(li, '')} /></span><div className="vstack" style={{ gap: 1 }}><b className="small">{i + 1}. {nameOf(st.settings, productById(li.productId))}</b><span className="tiny muted">{li.w} × {li.h}mm · {li.colour}{li.note ? ` · ${li.note}` : ''}</span></div></div>
            ))}</div>
            <div className="hstack" style={{ gap: 8 }}>
              {l.customer ? <button className="btn btn-dark btn-sm" onClick={() => nav(`/customers/${l.customer}`)}>Open the customer</button> : <button className="btn btn-primary btn-sm" onClick={() => toQuote(l)}><IconFileText size={15} />Turn it into a quote</button>}
              <a className="btn btn-grey btn-sm" href={`tel:${l.phone.replace(/\s/g, '')}`}><IconPhone size={15} />Call</a>
              <a className="btn btn-grey btn-sm" href={`mailto:${l.email}`}><IconMail size={15} />Email</a>
              <button className="btn btn-grey btn-sm ml-auto" onClick={() => { st.set('leads', ls => ls.map(x => (x.id === l.id ? { ...x, archived: !x.archived } : x))); toast(l.archived ? 'Lead brought back' : 'Lead archived'); }}>{l.archived ? <><IconArchiveOff size={15} />Bring back</> : <><IconArchive size={15} />Archive</>}</button>
            </div>
          </div>
        )}
      </div>
    );
  };
  return (
    <>
      <PageHead title="Website leads" crumbs={[{ label: 'Home', to: '/' }, { label: 'Website leads' }]} actions={<Link to="/website" className="btn btn-outline"><IconWorld size={16} />Website designer</Link>} />
      <span className="t2" style={{ marginTop: -10 }}>Homeowners who designed windows and doors on our website. Their designs come straight in, ready to turn into a quote.</span>
      <div className="toolbar card" style={{ flexDirection: 'row', padding: 12 }}>
        <div className="input-icon" style={{ width: 280 }}><IconSearch size={16} /><input className="input" style={{ height: 36 }} placeholder="Search leads" value={find} onChange={e => setFind(e.target.value)} /></div>
        <button className={`chip ${tab === 'open' ? 'on' : ''}`} onClick={() => setTab('open')}>Open<span className="n">{st.leads.filter(l => !l.archived).length}</span></button>
        <button className={`chip ${tab === 'archived' ? 'on' : ''}`} onClick={() => setTab('archived')}>Archived<span className="n">{st.leads.filter(l => l.archived).length}</span></button>
        <span className="ml-auto"><Seg value={grid ? 'g' : 'l'} onChange={v => setGrid(v === 'g')} items={[{ id: 'l', label: 'List', icon: <IconLayoutList size={15} /> }, { id: 'g', label: 'Grid', icon: <IconLayoutGrid size={15} /> }]} /></span>
      </div>
      <div className={grid ? 'grid-2' : 'vstack'} style={{ gap: 12 }}>{list.map(l => <Card key={l.id} l={l} />)}</div>
      {list.length === 0 && <Empty icon={<IconInbox size={22} />} title={tab === 'open' ? 'No new leads' : 'Nothing archived'} sub="Leads arrive when someone uses the designer on our website." />}
    </>
  );
}

const PART_STEPS: PartStatus[] = ['New', 'Ready to send', 'Sent', 'Accepted'];
const ptone: Record<PartStatus, string> = { New: 'grey', 'Ready to send': 'warn', Sent: 'info', Accepted: 'ok' };
export function Orders() {
  const st = useStore();
  const nav = useNavigate();
  const [f, setF] = useState('All');
  const [find, setFind] = useState('');
  const rows = st.orders.flatMap(o => o.parts.map(p => ({ o, p })));
  const list = rows.filter(r => (f === 'All' || r.p.status === f) && (r.p.ref + r.p.supplier + custName(st.customers.find(c => c.id === r.o.customer))).toLowerCase().includes(find.toLowerCase()));
  return (
    <>
      <PageHead title="Supplier orders" crumbs={[{ label: 'Home', to: '/' }, { label: 'Supplier orders' }]} />
      <div className="card flush">
        <div className="toolbar">
          <div className="input-icon" style={{ width: 280 }}><IconSearch size={16} /><input className="input" style={{ height: 36 }} placeholder="Search order, supplier or customer" value={find} onChange={e => setFind(e.target.value)} /></div>
          {['All', ...PART_STEPS].map(s => <button key={s} className={`chip ${f === s ? 'on' : ''}`} onClick={() => setF(s)}>{s}<span className="n">{rows.filter(r => s === 'All' || r.p.status === s).length}</span></button>)}
        </div>
        <table className="tbl">
          <thead><tr><th>Order</th><th>Customer</th><th>Supplier</th><th>Items</th><th>Needed by</th><th>Cost inc VAT</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {list.map(({ o, p }) => { const q = st.quotes.find(x => x.id === o.quote); const cost = p.lines.reduce((a, id) => { const l = q?.lines.find(x => x.id === id) as Item; return a + (l ? itemCost(l, st.settings) * l.qty : 0); }, 0); return (
              <tr key={p.id} className="click" onClick={() => nav(`/orders/${o.id}`)}>
                <td><b>{p.ref}</b><div className="tiny muted">Started {o.created}</div></td>
                <td>{custName(st.customers.find(c => c.id === o.customer))}</td><td><b>{p.supplier}</b></td><td className="t2">{p.lines.length}</td>
                <td className="t2">{fmtDate(p.requiredBy)}</td><td className="b">{gbp(cost * 1.2)}</td><td><Tag tone={ptone[p.status]}>{p.status}</Tag></td><td><IconChevronRight size={16} color="#6b7a78" /></td>
              </tr>); })}
            {list.length === 0 && <tr><td colSpan={8}><Empty icon={<IconTruckDelivery size={22} />} title="No orders here" sub="Orders start from a signed quote." /></td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function OrderPage() {
  const { id = '' } = useParams();
  const st = useStore();
  const toast = useToast();
  const o = st.orders.find(x => x.id === id);
  const [send, setSend] = useState<PartOrder | null>(null);
  const [accept, setAccept] = useState<PartOrder | null>(null);
  const [pdf, setPdf] = useState<PartOrder | null>(null);
  if (!o) return <Empty icon={<IconTruckDelivery size={22} />} title="Order not found" action={<Link className="btn btn-primary" to="/orders">Back</Link>} />;
  const q = st.quotes.find(x => x.id === o.quote)!;
  const c = st.customers.find(x => x.id === o.customer);
  const upd = (pid: string, patch: Partial<PartOrder>) => st.set('orders', os => os.map(x => (x.id === o.id ? { ...x, parts: x.parts.map(p => (p.id === pid ? { ...p, ...patch } : p)) } : x)));
  const items = (p: PartOrder) => p.lines.map(lid => q.lines.find(l => l.id === lid) as Item).filter(Boolean);
  const costOf = (p: PartOrder) => items(p).reduce((a, l) => a + itemCost(l, st.settings) * l.qty, 0);
  const all = o.parts.reduce((a, p) => a + costOf(p), 0);
  const t = totals(q, st.settings);
  const readyAll = o.parts.filter(p => p.status === 'Ready to send');
  const notOrdered = q.lines.filter(l => l.type !== 'design');
  return (
    <>
      <PageHead title={`Orders for ${custName(c)}`} crumbs={[{ label: 'Supplier orders', to: '/orders' }, { label: o.ref }]} actions={<><Link className="btn btn-outline" to={`/quotes/${q.id}`}><IconFileText size={16} />Open quote {qRef(q)}</Link><button className="btn btn-primary" disabled={!readyAll.length} onClick={() => { readyAll.forEach(p => upd(p.id, { status: 'Sent', sentOn: '16 Oct' })); toast(`${readyAll.length} order${readyAll.length === 1 ? '' : 's'} sent`); }}><IconSend size={16} />Send all ready orders{readyAll.length ? ` · ${readyAll.length}` : ''}</button></>} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2.2fr', gap: 20, alignItems: 'flex-start' }}>
        <div className="card">
          <b style={{ fontSize: 15 }}>The job</b>
          <div className="spec">{[['Quote', qRef(q)], ['Customer', custName(c)], ['Site', `${q.site.address}, ${q.site.postcode}`], ['Signed', q.signing?.signedOn ? `${q.signing.signedOn} by ${q.signing.signedBy}` : '—'], ['Items', String(q.lines.length)]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
          <b style={{ fontSize: 15, marginTop: 6 }}>What it costs us</b>
          <div className="vstack" style={{ gap: 6, padding: 12, background: 'var(--bg)', borderRadius: 10 }}>
            <div className="between small"><span>Supplier orders (ex VAT)</span><b>{gbp(all)}</b></div><div className="between small"><span>VAT 20%</span><b>{gbp(all * 0.2)}</b></div><div className="between"><b>Total to suppliers</b><b>{gbp(all * 1.2)}</b></div>
            <div className="between small" style={{ marginTop: 6 }}><span>We sold it for (ex VAT)</span><b>{gbp(t.nett)}</b></div>
          </div>
          {notOrdered.length > 0 && <div className="alert info small"><IconInfoCircle size={16} />{notOrdered.length} item{notOrdered.length === 1 ? '' : 's'} (custom items and extras) are not in these orders: {notOrdered.map(l => l.location).join(', ')}.</div>}
        </div>
        <div className="vstack" style={{ gap: 16 }}>
          {o.parts.map(p => { const editable = p.status === 'New' || p.status === 'Ready to send'; const sup = st.settings.suppliers.find(s => s.name === p.supplier); return (
            <div key={p.id} className="card">
              <div className="between"><div className="hstack" style={{ gap: 12 }}><Tile icon={<IconTruckDelivery size={20} />} size={42} /><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>{p.supplier}</b><span className="tiny muted">{p.ref}{p.supplierRef ? ` · their ref ${p.supplierRef}` : ''}</span></div></div><Tag tone={ptone[p.status]}>{p.status}</Tag></div>
              <div className="hstack" style={{ gap: 6 }}>{PART_STEPS.map((s, i) => <div key={s} className="vstack" style={{ flex: 1, gap: 5 }}><div style={{ height: 5, borderRadius: 3, background: i <= PART_STEPS.indexOf(p.status) ? 'var(--primary)' : 'var(--border)' }} /><span className="tiny" style={{ color: i <= PART_STEPS.indexOf(p.status) ? 'var(--primary-dark)' : 'var(--muted)' }}>{s}</span></div>)}</div>
              <div className="hstack" style={{ gap: 10, flexWrap: 'wrap' }}>{items(p).map(l => <div key={l.id} className="hstack" style={{ gap: 8, padding: 8, border: '1px solid var(--border)', borderRadius: 10 }}><span style={{ width: 56, height: 46 }}><WindowDrawing item={l} /></span><div className="vstack" style={{ gap: 1 }}><b className="small">{l.location} ×{l.qty}</b><span className="tiny muted">{l.w} × {l.h}mm · {l.finish.frame.out}</span></div></div>)}</div>
              <fieldset disabled={!editable} style={{ border: 0, padding: 0, margin: 0 }}>
                <div className="grid-2">
                  <Field label="Deliver to"><textarea className="input" rows={2} value={p.delivery} onChange={e => upd(p.id, { delivery: e.target.value })} /></Field>
                  <Field label="Delivery instructions"><textarea className="input" rows={2} value={p.instructions} onChange={e => upd(p.id, { instructions: e.target.value })} /></Field>
                  <Field label="Needed by" hint={sup ? `${p.supplier} usually take ${sup.leadWeeks} weeks` : undefined}><input type="date" className="input" value={p.requiredBy} onChange={e => upd(p.id, { requiredBy: e.target.value })} /></Field>
                  <Field label="Notes for the supplier"><textarea className="input" rows={2} value={p.notes} onChange={e => upd(p.id, { notes: e.target.value })} /></Field>
                </div>
              </fieldset>
              <div className="hstack" style={{ gap: 8, flexWrap: 'wrap' }}>
                <span className="small t2">Cost {gbp(costOf(p))} + VAT = <b>{gbp(costOf(p) * 1.2)}</b></span>
                <button className="btn btn-grey btn-sm ml-auto" onClick={() => setPdf(p)}><IconEye size={15} />Order PDF</button>
                {p.status === 'New' && <button className="btn btn-dark btn-sm" disabled={!p.delivery.trim() || !p.requiredBy} onClick={() => { upd(p.id, { status: 'Ready to send' }); toast(`${p.supplier} order checked and ready to send`); }}><IconCheck size={15} />Checked · ready to send</button>}
                {p.status === 'Ready to send' && <><button className="btn btn-grey btn-sm" onClick={() => upd(p.id, { status: 'New' })}>Back to checking</button><button className="btn btn-primary btn-sm" onClick={() => setSend(p)}><IconSend size={15} />Send to {p.supplier}</button></>}
                {p.status === 'Sent' && <button className="btn btn-primary btn-sm" onClick={() => setAccept(p)}><IconCheck size={15} />{p.supplier} accepted it</button>}
              </div>
            </div>); })}
        </div>
      </div>
      {send && <Confirm title={`Send the order to ${send.supplier}?`} body={<>Order {send.ref} goes to {st.settings.suppliers.find(s => s.name === send.supplier)?.email || 'the supplier'} with the drawings and sizes. It can't be changed after it is sent.</>} cta="Send order" onClose={() => setSend(null)} onYes={() => { upd(send.id, { status: 'Sent', sentOn: '16 Oct' }); toast(`Order sent to ${send.supplier}`); }} />}
      {accept && <AcceptModal p={accept} onClose={() => setAccept(null)} onSave={ref => { upd(accept.id, { status: 'Accepted', supplierRef: ref, acceptedOn: '16 Oct' }); st.notify({ icon: 'order', title: `${accept.supplier} accepted order ${ref}`, sub: custName(c), to: `/orders/${o.id}` }); toast(`${accept.supplier} accepted the order`); setAccept(null); }} />}
      {pdf && <Modal title={`Order ${pdf.ref}`} sub={`To ${pdf.supplier}`} onClose={() => setPdf(null)} width={860} footer={<><button className="btn btn-grey" onClick={() => toast(`Downloading ${pdf.ref}.pdf`)}><IconFileDownload size={16} />Download</button><button className="btn btn-grey" onClick={() => window.print()}><IconPrinter size={16} />Print</button><button className="btn btn-primary" onClick={() => setPdf(null)}>Close</button></>}>
        <div className="vstack" style={{ gap: 14 }}>
          <div className="grid-3">{[['Supplier', pdf.supplier], ['Order', pdf.ref], ['Needed by', fmtDate(pdf.requiredBy)], ['Deliver to', pdf.delivery], ['Instructions', pdf.instructions || '—'], ['Notes', pdf.notes || '—']].map(([k, v]) => <div key={k} className="vstack" style={{ gap: 2 }}><span className="tiny muted">{k}</span><b className="small">{v}</b></div>)}</div>
          {items(pdf).map((l, i) => (
            <div key={l.id} style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 14, padding: 12, border: '1px solid var(--border)', borderRadius: 10 }}>
              <div style={{ height: 180 }}><WindowDrawing item={l} dims /></div>
              <div className="vstack" style={{ gap: 6 }}><b>{i + 1}. {l.location} · {productById(l.productId).name} · ×{l.qty}</b><span className="small">{l.w} × {l.h}mm</span><div className="spec">{specRows(l, st).map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div><span className="small">Cost {gbp(itemCost(l, st.settings) * l.qty)} ex VAT</span></div>
            </div>
          ))}
        </div>
      </Modal>}
    </>
  );
}
function AcceptModal({ p, onClose, onSave }: { p: PartOrder; onClose: () => void; onSave: (ref: string) => void }) {
  const [ref, setRef] = useState('');
  return <Modal title={`${p.supplier} accepted the order`} sub="Add their order number so everyone can find it." onClose={onClose} width={440} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!ref.trim()} onClick={() => onSave(ref.trim())}>Save</button></>}><Field label="Their order number"><input className="input" autoFocus value={ref} onChange={e => setRef(e.target.value)} placeholder="e.g. SO-48302" /></Field></Modal>;
}

/* ---------------- reports ---------------- */
const PERIODS = [['today', 'Today', 1 / 30], ['7', '7 days', 0.25], ['30', '30 days', 1], ['90', '90 days', 3], ['12m', '12 months', 12]] as const;
export function Reports() {
  const st = useStore();
  const [period, setPeriod] = useState<string>('12m');
  const [tab, setTab] = useState('customers');
  const [who, setWho] = useState('all');
  const [from, setFrom] = useState('2026-01-01'), [to, setTo] = useState('2026-10-16');
  const months = period === 'custom' ? Math.max(1, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 2.6e9)) : (PERIODS.find(p => p[0] === period)![2] as number);
  const span = Math.min(12, Math.max(1, Math.ceil(months)));
  const share = who === 'all' ? 1 : (REPORT.people.find(p => p[0] === who)?.[1] || 0) / REPORT.people.reduce((a, p) => a + p[1], 0);
  const sum = (a: number[]) => Math.round(a.slice(12 - span).reduce((x, y) => x + y, 0) * (months < 1 ? months : 1) * share);
  const prev = (a: number[]) => { const f = months < 1 ? months : 1; if (span * 2 > 12) return Math.max(1, Math.round(a.slice(12 - span).reduce((x, y) => x + y, 0) * f * share * 0.88)); const sl = months < 1 ? a.slice(10, 11) : a.slice(12 - span * 2, 12 - span); return Math.max(1, Math.round(sl.reduce((x, y) => x + y, 0) * f * share)); };
  const quotes = sum(REPORT.quotes), orders = sum(REPORT.orders);
  const avgQ = REPORT.avgQuote.slice(12 - span).reduce((a, b) => a + b, 0) / span, avgO = REPORT.avgOrder.slice(12 - span).reduce((a, b) => a + b, 0) / span;
  const conv = Math.round((orders / Math.max(1, quotes)) * 100);
  const delta = (cur: number, p: number) => { const d = Math.round(((cur - p) / p) * 100); return <Tag tone={d >= 0 ? 'ok' : 'err'}>{d >= 0 ? 'Up' : 'Down'} {Math.abs(d)}% on the period before</Tag>; };
  const chart = MONTHS.map((m, i) => ({ m, quoted: Math.round(REPORT.quotes[i] * share), won: Math.round(REPORT.orders[i] * share) })).slice(12 - Math.max(span, 3));
  return (
    <>
      <PageHead title="Reports" crumbs={[{ label: 'Home', to: '/' }, { label: 'Reports' }]} actions={<button className="btn btn-outline" onClick={() => window.print()}><IconPrinter size={16} />Print</button>} />
      <div className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: 14 }}>
        <span className="small b t2">Period</span>
        {PERIODS.map(([id, l]) => <button key={id} className={`chip ${period === id ? 'on' : ''}`} onClick={() => setPeriod(id)}>{l}</button>)}
        <button className={`chip ${period === 'custom' ? 'on' : ''}`} onClick={() => setPeriod('custom')}>Choose dates</button>
        {period === 'custom' && <span className="hstack" style={{ gap: 6 }}><input type="date" className="input" style={{ height: 32 }} value={from} onChange={e => setFrom(e.target.value)} />to<input type="date" className="input" style={{ height: 32 }} value={to} onChange={e => setTo(e.target.value)} /></span>}
        {st.isManager && <select className="input ml-auto" style={{ width: 190, height: 34 }} value={who} onChange={e => setWho(e.target.value)}><option value="all">The whole company</option>{REPORT.people.map(([id]) => <option key={id} value={id}>{st.users.find(u => u.id === id)?.name}</option>)}</select>}
      </div>
      <Tabs value={tab} onChange={setTab} items={[{ id: 'customers', label: 'Customers' }, { id: 'quotes', label: 'Quotes and orders' }, { id: 'products', label: 'Products and materials' }, { id: 'prices', label: 'Prices' }, ...(st.isManager ? [{ id: 'team', label: 'Team' }] : [])]} />
      {tab === 'customers' && (
        <>
          <div className="grid-3">
            <div className="card"><span className="small t2">Customers quoted</span><b style={{ fontSize: 28 }}>{quotes}</b>{delta(quotes, prev(REPORT.quotes))}<AreaLine values={REPORT.quotes.slice(12 - Math.max(span, 3))} /></div>
            <div className="card"><span className="small t2">Customers who ordered</span><b style={{ fontSize: 28 }}>{orders}</b>{delta(orders, prev(REPORT.orders))}<AreaLine values={REPORT.orders.slice(12 - Math.max(span, 3))} color="#0b6e5c" /></div>
            <div className="card"><span className="small t2">Turned into orders</span><b style={{ fontSize: 28 }}>{conv}%</b><span className="tiny muted">Orders ÷ quotes in the period</span></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20 }}>
            <div className="card"><b>Where our customers are</b><span className="small muted">Bigger circles = more quotes. Green = ordered.</span><MapDots /></div>
            <div className="card flush"><div className="toolbar"><b>Top areas</b></div><table className="tbl"><thead><tr><th>Area</th><th>Value</th><th>Quotes</th><th>Orders</th><th>Turned into orders</th></tr></thead><tbody>{REPORT.districts.map(([d, qn, v, on]) => <tr key={d}><td><b>{d}</b></td><td>{gbp(v * share * Math.min(1, span / 12))}</td><td>{Math.round(qn * share * Math.min(1, span / 12)) || 1}</td><td>{Math.round(on * share * Math.min(1, span / 12))}</td><td>{Math.round((on / qn) * 100)}%</td></tr>)}</tbody></table></div>
          </div>
        </>
      )}
      {tab === 'quotes' && (
        <>
          <div className="grid-4">{[['Quotes', String(quotes), delta(quotes, prev(REPORT.quotes))], ['Orders', String(orders), delta(orders, prev(REPORT.orders))], ['Average quote', gbp(avgQ), null], ['Average order', gbp(avgO), null]].map(([l, v, d]: any) => <div key={l} className="card"><span className="small t2">{l}</span><b style={{ fontSize: 24 }}>{v}</b>{d}</div>)}</div>
          <div className="card"><div className="between"><b>Quotes and orders each month</b><span className="hstack small" style={{ gap: 12 }}><span className="hstack" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: '#00c7a1' }} />Quotes</span><span className="hstack" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: '#0b6e5c' }} />Orders</span></span></div><BarChart data={chart} max={Math.max(...chart.map(c => c.quoted)) + 4} /></div>
          <div className="card"><b>Turned into orders · {conv}%</b><HBars rows={MONTHS.slice(12 - Math.max(span, 3)).map((m, i0) => { const i = 12 - Math.max(span, 3) + i0; const v = Math.round((REPORT.orders[i] / REPORT.quotes[i]) * 100); return { label: m, value: v, max: 60, right: `${v}%` }; })} /></div>
        </>
      )}
      {tab === 'products' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 20 }}>
          <div className="card" style={{ alignItems: 'center' }}><b style={{ alignSelf: 'flex-start' }}>Materials quoted</b><Donut parts={REPORT.materials.map(([, v, c]) => ({ v, c }))} center={`${REPORT.materials[0][1]}%`} sub="PVCu" /><div className="vstack" style={{ gap: 6, alignSelf: 'stretch' }}>{REPORT.materials.map(([n, v, c]) => <div key={n} className="between small"><span className="hstack" style={{ gap: 8 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: c }} />{n}</span><b>{v}%</b></div>)}</div></div>
          <div className="card flush"><div className="toolbar"><b>Most quoted products</b></div><table className="tbl"><thead><tr><th>Product</th><th>Times quoted</th><th>Average price</th></tr></thead><tbody>{REPORT.products.map(([n, c, p]) => <tr key={n}><td><b>{n}</b></td><td>{Math.max(1, Math.round(c * share * Math.min(1, span / 12)))}</td><td>{gbp(p)}</td></tr>)}</tbody></table></div>
        </div>
      )}
      {tab === 'prices' && (
        <div className="grid-2">
          <div className="card"><b>Average price per square metre</b><span className="small muted">Selling price inc VAT, all products</span><b style={{ fontSize: 28 }}>{gbp(REPORT.perM2[11])}</b><AreaLine values={REPORT.perM2} width={480} height={110} /><div className="between tiny muted">{MONTHS.filter((_, i) => i % 3 === 0).map(m => <span key={m}>{m}</span>)}</div></div>
          <div className="card"><b>Average quote by product</b><HBars rows={REPORT.products.slice(0, 6).map(([n, , p]) => ({ label: n, value: p, max: 8000, right: gbp(p) }))} /></div>
        </div>
      )}
      {tab === 'team' && (
        <div className="card flush"><div className="toolbar"><b>Salespeople</b></div><table className="tbl"><thead><tr><th>Name</th><th>Quotes</th><th>Orders</th><th>Turned into orders</th><th>Value ordered</th></tr></thead><tbody>{REPORT.people.map(([id, qn, on, v]) => <tr key={id}><td><div className="hstack" style={{ gap: 10 }}><Avatar i={st.users.find(u => u.id === id)?.initials || '?'} size={30} /><b>{st.users.find(u => u.id === id)?.name}</b></div></td><td>{Math.round(qn * Math.min(1, span / 12))}</td><td>{Math.round(on * Math.min(1, span / 12))}</td><td>{Math.round((on / qn) * 100)}%</td><td className="b">{gbp(v * Math.min(1, span / 12))}</td></tr>)}</tbody></table></div>
      )}
    </>
  );
}
function MapDots() {
  const pos: Record<string, [number, number]> = { HG1: [62, 40], HG2: [66, 52], LS21: [30, 62], HG5: [78, 44], LS29: [20, 48], HG3: [50, 30], LS22: [74, 72], HG4: [58, 14] };
  const max = Math.max(...REPORT.districts.map(d => d[1]));
  return (
    <svg viewBox="0 0 100 90" style={{ width: '100%', height: 300, background: 'linear-gradient(160deg,#eef6f3,#f8faf9)', borderRadius: 10 }}>
      <path d="M8 70 C 20 40, 40 20, 70 10 S 95 40, 90 80" fill="none" stroke="#d5e2dd" strokeWidth="6" strokeLinecap="round" />
      <path d="M5 30 L 95 60" stroke="#e1ebe7" strokeWidth="2" />
      {REPORT.districts.map(([d, q, , o]) => { const [x, y] = pos[d]; const r = 3 + (q / max) * 7; return <g key={d}><circle cx={x} cy={y} r={r} fill="#00c7a1" opacity={0.25} /><circle cx={x} cy={y} r={r * (o / q) * 1.6} fill="#0b6e5c" opacity={0.75} /><text x={x} y={y + r + 4} fontSize="3.6" textAnchor="middle" fill="#3a4a4a" fontWeight={600}>{d}</text></g>; })}
    </svg>
  );
}

/* ---------------- website designer ---------------- */
export function Website() {
  const st = useStore();
  const toast = useToast();
  const w = st.settings.website;
  const [tryIt, setTryIt] = useState(false);
  const [how, setHow] = useState(false);
  const setW = (p: Partial<typeof w>) => st.set('settings', s => ({ ...s, website: { ...s.website, ...p } }));
  const code = `<script src="https://designer.jadeiteglazing.co.uk/widget.js" data-company="jadeite-glazing" data-colour="${w.colour}"></script>`;
  const fromSite = st.leads.length;
  return (
    <>
      <PageHead title="Website designer" crumbs={[{ label: 'Home', to: '/' }, { label: 'Website designer' }]} actions={<><button className="btn btn-outline" onClick={() => setHow(true)}><IconPlayerPlay size={16} />See how it works</button><button className="btn btn-primary" onClick={() => setTryIt(true)}><IconWorld size={16} />Try it as a homeowner</button></>} />
      <div className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, background: 'var(--deep)', color: '#fff', border: 0 }}>
        <Tile icon={<IconWorld size={24} />} size={52} color="#00c7a1" />
        <div className="vstack" style={{ gap: 4, flex: 1 }}><b style={{ fontSize: 17 }}>Turn website visitors into good leads</b><span style={{ color: '#cfe3dd' }}>Homeowners design their windows and doors on our website, then leave their details. The designs land in Website leads, ready for a quote.</span></div>
        <span className="hstack" style={{ gap: 10 }}><Switch on={w.on} onChange={v => { setW({ on: v }); toast(v ? 'Website designer switched on' : 'Website designer switched off'); }} /><b>{w.on ? 'On' : 'Off'}</b></span>
      </div>
      <div className="grid-3">
        {[['Leads from the website', fromSite, IconInbox], ['Turned into quotes', st.leads.filter(l => l.customer).length, IconFileText], ['Open now', st.leads.filter(l => !l.archived && !l.customer).length, IconUsers]].map(([l, v, I]: any) => <Link key={l} to="/leads" className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Tile icon={<I size={20} />} size={44} /><div className="vstack" style={{ gap: 2 }}><span className="small t2">{l}</span><b style={{ fontSize: 22 }}>{v}</b></div></Link>)}
      </div>
      <div className="grid-2">
        <div className="card">
          <b style={{ fontSize: 15 }}>How it looks to homeowners</b>
          <Field label="Welcome message"><textarea className="input" rows={2} value={w.greeting} onChange={e => setW({ greeting: e.target.value })} /></Field>
          <Field label="Button colour"><div className="hstack" style={{ gap: 8 }}>{['#00c7a1', '#0b6e5c', '#0b1f1b', '#2f6fde', '#d64545'].map(cc => <button key={cc} onClick={() => setW({ colour: cc })} style={{ width: 32, height: 32, borderRadius: 8, background: cc, border: w.colour === cc ? '3px solid #0b1f1b' : '1px solid var(--border)' }} />)}</div></Field>
          <Field label="Products they can design"><div className="hstack" style={{ gap: 14, flexWrap: 'wrap' }}>{RANGES.filter(r => r !== 'Extras').map(r => <Check key={r} on={w.ranges.includes(r)} onChange={v => setW({ ranges: v ? [...w.ranges, r] : w.ranges.filter(x => x !== r) })} label={r} />)}</div></Field>
          <Field label="Email new leads to"><input className="input" value={w.notify} onChange={e => setW({ notify: e.target.value })} /></Field>
        </div>
        <div className="card">
          <b style={{ fontSize: 15 }}>Put it on our website</b>
          <span className="small muted">Give this code to whoever looks after the website. It goes before the closing body tag. It takes a few minutes.</span>
          <pre className="code">{code}</pre>
          <div className="hstack" style={{ gap: 8 }}><button className="btn btn-dark btn-sm" onClick={() => { navigator.clipboard?.writeText(code).catch(() => {}); toast('Code copied'); }}><IconCopy size={15} />Copy the code</button><button className="btn btn-grey btn-sm" onClick={() => toast('Instructions sent to ' + st.meUser.email)}><IconMail size={15} />Email me the instructions</button></div>
        </div>
      </div>
      {tryIt && <WidgetModal onClose={() => setTryIt(false)} />}
      {how && <Modal title="How the website designer works" onClose={() => setHow(false)} width={640} footer={<button className="btn btn-primary" onClick={() => { setHow(false); setTryIt(true); }}>Try it now</button>}>
        {[['They design', 'The homeowner picks a product, types rough sizes and picks a colour. They can add more items.'], ['They send it', 'They leave their name, phone, email and a message.'], ['You get a lead', 'It appears in Website leads with every design, and we email ' + w.notify + '.'], ['You quote it', 'Press “Turn it into a quote”. The designs become quote items, ready to measure and price.']].map(([a, b], i) => <div key={a} className="hstack" style={{ gap: 12, alignItems: 'flex-start' }}><span className="tile" style={{ width: 30, height: 30, borderRadius: 15, background: 'var(--primary)', color: 'var(--deep)', fontWeight: 700 }}>{i + 1}</span><div className="vstack" style={{ gap: 2 }}><b>{a}</b><span className="small muted">{b}</span></div></div>)}
      </Modal>}
    </>
  );
}
function WidgetModal({ onClose }: { onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const w = st.settings.website;
  const opts = PRODUCTS.filter(p => w.ranges.includes(p.range));
  const [step, setStep] = useState(0);
  const [items, setItems] = useState<LeadItem[]>([]);
  const [cur, setCur] = useState<LeadItem>({ productId: opts[0]?.id || 'pv-cas', w: 1200, h: 1200, colour: 'Smooth white', panes: 2, note: '' });
  const [me, setMe] = useState({ name: '', town: '', postcode: '', email: '', phone: '', message: '' });
  const p = productById(cur.productId);
  const done = () => {
    const id = `L-${119 + st.leads.length}`;
    st.set('leads', ls => [{ id, name: me.name, town: me.town, postcode: me.postcode.toUpperCase(), email: me.email, phone: me.phone, created: '16 Oct, now', last: '16 Oct, now', source: 'Website designer', message: me.message, archived: false, items }, ...ls]);
    st.notify({ icon: 'lead', title: 'New design from the website', sub: `${me.name} designed ${items.length} item${items.length === 1 ? '' : 's'} · ${me.town}`, to: '/leads' });
    toast('Sent · it is now in Website leads'); onClose();
  };
  return (
    <Modal title="Design your new windows and doors" sub="What a homeowner sees on our website" onClose={onClose} width={720}
      footer={step === 0 ? <><button className="btn btn-grey" onClick={onClose}>Close</button><button className="btn btn-outline" onClick={() => { setItems(x => [...x, cur]); toast('Added · design another'); }}>Add and design another</button><button className="btn" style={{ background: w.colour, color: '#fff' }} onClick={() => { setItems(x => [...x, cur]); setStep(1); }}>Next: your details</button></>
        : <><button className="btn btn-grey" onClick={() => setStep(0)}>Back</button><button className="btn" style={{ background: w.colour, color: '#fff' }} disabled={!me.name || !/\S+@\S+/.test(me.email) || !me.phone || !items.length} onClick={done}><IconSend size={16} />Send my design</button></>}>
      {!w.on && <div className="alert warn small"><IconInfoCircle size={16} />The designer is switched off, so homeowners can't see it right now.</div>}
      {step === 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 240px', gap: 18 }}>
          <div className="vstack" style={{ gap: 12 }}>
            <span className="small t2">{w.greeting}</span>
            <Field label="What would you like?"><select className="input" value={cur.productId} onChange={e => setCur({ ...cur, productId: e.target.value, panes: isDoorKind(productById(e.target.value).kind) ? 1 : 2 })}>{opts.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>
            <div className="hstack" style={{ gap: 10 }}><Field label="Rough width"><NumberInput value={cur.w} onChange={v => setCur({ ...cur, w: v })} suffix="mm" width={150} /></Field><Field label="Rough height"><NumberInput value={cur.h} onChange={v => setCur({ ...cur, h: v })} suffix="mm" width={150} /></Field></div>
            {!isDoorKind(p.kind) && <Field label="How many panes"><div className="hstack" style={{ gap: 6 }}>{[1, 2, 3, 4].map(n => <button key={n} className={`chip ${cur.panes === n ? 'on' : ''}`} onClick={() => setCur({ ...cur, panes: n })}>{n}</button>)}</div></Field>}
            <Field label="Colour"><div className="hstack" style={{ gap: 6, flexWrap: 'wrap' }}>{COLOURS.slice(0, 10).map(c => <button key={c.name} title={c.name} onClick={() => setCur({ ...cur, colour: c.name })} style={{ width: 30, height: 30, borderRadius: 8, background: c.hex, border: cur.colour === c.name ? '3px solid #0b1f1b' : '1px solid var(--border)' }} />)}</div><span className="tiny muted">{cur.colour}</span></Field>
            <Field label="Which room?"><input className="input" value={cur.note} onChange={e => setCur({ ...cur, note: e.target.value })} placeholder="e.g. Kitchen" /></Field>
          </div>
          <div className="vstack" style={{ gap: 10 }}><div style={{ height: 220, background: '#f8faf9', borderRadius: 10 }}><WindowDrawing item={leadToItem(cur, '')} /></div>{items.length > 0 && <span className="small b">{items.length} already added</span>}</div>
        </div>
      ) : (
        <div className="grid-2">
          <Field label="Your name"><input className="input" value={me.name} onChange={e => setMe({ ...me, name: e.target.value })} /></Field>
          <Field label="Phone"><input className="input" value={me.phone} onChange={e => setMe({ ...me, phone: e.target.value })} /></Field>
          <Field label="Email"><input className="input" value={me.email} onChange={e => setMe({ ...me, email: e.target.value })} /></Field>
          <Field label="Town"><input className="input" value={me.town} onChange={e => setMe({ ...me, town: e.target.value })} /></Field>
          <Field label="Postcode"><input className="input" value={me.postcode} onChange={e => setMe({ ...me, postcode: e.target.value })} /></Field>
          <Field label="Anything else?"><input className="input" value={me.message} onChange={e => setMe({ ...me, message: e.target.value })} /></Field>
        </div>
      )}
    </Modal>
  );
}
export { IconTrash, IconPlus, IconMapPin, IconCurrencyPound, IconChartBar, IconChevronRight };

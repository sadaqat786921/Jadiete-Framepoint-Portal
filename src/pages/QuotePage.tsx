// One quote: its items and prices, customer and site, notes, payment, documents, visualiser and history.
import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  IconPlus, IconEye, IconCopy, IconArchive, IconArchiveOff, IconPencil, IconTrash, IconCamera, IconSend, IconSignature, IconTruckDelivery, IconLock, IconFileText,
  IconDownload, IconPrinter, IconLink, IconMail, IconUpload, IconCurrencyPound, IconAlertTriangle, IconCheck, IconPhoto, IconClock, IconUser, IconMapPin, IconInfoCircle,
  IconChevronRight, IconX, IconWand, IconEyeOff, IconLockOpen, IconChevronDown, IconChevronUp, IconRefresh,
} from '@tabler/icons-react';
import { useStore, gbp, nowLabel } from '../data/store';
import { QB, Item, Line, Order, PartOrder, totals, linePrice, lineName, lineSize, custName, custInitials, qRef, editable, productById, uid, nameOf, STATUS_WORDS, Makeover } from '../data/qb';
import { PageHead, Tabs, Tag, Avatar, Field, Switch, Check, Modal, useToast, Empty, Tile } from '../components/ui';
import { StatusTag, QuoteSteps, Confirm, NumberInput, IMG } from '../components/bits';
import { WindowDrawing } from '../components/Drawing';
import { CustomerModal, PaymentFields } from '../components/Modals';
import { MakeoverView } from '../components/Makeover';
import { EmailModal, LinkModal, startOrder } from './Preview';

export default function QuotePage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const q = st.quotes.find(x => x.id === id);
  const [tab, setTab] = useState(params.get('tab') || 'items');
  const [confirm, setConfirm] = useState<null | 'archive' | 'copy' | 'order' | 'paper' | 'cancel'>(null);
  const [rename, setRename] = useState<null | 'name' | 'ref'>(null);
  const [email, setEmail] = useState(false);
  const [link, setLink] = useState(false);
  if (!q) return <div className="card"><Empty icon={<IconFileText size={22} />} title="Quote not found" action={<Link className="btn btn-primary" to="/customers">Back to my customers</Link>} /></div>;
  const c = st.customers.find(x => x.id === q.customer);
  const t = totals(q, st.settings);
  const ro = !editable(q);
  const hasItems = q.lines.length > 0;
  const statusLabel = q.archived ? 'Archived' : q.status === 'Signed' ? 'Accepted' : q.status;
  const tabs: [string, string][] = [['items', 'Items'], ['contact', 'Contact'], ['notes', 'Notes'], ['payment', 'Payment'], ...(hasItems ? [['docs', 'Documents'], ['visualiser', 'Visualiser']] as [string, string][] : [])];
  const cur = !hasItems && (tab === 'docs' || tab === 'visualiser') ? 'items' : tab;
  return (
    <>
      <div className="fp-crumb"><Link to="/customers">My customers</Link><IconChevronRight size={14} /><Link to={`/customers/${q.customer}`}>Quotes for {custName(c)}</Link><IconChevronRight size={14} /><span>{qRef(q)}</span></div>
      <div className="card" style={{ gap: 16 }}>
        <div className="between" style={{ alignItems: 'flex-start' }}>
          <div className="vstack" style={{ gap: 10 }}>
            <div className="hstack" style={{ gap: 8 }}><h1 className="fp-h1">{q.name}</h1>{!ro && <button className="btn btn-ghost btn-xs" title="Rename quote" onClick={() => setRename('name')}><IconPencil size={16} /></button>}</div>
            <div className="fp-meta">
              <div><span>Reference</span><b>{q.ref}{!ro && <button className="btn btn-ghost btn-xs" title="Edit reference" onClick={() => setRename('ref')}><IconPencil size={13} /></button>}</b></div>
              <div><span>Version</span><b>v{q.version}</b></div>
              <div><span>Status</span><b>{statusLabel}{q.status !== 'Draft' ? <IconLock size={15} color="#e0a100" /> : <IconLockOpen size={15} color="#6b7a78" />}</b></div>
              <div><span>Customer</span><b>{custName(c)}</b></div>
              <div><span>Final gross total</span><b style={{ color: 'var(--primary-dark)' }}>{gbp(t.final)}</b></div>
            </div>
          </div>
          <div className="hstack" style={{ gap: 8 }}>
            <button className="fp-iconbtn" title="Visualiser tool" disabled={!hasItems} onClick={() => setTab('visualiser')}><IconCamera size={18} /></button>
            <button className="fp-iconbtn" title="Preview Quote PDF (won't lock or send)" disabled={!hasItems} onClick={() => nav(`/quotes/${q.id}/preview`)}><IconEye size={18} /></button>
            <button className="fp-iconbtn" title="Copy quote" onClick={() => setConfirm('copy')}><IconCopy size={18} /></button>
            <button className="fp-iconbtn" title={q.archived ? 'Restore quote' : 'Archive quote'} onClick={() => (q.archived ? (st.setQuote(q.id, { archived: false }, 'Quote restored'), toast('Quote restored')) : setConfirm('archive'))}>{q.archived ? <IconArchiveOff size={18} /> : <IconArchive size={18} />}</button>
            {q.status === 'Signed' && !q.archived && <button className="btn btn-dark" onClick={() => setConfirm('order')}><IconTruckDelivery size={16} />Start Order</button>}
            {q.status === 'Ordered' && <button className="btn btn-dark" onClick={() => nav(`/orders/${q.order}`)}><IconTruckDelivery size={16} />View Order</button>}
          </div>
        </div>
        {q.status !== 'Draft' && !q.archived && <div className="alert warn small"><IconLock size={16} />This quote is locked because it has been {q.status === 'Locked' ? 'downloaded, emailed or printed' : q.status === 'Sent' ? 'sent to the customer' : 'accepted'}. To make changes, copy it and a new draft version is made.</div>}
        {q.archived && <div className="alert info small"><IconArchive size={16} />This quote is archived.</div>}
      </div>
      <div className="fp-tabs">{tabs.map(([k, l]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
      {cur === 'items' && <ItemsTab q={q} ro={ro} />}
      {cur === 'contact' && <SiteTab q={q} ro={ro} />}
      {cur === 'notes' && <NotesTab q={q} ro={ro} />}
      {cur === 'payment' && <PaymentTab q={q} ro={ro} />}
      {cur === 'docs' && <DocsTab q={q} onEmail={() => setEmail(true)} onLink={() => setLink(true)} onPaper={() => setConfirm('paper')} onCancel={() => setConfirm('cancel')} />}
      {cur === 'visualiser' && <VisualiserTab q={q} />}
      {confirm === 'archive' && <Confirm title="Archive quote?" body="The quote is archived. You can restore it at any time." cta="Archive quote" onClose={() => setConfirm(null)} onYes={() => { st.setQuote(q.id, { archived: true }, 'Quote archived'); toast('Quote archived'); }} />}
      {confirm === 'copy' && <Confirm title="Copy quote?" body={<>A new draft version (v{Math.max(...st.quotes.filter(x => x.ref === q.ref).map(x => x.version)) + 1}) of {qRef(q)} is made with all its items, so you can change it. This version stays as it is.</>} cta="Copy quote" onClose={() => setConfirm(null)} onYes={() => { const n = st.copyQuote(q.id); toast(`Quote copied as ${qRef(n)}`); nav(`/quotes/${n.id}`); }} />}
      {confirm === 'order' && <Confirm title="Start Order?" body={<>A part order is made for each manufacturer, ready to check and send. Custom items are not included in orders to manufacturers.</>} cta="Start Order" onClose={() => setConfirm(null)} onYes={() => { const o = startOrder(st, q); toast(`${o.parts.length} part order${o.parts.length === 1 ? '' : 's'} created`); nav(`/orders/${o.id}`); }} />}
      {confirm === 'paper' && <PaperModal q={q} onClose={() => setConfirm(null)} />}
      {confirm === 'cancel' && <Confirm title="Cancel e-Sign Off?" danger body="The signing link sent to the customer stops working. The quote stays locked." cta="Cancel e-Sign Off" onClose={() => setConfirm(null)} onYes={() => { st.setQuote(q.id, x => ({ signing: x.signing ? { ...x.signing, cancelled: true } : x.signing, status: 'Locked' }), 'e-Sign Off cancelled'); toast('e-Sign Off cancelled'); }} />}
      {rename && <RenameQuote q={q} what={rename} onClose={() => setRename(null)} />}
      {email && <EmailModal q={q} onClose={() => setEmail(false)} />}
      {link && <LinkModal q={q} onClose={() => setLink(false)} />}
    </>
  );
}

function RenameQuote({ q, what, onClose }: { q: QB; what: 'name' | 'ref'; onClose: () => void }) {
  const st = useStore();
  const [name, setName] = useState(q.name), [ref, setRef] = useState(q.ref);
  return (
    <Modal title={what === 'name' ? 'Rename quote' : 'Edit reference'} onClose={onClose} width={460} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!name.trim() || !ref.trim()} onClick={() => { if (what === 'ref') st.set('quotes', qs => qs.map(x => (x.ref === q.ref ? { ...x, ref: ref.trim() } : x))); else st.setQuote(q.id, { name: name.trim() }, 'Quote renamed'); onClose(); }}>Save</button></>}>
      {what === 'name' ? <Field label="Quote name"><input className="input" autoFocus value={name} onChange={e => setName(e.target.value)} /></Field>
        : <Field label="Reference" hint="Changes the reference on every version of this quote."><input className="input" autoFocus value={ref} onChange={e => setRef(e.target.value)} /></Field>}
    </Modal>
  );
}

function ItemsTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [pricing, setPricing] = useState(false);
  const [del, setDel] = useState<Line | null>(null);
  const [loc, setLoc] = useState<Line | null>(null);
  const [adj, setAdj] = useState(q.adjust !== 0);
  const [disc, setDisc] = useState(q.discount !== 0);
  const t = totals(q, st.settings);
  const maxD = st.meUser.maxDiscount;
  const open = (l: Line) => nav(l.type === 'design' ? `/quotes/${q.id}/item/${l.id}` : l.type === 'part' ? `/quotes/${q.id}/parts/${l.id}` : `/quotes/${q.id}/custom-items/${l.id}`);
  return (
    <div className="vstack" style={{ gap: 14 }}>
      <div className="between">
        <span className="hstack" style={{ gap: 18 }}>
          <b style={{ fontSize: 15 }}>{q.lines.length} item{q.lines.length === 1 ? '' : 's'} in quote</b>
          <span className="hstack small" style={{ gap: 8 }}><Switch on={pricing} onChange={setPricing} />Pricing</span>
          {pricing && <Check on={q.totalOnly} onChange={v => !ro && st.setQuote(q.id, { totalOnly: v }, v ? 'Total figure for job turned on' : 'Itemised pricing turned on')} label={<span className="small">Add total figure for job</span>} />}
        </span>
        {!ro && <span className="hstack" style={{ gap: 8 }}><button className="btn btn-outline" onClick={() => nav(`/quotes/${q.id}/custom-items/new`)}><IconPlus size={16} />New Custom Item</button><button className="btn btn-primary" onClick={() => nav(`/quotes/${q.id}/add`)}><IconPlus size={16} />New Item</button></span>}
      </div>
      {q.lines.length === 0 ? <div className="card"><Empty icon={<IconFileText size={22} />} title="No items" sub="Add one now" action={!ro && <button className="btn btn-primary" onClick={() => nav(`/quotes/${q.id}/add`)}><IconPlus size={16} />New Item</button>} /></div> : (
        <div className="vstack" style={{ gap: 10 }}>
          {pricing && <div className="hstack tiny muted" style={{ padding: '0 16px', gap: 14 }}><span style={{ flex: 1 }} /><span style={{ width: 130 }}>Cost price</span><span style={{ width: 130 }}>Sell price</span><span style={{ width: 210 }} /></div>}
          {q.lines.map(l => {
            const pr = linePrice(l, st.settings);
            const it = l.type === 'design' ? (l as Item) : null;
            return (
              <div key={l.id} className="fp-row" style={{ cursor: 'pointer' }} onClick={() => open(l)}>
                <div className="thumbbox" style={{ width: 78, height: 64 }}>{it ? <WindowDrawing item={it} /> : l.type === 'custom' && l.image ? <img src={l.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <IconCurrencyPound size={20} color="#6b7a78" />}</div>
                <div className="vstack" style={{ gap: 2, flex: 1, minWidth: 0 }}>
                  <div className="hstack" style={{ gap: 6 }}><b>{l.location || 'No location'}</b>{!ro && <button className="btn btn-ghost btn-xs" title="Rename location" onClick={e => { e.stopPropagation(); setLoc(l); }}><IconPencil size={13} /></button>}{it && !it.drawn && <Tag tone="warn">Not drawn yet</Tag>}</div>
                  <span className="tiny muted">Edited {it ? it.edited : q.edited}</span>
                  <span className="small t2">{lineName(l, st.settings)}{it && it.drawn ? ` (${it.w} x ${it.h})` : ''}</span>
                </div>
                {pricing && <div style={{ width: 130 }} onClick={e => e.stopPropagation()}>{l.type === 'custom' ? <NumberInput value={l.cost} disabled={ro} prefix="£" width={120} onChange={v => st.setLine(q.id, l.id, { cost: v } as any)} /> : <span className="t2">{gbp(pr.cost)}</span>}</div>}
                {pricing && <div style={{ width: 130 }} onClick={e => e.stopPropagation()}>{l.type !== 'design' ? <NumberInput value={l.price} disabled={ro} prefix="£" width={120} onChange={v => st.setLine(q.id, l.id, { price: v } as any)} /> : <b>{gbp(pr.sell)}</b>}</div>}
                <span className="hstack" style={{ gap: 6 }} onClick={e => e.stopPropagation()}>
                  <select className="input" style={{ width: 72, height: 38 }} disabled={ro} value={l.qty} onChange={e => st.setLine(q.id, l.id, { qty: +e.target.value })}>{Array.from({ length: 20 }, (_, i) => i + 1).concat(l.qty > 20 ? [l.qty] : []).map(n => <option key={n} value={n}>x{n}</option>)}</select>
                  <button className="fp-iconbtn" title="Copy item" disabled={ro} onClick={() => { st.addLine(q.id, { ...JSON.parse(JSON.stringify(l)), id: uid('it'), location: `${l.location} (copy)` }, 'Item copied'); toast('Item copied'); }}><IconCopy size={16} /></button>
                  <button className="fp-iconbtn" title="Delete item" disabled={ro} style={{ color: 'var(--err)' }} onClick={() => setDel(l)}><IconTrash size={16} /></button>
                </span>
              </div>
            );
          })}
        </div>
      )}
      {pricing && q.lines.length > 0 && (
        <div className="card">
          <div className="totals" style={{ border: 0, padding: 0, background: 'none' }}>
            <div><span>Nett total</span><b>{gbp(t.nett)}</b></div>
            <div><span className="hstack" style={{ gap: 8 }}>VAT (<NumberInput value={q.vatPct} disabled={ro} max={30} suffix="%" width={86} onChange={v => st.setQuote(q.id, { vatPct: v })} />)</span><b>{gbp(t.vat)}</b></div>
            <div>
              {!adj ? <button className="link" disabled={ro} onClick={() => setAdj(true)}>+ Adjustment</button> : <span className="hstack" style={{ gap: 10 }}>Adjustment <NumberInput value={q.adjust} disabled={ro} min={-100000} prefix="£" width={120} onChange={v => st.setQuote(q.id, { adjust: v })} /><Check on={q.adjustShow} onChange={v => !ro && st.setQuote(q.id, { adjustShow: v })} label={<span className="small">Show on quote</span>} /><span className="tiny muted">Adjust the selling price of the quote</span></span>}
              <b>{q.adjust >= 0 ? '' : '−'}{gbp(Math.abs(q.adjust))}</b>
            </div>
            <div className="sub"><span>Gross total</span><b>{gbp(t.gross)}</b></div>
            <div>
              {!disc ? <button className="link" disabled={ro} onClick={() => setDisc(true)}>+ Discount</button> : <span className="hstack" style={{ gap: 10 }}>Discount <NumberInput value={q.discount} disabled={ro} max={maxD} suffix="%" width={90} onChange={v => st.setQuote(q.id, { discount: v }, v ? `Discount set to ${v}%` : 'Discount removed')} /><Check on={q.discountShow} onChange={v => !ro && st.setQuote(q.id, { discountShow: v })} label={<span className="small">Show on quote</span>} /><span className="tiny muted">Add a percentage discount (max {maxD}%)</span></span>}
              <b>−{gbp(t.disc)}</b>
            </div>
            <div className="final"><span>Final gross total</span><b>{gbp(t.final)}</b></div>
          </div>
        </div>
      )}
      {del && <Confirm title="Delete item?" danger cta="Delete item" body={<>{del.location} · {lineName(del, st.settings)} will be removed from the quote.</>} onClose={() => setDel(null)} onYes={() => { st.removeLine(q.id, del.id); toast('Item deleted'); }} />}
      {loc && <LocModal l={loc} onClose={() => setLoc(null)} onSave={v => { st.setLine(q.id, loc.id, { location: v }); setLoc(null); }} />}
    </div>
  );
}
function LocModal({ l, onClose, onSave }: { l: Line; onClose: () => void; onSave: (v: string) => void }) {
  const [v, setV] = useState(l.location);
  return <Modal title="Rename location" onClose={onClose} width={420} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!v.trim()} onClick={() => onSave(v.trim())}>Save</button></>}><Field label="Location"><input className="input" autoFocus value={v} onChange={e => setV(e.target.value)} /></Field></Modal>;
}

function SiteTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const toast = useToast();
  const c = st.customers.find(x => x.id === q.customer)!;
  const [site, setSite] = useState(q.site);
  const [edit, setEdit] = useState(false);
  return (
    <div className="card" style={{ maxWidth: 860 }}>
      <div className="between"><b style={{ fontSize: 15 }}>Customer details</b><button className="btn btn-outline btn-sm" onClick={() => setEdit(true)}><IconPencil size={15} />Edit</button></div>
      <div className="fp-meta">
        <div><span>Name</span><b>{custName(c)}</b></div>
        <div><span>Phone</span><b>{c.phone || '—'}</b></div>
        <div><span>Email</span><b>{c.email || '—'}</b></div>
      </div>
      <div className="grid-2">
        <Field label="Site address"><input className="input" disabled={ro} value={site.address} onChange={e => setSite({ ...site, address: e.target.value })} /></Field>
        <Field label="Site postcode"><input className="input" disabled={ro} value={site.postcode} onChange={e => setSite({ ...site, postcode: e.target.value.toUpperCase() })} /></Field>
      </div>
      <div className="hstack" style={{ gap: 8 }}>
        <button className="btn btn-grey btn-sm" disabled={ro} onClick={() => setSite({ address: c.address, postcode: c.postcode })}><IconCopy size={15} />Copy customer address</button>
        <button className="btn btn-primary btn-sm ml-auto" disabled={ro} onClick={() => { st.setQuote(q.id, { site }, 'Site address changed'); toast('Saved'); }}>Save</button>
      </div>
      {edit && <CustomerModal value={c} onClose={() => setEdit(false)} onSaved={() => toast('Customer details updated')} />}
    </div>
  );
}

function NotesTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const toast = useToast();
  const [n, setN] = useState(q.notes), [p, setP] = useState(q.privateNotes);
  const [showP, setShowP] = useState(!!q.privateNotes);
  return (
    <div className="vstack" style={{ gap: 16, maxWidth: 860 }}>
      <div className="card"><b style={{ fontSize: 15 }}>Notes to be shown on the customer quote</b><textarea className="input" rows={7} disabled={ro} value={n} onChange={e => setN(e.target.value)} /><button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={ro || n === q.notes} onClick={() => { st.setQuote(q.id, { notes: n }, 'Quote notes changed'); toast('Notes saved'); }}>Save</button></div>
      <div className="fp-expander">
        <button onClick={() => setShowP(!showP)}>Private Notes{showP ? <IconChevronUp size={17} /> : <IconChevronDown size={17} />}<span className="tiny muted" style={{ fontWeight: 400, marginLeft: 8 }}>Never shown to the customer</span></button>
        {showP && <div className="vstack" style={{ gap: 10, padding: '0 16px 16px' }}><textarea className="input" rows={6} value={p} onChange={e => setP(e.target.value)} /><button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={p === q.privateNotes} onClick={() => { st.setQuote(q.id, { privateNotes: p }, 'Private notes changed'); toast('Private notes saved'); }}>Save</button></div>}
      </div>
    </div>
  );
}

function PaymentTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const toast = useToast();
  const [terms, setTerms] = useState(q.terms), [stages, setStages] = useState(q.stages);
  const ok = stages.reduce((a, x) => a + x.pct, 0) === 100 && terms.trim().length > 0;
  return (
    <div className="card" style={{ maxWidth: 860 }}>
      <fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0 }}><PaymentFields terms={terms} stages={stages} onChange={(a, b) => { setTerms(a); setStages(b); }} /></fieldset>
      <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={ro || !ok} onClick={() => { st.setQuote(q.id, { terms, stages }, 'Payment terms changed'); toast('Payment terms saved'); }}>Save</button>
    </div>
  );
}

function DocsTab({ q, onEmail, onLink, onPaper, onCancel }: { q: QB; onEmail: () => void; onLink: () => void; onPaper: () => void; onCancel: () => void }) {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [req, setReq] = useState(false);
  const [lockWhat, setLockWhat] = useState<null | 'download' | 'print'>(null);
  const [upload, setUpload] = useState(false);
  const done = q.status !== 'Draft';
  const c = st.customers.find(x => x.id === q.customer);
  const lock = (what: string) => { if (q.status === 'Draft') st.setQuote(q.id, { status: 'Locked' }, `Quote finished (${what})`); };
  const attach = st.settings.docs;
  return (
    <div className="vstack" style={{ gap: 20 }}>
      <div className="card flush">
        <div className="toolbar"><b>Documents</b><button className="btn btn-outline btn-sm ml-auto" disabled={!editable(q) || !q.lines.length} onClick={() => setReq(true)}><IconCurrencyPound size={15} />Pricing Request</button></div>
        <div className="list">
          <div className="hstack" style={{ padding: '14px 18px', gap: 14 }}>
            <Tile icon={<IconFileText size={19} />} size={40} />
            <div className="vstack" style={{ gap: 2, flex: 1 }}><b className="hstack" style={{ gap: 6 }}>Customer Quote {done && <IconLock size={14} color="#e0a100" />}</b><span className="small muted">{q.lines.length} item{q.lines.length === 1 ? '' : 's'} · {done ? 'Finalised' : 'Awaiting finalisation'}</span></div>
            <span className="hstack" style={{ gap: 6 }}>
              <button className="btn btn-grey btn-sm" onClick={() => (done ? toast(`Downloading ${qRef(q)}.pdf`) : setLockWhat('download'))}><IconDownload size={15} />Download PDF</button>
              <span title={c?.email ? '' : 'No customer email entered'}><button className="btn btn-grey btn-sm" disabled={!c?.email || q.archived} onClick={onEmail}><IconMail size={15} />Email to customer</button></span>
              <button className="btn btn-grey btn-sm" onClick={() => (done ? nav(`/quotes/${q.id}/preview?print=1`) : setLockWhat('print'))}><IconPrinter size={15} />Print</button>
            </span>
          </div>
          {[{ n: 'Surveyor Report', s: 'Every item with sizes and technical details, for the survey', doc: 'survey' }, { n: 'Contract', s: 'For the customer to sign', doc: 'contract' }].map(d => (
            <div key={d.n} className="hstack" style={{ padding: '14px 18px', gap: 14 }}>
              <Tile icon={<IconFileText size={19} />} size={40} />
              <div className="vstack" style={{ gap: 2, flex: 1 }}><b>{d.n}</b><span className="small muted">{d.s}</span></div>
              <span className="hstack" style={{ gap: 6 }}>
                <button className="btn btn-grey btn-sm" onClick={() => nav(`/quotes/${q.id}/preview?doc=${d.doc}`)}><IconEye size={15} />View</button>
                <button className="btn btn-grey btn-sm" onClick={() => toast(`Downloading ${d.n} ${qRef(q)}.pdf`)}><IconDownload size={15} />Download PDF</button>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="between"><b style={{ fontSize: 15 }}>e-Sign Off</b>{q.signing && !q.signing.cancelled && <Tag tone={q.signing.signedOn ? 'ok' : 'info'}>{q.signing.signedOn ? 'Signed' : q.signing.opened ? 'Opened' : 'Waiting'}</Tag>}</div>
          {!q.signing || q.signing.cancelled ? (
            <><span className="small muted">Email the quote or share the quote link. The customer reads it and signs it off online on any phone or computer.</span>
              <div className="hstack" style={{ gap: 8 }}><button className="btn btn-primary btn-sm" disabled={!q.lines.length || q.archived} onClick={onEmail}><IconSend size={15} />Send for e-Sign Off</button><button className="btn btn-grey btn-sm" disabled={!q.lines.length || q.archived} onClick={onLink}><IconLink size={15} />Quote link</button><button className="btn btn-grey btn-sm" disabled={q.archived || !q.lines.length} onClick={onPaper}><IconSignature size={15} />Signed on paper</button></div></>
          ) : (
            <>
              <div className="timeline">
                <div className="tl-item"><span className="dot" /><div className="vstack" style={{ gap: 1 }}><b>Sent to {q.signing.sentTo}</b><span className="tiny muted">{q.signing.sentOn}</span></div></div>
                <div className="tl-item"><span className="dot" style={{ background: q.signing.opened ? undefined : '#d5dcd9' }} /><div className="vstack" style={{ gap: 1 }}><b>{q.signing.opened ? 'Opened by the customer' : 'Not opened yet'}</b><span className="tiny muted">{q.signing.opened || '—'}</span></div></div>
                <div className="tl-item"><span className="dot" style={{ background: q.signing.signedOn ? undefined : '#d5dcd9' }} /><div className="vstack" style={{ gap: 1 }}><b>{q.signing.signedOn ? `Signed by ${q.signing.signedBy}${q.signing.paper ? ' (on paper)' : ''}` : 'Not signed yet'}</b><span className="tiny muted">{q.signing.signedOn || '—'}</span></div></div>
              </div>
              {!q.signing.signedOn && <div className="hstack" style={{ gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-grey btn-sm" onClick={() => { st.setQuote(q.id, {}, 'Reminder sent to the customer'); toast(`Reminder sent to ${q.signing!.sentTo}`); }}><IconSend size={15} />Send a reminder</button>
                <button className="btn btn-grey btn-sm" onClick={() => nav(`/sign/${q.id}`)}><IconEye size={15} />See the customer's page</button>
                <button className="btn btn-grey btn-sm" onClick={onPaper}><IconSignature size={15} />Signed on paper</button>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--err)' }} onClick={onCancel}><IconX size={15} />Stop signing</button>
              </div>}
            </>
          )}
        </div>
        <div className="card">
          <div className="between"><b style={{ fontSize: 15 }}>Attachments</b><span className="tiny muted">Attach up to 3 PDFs from the Document Store</span></div>
          <div className="list">
            {attach.map(d => { const on = q.attach.includes(d.id); return (
              <div key={d.id} className="between" style={{ padding: '10px 0' }}>
                <Check on={on} onChange={v => { if (v && q.attach.length >= 3) return toast('You can attach up to 3 PDFs'); st.setQuote(q.id, x => ({ attach: v ? [...x.attach, d.id] : x.attach.filter(a => a !== d.id) })); }} label={<span className="small">{d.name}</span>} />
                <span className="tiny muted">{d.size}</span>
              </div>); })}
          </div>
          <button className="btn btn-grey btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setUpload(true)}><IconUpload size={15} />Add one-off document</button>
        </div>
      </div>
      {q.requests.length > 0 && (
        <div className="card flush"><div className="toolbar"><b>Pricing requests</b></div>
          <table className="tbl"><thead><tr><th>Sent to</th><th>Items</th><th>Sent</th><th>Reply</th><th></th></tr></thead><tbody>
            {q.requests.map(r => <tr key={r.id}><td><b>{r.to}</b><div className="tiny muted">{r.note}</div></td><td className="t2">{r.items.map(i => q.lines.find(l => l.id === i)?.location).join(', ')}</td><td className="t2">{r.on}</td><td>{r.reply ? <b>{gbp(r.reply)}</b> : <Tag tone="warn">Waiting</Tag>}</td>
              <td>{!r.reply && <ReplyButton onSave={v => st.setQuote(q.id, x => ({ requests: x.requests.map(y => (y.id === r.id ? { ...y, reply: v } : y)) }), `${r.to} priced the request at ${gbp(v)}`)} />}</td></tr>)}
          </tbody></table></div>
      )}
      {req && <PricingRequestModal q={q} onClose={() => setReq(false)} />}
      {lockWhat && <Confirm title="Lock this quote?" body={<>When you {lockWhat} the quote it is locked and can no longer be changed. To change it later, copy the quote to make a new version.</>} cta={lockWhat === 'download' ? 'Download PDF' : 'Print'} onClose={() => setLockWhat(null)} onYes={() => { lock(lockWhat === 'download' ? 'downloaded' : 'printed'); if (lockWhat === 'download') toast(`Quote ${qRef(q)} locked · downloading the PDF`); else nav(`/quotes/${q.id}/preview?print=1`); }} />}
      {upload && <OneOffModal onClose={() => setUpload(false)} onSave={(name, size) => { st.set('settings', s => ({ ...s, docs: [...s.docs, { id: uid('d'), name, size, added: '16 Oct', attach: false }] })); toast(`${name} added`); setUpload(false); }} />}
    </div>
  );
}
function ReplyButton({ onSave }: { onSave: (v: number) => void }) {
  const [open, setOpen] = useState(false), [v, setV] = useState(0);
  return <>{<button className="btn btn-grey btn-xs" onClick={() => setOpen(true)}>Enter their price</button>}{open && <Modal title="The supplier's price" onClose={() => setOpen(false)} width={420} footer={<><button className="btn btn-grey" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-primary" disabled={!v} onClick={() => { onSave(v); setOpen(false); }}>Save</button></>}><Field label="Their price (ex VAT)"><NumberInput value={v} onChange={setV} prefix="£" width={180} /></Field></Modal>}</>;
}
function OneOffModal({ onClose, onSave }: { onClose: () => void; onSave: (n: string, s: string) => void }) {
  const [f, setF] = useState<File | null>(null);
  return (
    <Modal title="One-off document" sub="Upload a PDF to attach to this quote." onClose={onClose} width={480} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!f} onClick={() => f && onSave(f.name, `${Math.max(1, Math.round(f.size / 1024))} KB`)}>Add</button></>}>
      <label className="dropzone" style={{ height: 120, display: 'grid', placeItems: 'center', cursor: 'pointer' }}><span className="vstack small muted" style={{ alignItems: 'center', gap: 4 }}><IconUpload size={22} />{f ? f.name : 'Choose a PDF'}</span><input type="file" accept="application/pdf" hidden onChange={e => setF(e.target.files?.[0] || null)} /></label>
    </Modal>
  );
}
function PricingRequestModal({ q, onClose }: { q: QB; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const [to, setTo] = useState(''), [note, setNote] = useState('');
  const [ids, setIds] = useState<string[]>([]);
  return (
    <Modal title="Create Pricing Request" sub="Ask a supplier to price items that don't have a price." onClose={onClose} width={640}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!to.trim() || !ids.length} onClick={() => { st.setQuote(q.id, x => ({ status: 'Locked', requests: [...x.requests, { id: uid('pr'), to: to.trim(), note, items: ids, on: nowLabel() }] }), `Pricing request created for ${to.trim()}`); toast(`Pricing request created for ${to.trim()}`); onClose(); }}>Create</button></>}>
      <Field label="To"><input className="input" list="sup" value={to} onChange={e => setTo(e.target.value)} /><datalist id="sup">{st.settings.suppliers.map(s => <option key={s.name}>{s.name}</option>)}</datalist></Field>
      <Field label="Notes"><textarea className="input" rows={2} value={note} onChange={e => setNote(e.target.value)} /></Field>
      <div className="between"><span className="small b t2">Items</span><span className="hstack" style={{ gap: 8 }}><button className="link" onClick={() => setIds(q.lines.filter(l => l.type === 'design').map(l => l.id))}>Select all</button><button className="link" onClick={() => setIds([])}>Deselect all</button></span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {(q.lines.filter(l => l.type === 'design') as Item[]).map(it => <button key={it.id} className={`opt ${ids.includes(it.id) ? 'on' : ''}`} style={{ flexDirection: 'column', height: 130 }} onClick={() => setIds(x => (x.includes(it.id) ? x.filter(y => y !== it.id) : [...x, it.id]))}><span style={{ height: 80, width: '100%' }}><WindowDrawing item={it} /></span><span className="tiny">{it.location}</span></button>)}
      </div>
      <div className="alert warn small"><IconAlertTriangle size={16} />Once you have created a pricing request you will not be able to edit the items in the quote or add new ones.</div>
    </Modal>
  );
}

function PaperModal({ q, onClose }: { q: QB; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const c = st.customers.find(x => x.id === q.customer);
  const [by, setBy] = useState(custName(c)), [file, setFile] = useState('');
  return (
    <Modal title="Signed on paper" sub="Mark the quote as accepted so the order can start." onClose={onClose} width={520}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!by.trim()} onClick={() => { st.setQuote(q.id, x => ({ status: 'Signed', signing: { ...(x.signing || { sentTo: c?.email || '', sentOn: nowLabel() }), signedBy: by.trim(), signedOn: nowLabel(), paper: true, cancelled: false } }), `Signed on paper by ${by.trim()}${file ? ` · ${file} saved` : ''}`); st.notify({ icon: 'sign', title: `${custName(c)} signed quote ${qRef(q)}`, sub: 'Signed on paper · ready to order', to: `/quotes/${q.id}` }); toast('Quote accepted'); onClose(); }}><IconCheck size={16} />Mark as accepted</button></>}>
      <Field label="Signed by"><input className="input" value={by} onChange={e => setBy(e.target.value)} /></Field>
      <Field label="Photo or scan of the signed quote (optional)"><label className="dropzone" style={{ height: 100, display: 'grid', placeItems: 'center', cursor: 'pointer' }}><span className="vstack small muted" style={{ alignItems: 'center', gap: 4 }}><IconUpload size={20} />{file || 'Choose a file'}</span><input type="file" hidden onChange={e => setFile(e.target.files?.[0]?.name || '')} /></label></Field>
      {q.status === 'Draft' && <div className="alert info small"><IconLock size={16} />The quote will be locked, so it can't be changed after this.</div>}
    </Modal>
  );
}

function VisualiserTab({ q }: { q: QB }) {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [del, setDel] = useState<Makeover | null>(null);
  const [delPhoto, setDelPhoto] = useState<string | null>(null);
  const add = (src: string) => { st.setQuote(q.id, x => ({ photos: [...x.photos, src] }), 'Photo added to the photo bank'); toast('Photo added'); };
  const upload = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => add(String(r.result)); r.readAsDataURL(f); };
  const start = (photo: string) => { const m: Makeover = { id: uid('mk'), photo, name: `Makeover ${q.makeovers.length + 1}`, placed: [], real: false, onQuote: true, saved: '' }; st.setQuote(q.id, x => ({ makeovers: [...x.makeovers, m] }), 'Makeover started'); nav(`/quotes/${q.id}/visualiser/${m.id}`); };
  const drawn = q.lines.some(l => l.type === 'design' && l.drawn);
  return (
    <div className="vstack" style={{ gap: 20 }}>
      <div className="card">
        <div className="between"><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>Completed Images</b><span className="small muted">Makeovers of the customer's home. Images switched on are added to the quote PDF.</span></div></div>
        {q.makeovers.length === 0 ? <Empty icon={<IconPhoto size={22} />} title="No makeovers" sub={q.photos.length ? 'Start one now from a photo below.' : 'Upload photos of the house below, then start one now.'} /> : (
          <div className="grid-3">
            {q.makeovers.map(m => (
              <div key={m.id} className="card" style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
                <button style={{ border: 0, padding: 0, background: 'none' }} onClick={() => nav(`/quotes/${q.id}/visualiser/${m.id}`)}><MakeoverView m={m} q={q} /></button>
                <div className="vstack" style={{ padding: 12, gap: 8 }}>
                  <div className="between"><b>{m.name}</b>{m.real && <Tag tone="jade" icon={<IconWand size={12} />}>Brought to life</Tag>}</div>
                  <span className="tiny muted">{m.placed.length} item{m.placed.length === 1 ? '' : 's'} placed · {m.saved ? `saved ${m.saved}` : 'not saved yet'}</span>
                  <div className="between"><span className="hstack small" style={{ gap: 8 }}><Switch on={m.onQuote} onChange={v => st.setQuote(q.id, x => ({ makeovers: x.makeovers.map(y => (y.id === m.id ? { ...y, onQuote: v } : y)) }))} />Show on quote</span>
                    <span className="hstack" style={{ gap: 4 }}><button className="btn btn-ghost btn-xs" onClick={() => nav(`/quotes/${q.id}/visualiser/${m.id}`)}>Edit</button><button className="btn btn-ghost btn-xs" style={{ color: 'var(--err)' }} onClick={() => setDel(m)}>Delete</button></span></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card">
        <div className="between"><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>Photo Bank</b><span className="small muted">Upload photos of the house.</span></div>
          <span className="hstack" style={{ gap: 8 }}><label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}><IconUpload size={15} />Upload photos<input type="file" accept="image/*" hidden multiple onChange={e => Array.from(e.target.files || []).forEach(f => upload(f))} /></label></span></div>
        {!drawn && <div className="alert warn small"><IconInfoCircle size={16} />Draw at least one window or door first, so there is something to place on the photo.</div>}
        <div className="grid-4">
          {q.photos.map((p, i) => (
            <div key={i} className="card" style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
              <img src={p} alt="" style={{ width: '100%', height: 140, objectFit: 'cover' }} />
              <div className="between" style={{ padding: 10 }}><button className="btn btn-dark btn-xs" disabled={!drawn} onClick={() => start(p)}>Start makeover</button><button className="btn btn-ghost btn-xs" style={{ color: 'var(--err)' }} onClick={() => setDelPhoto(p)}><IconTrash size={14} /></button></div>
            </div>
          ))}
          {[IMG.house, IMG.window, IMG.door].filter(s => !q.photos.includes(s)).map(s => (
            <button key={s} className="card" style={{ padding: 0, gap: 0, overflow: 'hidden', borderStyle: 'dashed', cursor: 'pointer' }} onClick={() => add(s)}>
              <img src={s} alt="" style={{ width: '100%', height: 140, objectFit: 'cover', opacity: 0.55 }} />
              <span className="small" style={{ padding: 10 }}><IconPlus size={14} /> Use this sample photo</span>
            </button>
          ))}
        </div>
      </div>
      {del && <Confirm title="Delete this picture?" danger cta="Delete" body={`${del.name} will be removed from the quote.`} onClose={() => setDel(null)} onYes={() => { st.setQuote(q.id, x => ({ makeovers: x.makeovers.filter(y => y.id !== del.id) }), 'Makeover deleted'); toast('Picture deleted'); }} />}
      {delPhoto && <Confirm title="Remove this photo?" danger cta="Remove" body="Pictures already made from it stay." onClose={() => setDelPhoto(null)} onYes={() => { st.setQuote(q.id, x => ({ photos: x.photos.filter(y => y !== delPhoto) }), 'Photo removed'); toast('Photo removed'); }} />}
    </div>
  );
}
export { IconClock, IconUser };

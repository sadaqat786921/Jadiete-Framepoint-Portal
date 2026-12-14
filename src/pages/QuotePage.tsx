// One quote: its items and prices, customer and site, notes, payment, documents, visualiser and history.
import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  IconPlus, IconEye, IconCopy, IconArchive, IconArchiveOff, IconPencil, IconTrash, IconCamera, IconSend, IconSignature, IconTruckDelivery, IconLock, IconFileText,
  IconDownload, IconPrinter, IconLink, IconMail, IconUpload, IconCurrencyPound, IconAlertTriangle, IconCheck, IconPhoto, IconClock, IconUser, IconMapPin, IconInfoCircle,
  IconChevronRight, IconX, IconWand, IconEyeOff,
} from '@tabler/icons-react';
import { useStore, gbp, nowLabel } from '../data/store';
import { QB, Item, Line, Order, PartOrder, totals, linePrice, lineName, lineSize, custName, custInitials, qRef, editable, productById, uid, nameOf, STATUS_WORDS, Makeover } from '../data/qb';
import { PageHead, Tabs, Tag, Avatar, Field, Switch, Check, Modal, useToast, Empty, Tile } from '../components/ui';
import { StatusTag, QuoteSteps, Confirm, NumberInput, IMG } from '../components/bits';
import { WindowDrawing } from '../components/Drawing';
import { CustomerModal, PaymentFields, PartModal, CustomItemModal } from '../components/Modals';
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
  const [rename, setRename] = useState(false);
  const [email, setEmail] = useState(false);
  const [link, setLink] = useState(false);
  if (!q) return <Empty icon={<IconFileText size={22} />} title="Quote not found" action={<Link className="btn btn-primary" to="/quotes">Back to quotes</Link>} />;
  const c = st.customers.find(x => x.id === q.customer);
  const t = totals(q, st.settings);
  const ro = !editable(q);
  const others = st.quotes.filter(x => x.ref === q.ref && x.id !== q.id).sort((a, b) => b.version - a.version);
  const owner = st.users.find(u => u.id === q.owner);
  const undrawn = q.lines.filter(l => l.type === 'design' && !l.drawn).length;
  const order = st.orders.find(o => o.id === q.order);
  const primary = () => {
    if (q.archived) return <button className="btn btn-primary" onClick={() => { st.setQuote(q.id, { archived: false }, 'Quote brought back from the archive'); toast('Quote restored'); }}><IconArchiveOff size={16} />Bring back</button>;
    if (q.status === 'Draft') return <button className="btn btn-primary" disabled={!q.lines.length || undrawn > 0} onClick={() => nav(`/quotes/${q.id}/preview?finish=1`)}><IconSend size={16} />Finish and send</button>;
    if (q.status === 'Locked') return <button className="btn btn-primary" onClick={() => setEmail(true)}><IconMail size={16} />Email it to the customer</button>;
    if (q.status === 'Sent') return <button className="btn btn-primary" onClick={() => setConfirm('paper')}><IconSignature size={16} />Signed on paper</button>;
    if (q.status === 'Signed') return <button className="btn btn-primary" onClick={() => setConfirm('order')}><IconTruckDelivery size={16} />Start the supplier orders</button>;
    return <button className="btn btn-primary" onClick={() => nav(`/orders/${q.order}`)}><IconTruckDelivery size={16} />Open the orders</button>;
  };
  return (
    <>
      <PageHead title={q.name} crumbs={[{ label: 'Quotes', to: '/quotes' }, { label: custName(c), to: `/customers/${q.customer}` }, { label: qRef(q) }]}
        actions={<>
          <button className="btn btn-outline" onClick={() => setTab('visualiser')}><IconCamera size={16} />Visualiser</button>
          <button className="btn btn-outline" onClick={() => nav(`/quotes/${q.id}/preview`)}><IconEye size={16} />Preview</button>
          <button className="btn btn-outline" onClick={() => setConfirm('copy')}><IconCopy size={16} />New version</button>
          {!q.archived && <button className="btn btn-outline" onClick={() => setConfirm('archive')}><IconArchive size={16} />Archive</button>}
          {primary()}
        </>} />
      <div className="card" style={{ gap: 16 }}>
        <div className="hstack" style={{ gap: 16, flexWrap: 'wrap' }}>
          <Avatar i={custInitials(c)} size={48} />
          <div className="vstack" style={{ gap: 4 }}>
            <div className="hstack" style={{ gap: 8 }}><b style={{ fontSize: 17 }}>{custName(c)}</b><StatusTag q={q} />{q.discount > 0 && <Tag tone="warn">{q.discount}% discount</Tag>}</div>
            <span className="small muted">{c?.address}, {c?.postcode} · {c?.phone}</span>
          </div>
          <div className="hstack ml-auto" style={{ gap: 26 }}>
            {[['Quote', qRef(q)], ['Salesperson', owner?.name || '—'], ['Last changed', q.edited], ['Total inc VAT', gbp(t.final)]].map(([k, v]) => <div key={k} className="vstack" style={{ gap: 2 }}><span className="tiny muted">{k}</span><b style={{ fontSize: k === 'Total inc VAT' ? 18 : 13.5, color: k === 'Total inc VAT' ? 'var(--primary-dark)' : undefined }}>{v}</b></div>)}
            {!ro && <button className="icon-btn" onClick={() => setRename(true)} aria-label="Rename"><IconPencil size={16} /></button>}
          </div>
        </div>
        <QuoteSteps status={q.status} />
        <div className="small t2 hstack" style={{ gap: 8 }}><IconInfoCircle size={15} color="#0b6e5c" />{q.archived ? 'This version is archived. It is kept for the record.' : STATUS_WORDS[q.status] + (q.status === 'Draft' ? (undrawn ? ` · ${undrawn} item${undrawn === 1 ? ' is' : 's are'} not drawn yet` : q.lines.length ? ' · when it is ready, press Finish and send' : ' · add the first item') : q.status === 'Locked' ? ' · it can no longer be changed. Make a new version to change it.' : q.status === 'Sent' ? ` · sent to ${q.signing?.sentTo} on ${q.signing?.sentOn}${q.signing?.opened ? ` · opened ${q.signing.opened}` : ''}` : q.status === 'Signed' ? ` · signed by ${q.signing?.signedBy} on ${q.signing?.signedOn}` : order ? ` · ${order.parts.length} supplier order${order.parts.length === 1 ? '' : 's'}` : '')}</div>
        {others.length > 0 && <div className="hstack small" style={{ gap: 8, flexWrap: 'wrap' }}><span className="muted">Other versions:</span>{others.map(o => <Link key={o.id} to={`/quotes/${o.id}`} className="chip">{qRef(o)} · {o.archived ? 'archived' : o.status.toLowerCase()}</Link>)}</div>}
      </div>
      <Tabs value={tab} onChange={setTab} items={[{ id: 'items', label: 'Items', n: q.lines.length }, { id: 'site', label: 'Customer and site' }, { id: 'notes', label: 'Notes' }, { id: 'payment', label: 'Payment' }, { id: 'docs', label: 'Documents and signing' }, { id: 'visualiser', label: 'Visualiser', n: q.makeovers.length }, { id: 'history', label: 'History' }]} />
      {tab === 'items' && <ItemsTab q={q} ro={ro} />}
      {tab === 'site' && <SiteTab q={q} ro={ro} />}
      {tab === 'notes' && <NotesTab q={q} ro={ro} />}
      {tab === 'payment' && <PaymentTab q={q} ro={ro} />}
      {tab === 'docs' && <DocsTab q={q} onEmail={() => setEmail(true)} onLink={() => setLink(true)} onPaper={() => setConfirm('paper')} onCancel={() => setConfirm('cancel')} />}
      {tab === 'visualiser' && <VisualiserTab q={q} />}
      {tab === 'history' && (
        <div className="card">
          <div className="timeline">{q.history.map((h, i) => <div key={i} className="tl-item"><span className="dot" /><div className="vstack" style={{ gap: 2 }}><b>{h.what}</b><span className="tiny muted">{h.when} · {h.who}</span></div></div>)}</div>
        </div>
      )}
      {confirm === 'archive' && <Confirm title="Archive this quote?" body="It moves out of your lists but is kept. You can bring it back at any time." cta="Archive" onClose={() => setConfirm(null)} onYes={() => { st.setQuote(q.id, { archived: true }, 'Quote archived'); toast('Quote archived'); }} />}
      {confirm === 'copy' && <Confirm title={`Make version ${Math.max(...st.quotes.filter(x => x.ref === q.ref).map(x => x.version)) + 1}?`} body={<>A new draft copy of {qRef(q)} is made with all its items, so you can change it. This version stays as it is.</>} cta="Make new version" onClose={() => setConfirm(null)} onYes={() => { const n = st.copyQuote(q.id); toast(`Version ${n.version} made`); nav(`/quotes/${n.id}`); }} />}
      {confirm === 'order' && <Confirm title="Start the supplier orders?" body={<>Every window and door is grouped by supplier into its own order. Custom items and extras are not ordered. {q.lines.filter(l => l.type !== 'design').length > 0 && <b>{q.lines.filter(l => l.type !== 'design').length} item(s) will not be ordered.</b>}</>} cta="Start the orders" onClose={() => setConfirm(null)} onYes={() => { const o = startOrder(st, q); toast(`${o.parts.length} supplier order${o.parts.length === 1 ? '' : 's'} ready to check`); nav(`/orders/${o.id}`); }} />}
      {confirm === 'paper' && <PaperModal q={q} onClose={() => setConfirm(null)} />}
      {confirm === 'cancel' && <Confirm title="Stop online signing?" danger body="The link sent to the customer will stop working. The quote stays finished." cta="Stop signing" onClose={() => setConfirm(null)} onYes={() => { st.setQuote(q.id, x => ({ signing: x.signing ? { ...x.signing, cancelled: true } : x.signing, status: 'Locked' }), 'Online signing stopped'); toast('Signing link stopped'); }} />}
      {rename && <RenameQuote q={q} onClose={() => setRename(false)} />}
      {email && <EmailModal q={q} onClose={() => setEmail(false)} />}
      {link && <LinkModal q={q} onClose={() => setLink(false)} />}
    </>
  );
}

function RenameQuote({ q, onClose }: { q: QB; onClose: () => void }) {
  const st = useStore();
  const [name, setName] = useState(q.name), [ref, setRef] = useState(q.ref);
  return (
    <Modal title="Name and number" onClose={onClose} width={480} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!name.trim() || !ref.trim()} onClick={() => { st.set('quotes', qs => qs.map(x => (x.ref === q.ref ? { ...x, ref: ref.trim() } : x))); st.setQuote(q.id, { name: name.trim() }, 'Quote renamed'); onClose(); }}>Save</button></>}>
      <Field label="Name of the quote"><input className="input" value={name} onChange={e => setName(e.target.value)} /></Field>
      <Field label="Quote number" hint="Changes the number on every version of this quote."><input className="input" value={ref} onChange={e => setRef(e.target.value)} /></Field>
    </Modal>
  );
}

function ItemsTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [pricing, setPricing] = useState(true);
  const [del, setDel] = useState<Line | null>(null);
  const [part, setPart] = useState<Line | null>(null);
  const [custom, setCustom] = useState<Line | null | 'new'>(null);
  const [loc, setLoc] = useState<Line | null>(null);
  const t = totals(q, st.settings);
  const maxD = st.meUser.maxDiscount;
  const open = (l: Line) => (l.type === 'design' ? nav(`/quotes/${q.id}/item/${l.id}`) : l.type === 'part' ? setPart(l) : setCustom(l));
  return (
    <div className="card flush">
      <div className="toolbar">
        <span className="hstack" style={{ gap: 8 }}><span className="tile" style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--deep)', color: '#fff', fontWeight: 700 }}>{q.lines.length}</span><b>item{q.lines.length === 1 ? '' : 's'} in this quote</b></span>
        <span className="hstack small" style={{ gap: 8 }}><Switch on={pricing} onChange={setPricing} />Show prices</span>
        {pricing && <Check on={q.totalOnly} onChange={v => !ro && st.setQuote(q.id, { totalOnly: v }, v ? 'Quote shows one total for the job' : 'Quote shows a price for each item')} label={<span className="small">One total for the job (no price per item)</span>} />}
        {!ro && <span className="hstack ml-auto" style={{ gap: 8 }}><button className="btn btn-grey btn-sm" onClick={() => setCustom('new')}><IconPlus size={15} />Custom item</button><button className="btn btn-primary btn-sm" onClick={() => nav(`/quotes/${q.id}/add`)}><IconPlus size={15} />New item</button></span>}
      </div>
      {q.lines.length === 0 ? <Empty icon={<IconFileText size={22} />} title="No items yet" sub="Add the first window, door or extra." action={!ro && <button className="btn btn-primary" onClick={() => nav(`/quotes/${q.id}/add`)}><IconPlus size={16} />Add an item</button>} /> : (
        <table className="tbl">
          <thead><tr><th style={{ width: 78 }}></th><th>Item</th><th>How many</th>{pricing && <th>Cost price</th>}{pricing && <th>Selling price (ex VAT)</th>}<th></th></tr></thead>
          <tbody>
            {q.lines.map(l => {
              const pr = linePrice(l, st.settings);
              const it = l.type === 'design' ? (l as Item) : null;
              return (
                <tr key={l.id} className="click" onClick={() => open(l)}>
                  <td><div className="thumbbox">{it ? <WindowDrawing item={it} /> : l.type === 'custom' && l.image ? <img src={l.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : <IconCurrencyPound size={20} color="#6b7a78" />}</div></td>
                  <td>
                    <div className="hstack" style={{ gap: 6 }}><b>{l.location || 'No location'}</b>{!ro && <button className="btn btn-ghost btn-xs" onClick={e => { e.stopPropagation(); setLoc(l); }}><IconPencil size={13} /></button>}{it && !it.drawn && <Tag tone="warn">Not drawn yet</Tag>}{l.type === 'custom' && <Tag tone="grey">Custom</Tag>}{l.type === 'part' && <Tag tone="grey">Extra</Tag>}</div>
                    <div className="small muted">{lineName(l, st.settings)}{lineSize(l) ? ` · ${lineSize(l)}` : ''}{it ? ` · ${it.finish.frame.out}` : ''}</div>
                    <div className="tiny muted">{l.jobType}{it ? ` · changed ${it.edited.toLowerCase()}` : ''}</div>
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <select className="input" style={{ width: 76, height: 34 }} disabled={ro} value={l.qty} onChange={e => st.setLine(q.id, l.id, { qty: +e.target.value })}>{[1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20].concat(l.qty > 20 ? [l.qty] : []).map(n => <option key={n} value={n}>×{n}</option>)}</select>
                  </td>
                  {pricing && <td onClick={e => e.stopPropagation()}>{l.type === 'custom' ? <NumberInput value={l.cost} disabled={ro} prefix="£" width={110} onChange={v => st.setLine(q.id, l.id, { cost: v } as any)} /> : <span className="t2">{gbp(pr.cost)}</span>}</td>}
                  {pricing && <td onClick={e => e.stopPropagation()}>{l.type !== 'design' ? <NumberInput value={l.price} disabled={ro} prefix="£" width={110} onChange={v => st.setLine(q.id, l.id, { price: v } as any)} /> : <b>{gbp(pr.sell)}</b>}{l.qty > 1 && l.type !== 'design' && <div className="tiny muted">= {gbp(pr.sell)}</div>}</td>}
                  <td onClick={e => e.stopPropagation()}>
                    <span className="hstack" style={{ gap: 4, justifyContent: 'flex-end' }}>
                      {!ro && <button className="icon-btn" title="Copy item" onClick={() => { st.addLine(q.id, { ...JSON.parse(JSON.stringify(l)), id: uid('it'), location: `${l.location} (copy)` }, 'Item copied'); toast('Item copied'); }}><IconCopy size={15} /></button>}
                      {!ro && <button className="icon-btn" title="Delete item" style={{ color: 'var(--err)' }} onClick={() => setDel(l)}><IconTrash size={15} /></button>}
                      <IconChevronRight size={16} color="#6b7a78" />
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {pricing && q.lines.length > 0 && (
        <div className="totals">
          <div><span>Nett total</span><b>{gbp(t.nett)}</b></div>
          <div><span className="hstack" style={{ gap: 8 }}>VAT <NumberInput value={q.vatPct} disabled={ro} max={30} suffix="%" width={86} onChange={v => st.setQuote(q.id, { vatPct: v })} /></span><b>{gbp(t.vat)}</b></div>
          <div><span className="hstack" style={{ gap: 10 }}>Adjustment <NumberInput value={q.adjust} disabled={ro} min={-100000} prefix="£" width={120} onChange={v => st.setQuote(q.id, { adjust: v })} /><Check on={q.adjustShow} onChange={v => !ro && st.setQuote(q.id, { adjustShow: v })} label={<span className="small">Show on the quote</span>} /></span><b>{q.adjust >= 0 ? '' : '−'}{gbp(Math.abs(q.adjust))}</b></div>
          <div className="sub"><span>Gross total</span><b>{gbp(t.gross)}</b></div>
          <div>
            <span className="hstack" style={{ gap: 10 }}>Discount <NumberInput value={q.discount} disabled={ro} max={st.meUser.maxDiscount} suffix="%" width={90} onChange={v => st.setQuote(q.id, { discount: v }, v ? `Discount set to ${v}%` : 'Discount removed')} /><Check on={q.discountShow} onChange={v => !ro && st.setQuote(q.id, { discountShow: v })} label={<span className="small">Show on the quote</span>} /><span className="tiny muted">Most you can give: {maxD}%</span></span>
            <b>−{gbp(t.disc)}</b>
          </div>
          <div className="final"><span>Final total (inc VAT)</span><b>{gbp(t.final)}</b></div>
          <div className="tiny muted" style={{ justifyContent: 'flex-end', gap: 16 }}><span>Cost {gbp(t.cost)}</span><span>Margin about {t.margin}%</span></div>
        </div>
      )}
      {del && <Confirm title="Delete this item?" danger cta="Delete" body={<>{del.location} · {lineName(del, st.settings)} will be taken off the quote.</>} onClose={() => setDel(null)} onYes={() => { st.removeLine(q.id, del.id); toast('Item deleted'); }} />}
      {part && part.type === 'part' && <PartModal value={part} partId={part.partId} onClose={() => setPart(null)} onSave={l => { if (!ro) st.setLine(q.id, l.id, l); setPart(null); }} />}
      {custom && <CustomItemModal value={custom === 'new' ? undefined : (custom as any)} onClose={() => setCustom(null)} onSave={l => { if (ro) return setCustom(null); custom === 'new' ? st.addLine(q.id, l, `Custom item ${l.name} added`) : st.setLine(q.id, l.id, l); setCustom(null); toast('Saved'); }} />}
      {loc && <LocModal l={loc} onClose={() => setLoc(null)} onSave={v => { st.setLine(q.id, loc.id, { location: v }); setLoc(null); }} />}
    </div>
  );
}
function LocModal({ l, onClose, onSave }: { l: Line; onClose: () => void; onSave: (v: string) => void }) {
  const [v, setV] = useState(l.location);
  return <Modal title="Rename the location" onClose={onClose} width={420} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!v.trim()} onClick={() => onSave(v.trim())}>Save</button></>}><Field label="Location in the house"><input className="input" autoFocus value={v} onChange={e => setV(e.target.value)} /></Field></Modal>;
}

function SiteTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const toast = useToast();
  const c = st.customers.find(x => x.id === q.customer)!;
  const [site, setSite] = useState(q.site);
  const [edit, setEdit] = useState(false);
  return (
    <div className="grid-2">
      <div className="card">
        <div className="between"><b style={{ fontSize: 15 }}>Customer</b><button className="btn btn-grey btn-sm" onClick={() => setEdit(true)}><IconPencil size={15} />Change</button></div>
        <div className="spec">{[['Name', custName(c)], ['Phone', c.phone || '—'], ['Other phone', c.phone2 || '—'], ['Email', c.email || 'No email · needed to send the quote'], ['Address', `${c.address}, ${c.postcode}`], ['Our reference', c.ref || '—'], ['Salesperson', st.users.find(u => u.id === c.owner)?.name || '—']].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
        <Link to={`/customers/${c.id}`} className="link">Open the customer's page</Link>
      </div>
      <div className="card">
        <b style={{ fontSize: 15 }}>Where the work is (site)</b>
        <Field label="Site address"><input className="input" disabled={ro} value={site.address} onChange={e => setSite({ ...site, address: e.target.value })} /></Field>
        <Field label="Site postcode"><input className="input" disabled={ro} value={site.postcode} onChange={e => setSite({ ...site, postcode: e.target.value.toUpperCase() })} /></Field>
        <div className="hstack" style={{ gap: 8 }}>
          <button className="btn btn-grey btn-sm" disabled={ro} onClick={() => setSite({ address: c.address, postcode: c.postcode })}><IconMapPin size={15} />Same as the customer's address</button>
          <button className="btn btn-primary btn-sm ml-auto" disabled={ro} onClick={() => { st.setQuote(q.id, { site }, 'Site address changed'); toast('Site address saved'); }}>Save</button>
        </div>
      </div>
      {edit && <CustomerModal value={c} onClose={() => setEdit(false)} onSaved={() => toast('Customer details saved')} />}
    </div>
  );
}

function NotesTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const toast = useToast();
  const [n, setN] = useState(q.notes), [p, setP] = useState(q.privateNotes);
  const [showP, setShowP] = useState(true);
  return (
    <div className="grid-2">
      <div className="card"><b style={{ fontSize: 15 }}>Notes on the quote</b><span className="small muted">The customer sees these on the quote.</span><textarea className="input" rows={8} disabled={ro} value={n} onChange={e => setN(e.target.value)} placeholder="e.g. Price includes making good inside the reveals." /><button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={ro || n === q.notes} onClick={() => { st.setQuote(q.id, { notes: n }, 'Quote notes changed'); toast('Notes saved'); }}>Save</button></div>
      <div className="card"><div className="between"><b style={{ fontSize: 15 }}>Private notes</b><button className="btn btn-ghost btn-xs" onClick={() => setShowP(!showP)}>{showP ? <><IconEyeOff size={14} />Hide</> : <><IconEye size={14} />Show</>}</button></div><span className="small muted">Only your team sees these. Never on the quote.</span>{showP && <><textarea className="input" rows={8} value={p} onChange={e => setP(e.target.value)} /><button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={p === q.privateNotes} onClick={() => { st.setQuote(q.id, { privateNotes: p }, 'Private notes changed'); toast('Private notes saved'); }}>Save</button></>}</div>
    </div>
  );
}

function PaymentTab({ q, ro }: { q: QB; ro: boolean }) {
  const st = useStore();
  const toast = useToast();
  const [terms, setTerms] = useState(q.terms), [stages, setStages] = useState(q.stages);
  const t = totals({ ...q, stages }, st.settings);
  const ok = stages.reduce((a, x) => a + x.pct, 0) === 100;
  return (
    <div className="grid-2">
      <div className="card"><b style={{ fontSize: 15 }}>Payment terms for this quote</b><fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0 }}><PaymentFields terms={terms} stages={stages} onChange={(a, b) => { setTerms(a); setStages(b); }} /></fieldset>
        <button className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end' }} disabled={ro || !ok} onClick={() => { st.setQuote(q.id, { terms, stages }, 'Payment terms changed'); toast('Payment terms saved'); }}>Save</button></div>
      <div className="card"><b style={{ fontSize: 15 }}>What the customer pays</b>
        <div className="list">{t.stages.map((s, i) => <div key={i} className="between" style={{ padding: '12px 0' }}><span className="hstack" style={{ gap: 10 }}><Tile icon={<IconCurrencyPound size={17} />} size={34} />{s.label} ({s.pct}%)</span><b>{gbp(s.amount)}</b></div>)}</div>
        <div className="between" style={{ padding: 12, background: 'var(--tint)', borderRadius: 10 }}><b>Total inc VAT</b><b style={{ fontSize: 17 }}>{gbp(t.final)}</b></div>
      </div>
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
  const lock = (what: string) => { if (q.status === 'Draft') st.setQuote(q.id, { status: 'Locked' }, `Quote finished (${what})`); };
  const attach = st.settings.docs;
  return (
    <div className="vstack" style={{ gap: 20 }}>
      <div className="card flush">
        <div className="toolbar"><b>Documents</b><button className="btn btn-grey btn-sm ml-auto" disabled={!editable(q) || !q.lines.length} onClick={() => setReq(true)}><IconCurrencyPound size={15} />Ask a supplier for a price</button></div>
        <div className="list">
          {[
            { n: 'Customer quote', s: done ? 'Finished · can be sent' : 'Still a draft · preview it, or finish it to send', on: true, main: true },
            { n: "Surveyor's report", s: 'Every item with sizes, for the final survey', on: true },
            { n: 'Contract', s: 'For the customer to sign with the deposit', on: q.status === 'Signed' || q.status === 'Ordered' },
          ].map(d => (
            <div key={d.n} className="hstack" style={{ padding: '14px 18px', gap: 14 }}>
              <Tile icon={<IconFileText size={19} />} size={40} />
              <div className="vstack" style={{ gap: 2, flex: 1 }}><b>{d.n}</b><span className="small muted">{d.s}</span></div>
              {d.main ? (
                <span className="hstack" style={{ gap: 6 }}>
                  <button className="btn btn-grey btn-sm" onClick={() => nav(`/quotes/${q.id}/preview`)}><IconEye size={15} />{done ? 'Open' : 'Preview'}</button>
                  <button className="btn btn-grey btn-sm" disabled={!q.lines.length} onClick={() => (done ? (toast(`Downloading quote ${qRef(q)}.pdf`), undefined) : setLockWhat('download'))}><IconDownload size={15} />Download</button>
                  <button className="btn btn-grey btn-sm" disabled={!q.lines.length} onClick={() => (done ? nav(`/quotes/${q.id}/preview?print=1`) : setLockWhat('print'))}><IconPrinter size={15} />Print</button>
                  <button className="btn btn-grey btn-sm" disabled={!q.lines.length || q.archived} onClick={onEmail}><IconMail size={15} />Email</button>
                  <button className="btn btn-grey btn-sm" disabled={!q.lines.length || q.archived} onClick={onLink}><IconLink size={15} />Quote link</button>
                </span>
              ) : <button className="btn btn-grey btn-sm" disabled={!d.on} onClick={() => nav(`/quotes/${q.id}/preview?doc=${d.n === 'Contract' ? 'contract' : 'survey'}`)}><IconEye size={15} />Open</button>}
            </div>
          ))}
        </div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="between"><b style={{ fontSize: 15 }}>Signing online</b>{q.signing && !q.signing.cancelled && <Tag tone={q.signing.signedOn ? 'ok' : 'info'}>{q.signing.signedOn ? 'Signed' : q.signing.opened ? 'Opened' : 'Waiting'}</Tag>}</div>
          {!q.signing || q.signing.cancelled ? (
            <><span className="small muted">Email the quote, or send the quote link, and the customer can read it and sign on any phone or computer.</span>
              <div className="hstack" style={{ gap: 8 }}><button className="btn btn-primary btn-sm" disabled={!q.lines.length || q.archived} onClick={onEmail}><IconSend size={15} />Send for signing</button><button className="btn btn-grey btn-sm" disabled={q.archived || !q.lines.length} onClick={onPaper}><IconSignature size={15} />Signed on paper</button></div></>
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
          <div className="between"><b style={{ fontSize: 15 }}>PDFs sent with the quote</b><span className="tiny muted">Up to 3</span></div>
          <div className="list">
            {attach.map(d => { const on = q.attach.includes(d.id); return (
              <div key={d.id} className="between" style={{ padding: '10px 0' }}>
                <Check on={on} onChange={v => { if (v && q.attach.length >= 3) return toast('Up to 3 PDFs can go with a quote'); st.setQuote(q.id, x => ({ attach: v ? [...x.attach, d.id] : x.attach.filter(a => a !== d.id) })); }} label={<span className="small">{d.name}</span>} />
                <span className="tiny muted">{d.size}</span>
              </div>); })}
          </div>
          <button className="btn btn-grey btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setUpload(true)}><IconUpload size={15} />Add a one-off PDF</button>
        </div>
      </div>
      {q.requests.length > 0 && (
        <div className="card flush"><div className="toolbar"><b>Price requests to suppliers</b></div>
          <table className="tbl"><thead><tr><th>Sent to</th><th>Items</th><th>Sent</th><th>Reply</th><th></th></tr></thead><tbody>
            {q.requests.map(r => <tr key={r.id}><td><b>{r.to}</b><div className="tiny muted">{r.note}</div></td><td className="t2">{r.items.map(i => q.lines.find(l => l.id === i)?.location).join(', ')}</td><td className="t2">{r.on}</td><td>{r.reply ? <b>{gbp(r.reply)}</b> : <Tag tone="warn">Waiting</Tag>}</td>
              <td>{!r.reply && <ReplyButton onSave={v => st.setQuote(q.id, x => ({ requests: x.requests.map(y => (y.id === r.id ? { ...y, reply: v } : y)) }), `${r.to} priced the request at ${gbp(v)}`)} />}</td></tr>)}
          </tbody></table></div>
      )}
      {req && <PricingRequestModal q={q} onClose={() => setReq(false)} />}
      {lockWhat && <Confirm title="Finish the quote first?" body={<>To {lockWhat} it, the quote is finished and can no longer be changed. To change it later, make a new version.</>} cta={lockWhat === 'download' ? 'Finish and download' : 'Finish and print'} onClose={() => setLockWhat(null)} onYes={() => { lock(lockWhat === 'download' ? 'downloaded' : 'printed'); if (lockWhat === 'download') toast(`Quote ${qRef(q)} finished · downloading the PDF`); else nav(`/quotes/${q.id}/preview?print=1`); }} />}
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
    <Modal title="Add a one-off PDF" sub="It is added to your document store and can go with this quote." onClose={onClose} width={480} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!f} onClick={() => f && onSave(f.name, `${Math.max(1, Math.round(f.size / 1024))} KB`)}>Add</button></>}>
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
    <Modal title="Ask a supplier for a price" sub="For items we don't have a price for. The supplier gets the drawings and sizes." onClose={onClose} width={640}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!to.trim() || !ids.length} onClick={() => { st.setQuote(q.id, x => ({ status: 'Locked', requests: [...x.requests, { id: uid('pr'), to: to.trim(), note, items: ids, on: nowLabel() }] }), `Price request sent to ${to.trim()}`); toast(`Price request sent to ${to.trim()}`); onClose(); }}>Send the request</button></>}>
      <Field label="Company"><input className="input" list="sup" value={to} onChange={e => setTo(e.target.value)} /><datalist id="sup">{st.settings.suppliers.map(s => <option key={s.name}>{s.name}</option>)}</datalist></Field>
      <Field label="Note (optional)"><textarea className="input" rows={2} value={note} onChange={e => setNote(e.target.value)} /></Field>
      <div className="between"><span className="small b t2">Items to price</span><span className="hstack" style={{ gap: 8 }}><button className="link" onClick={() => setIds(q.lines.filter(l => l.type === 'design').map(l => l.id))}>Choose all</button><button className="link" onClick={() => setIds([])}>Clear</button></span></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {(q.lines.filter(l => l.type === 'design') as Item[]).map(it => <button key={it.id} className={`opt ${ids.includes(it.id) ? 'on' : ''}`} style={{ flexDirection: 'column', height: 130 }} onClick={() => setIds(x => (x.includes(it.id) ? x.filter(y => y !== it.id) : [...x, it.id]))}><span style={{ height: 80, width: '100%' }}><WindowDrawing item={it} /></span><span className="tiny">{it.location}</span></button>)}
      </div>
      <div className="alert warn small"><IconAlertTriangle size={16} />Once the request is sent, the items in this quote can't be changed. Make a new version if they need to change.</div>
    </Modal>
  );
}

function PaperModal({ q, onClose }: { q: QB; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const c = st.customers.find(x => x.id === q.customer);
  const [by, setBy] = useState(custName(c)), [file, setFile] = useState('');
  return (
    <Modal title="Signed on paper" sub="Save the signed quote so the orders can start." onClose={onClose} width={520}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!by.trim()} onClick={() => { st.setQuote(q.id, x => ({ status: 'Signed', signing: { ...(x.signing || { sentTo: c?.email || '', sentOn: nowLabel() }), signedBy: by.trim(), signedOn: nowLabel(), paper: true, cancelled: false } }), `Signed on paper by ${by.trim()}${file ? ` · ${file} saved` : ''}`); st.notify({ icon: 'sign', title: `${custName(c)} signed quote ${qRef(q)}`, sub: 'Signed on paper · ready to order', to: `/quotes/${q.id}` }); toast('Quote marked as signed'); onClose(); }}><IconCheck size={16} />Save as signed</button></>}>
      <Field label="Signed by"><input className="input" value={by} onChange={e => setBy(e.target.value)} /></Field>
      <Field label="Photo or scan of the signed quote (optional)"><label className="dropzone" style={{ height: 100, display: 'grid', placeItems: 'center', cursor: 'pointer' }}><span className="vstack small muted" style={{ alignItems: 'center', gap: 4 }}><IconUpload size={20} />{file || 'Choose a file'}</span><input type="file" hidden onChange={e => setFile(e.target.files?.[0]?.name || '')} /></label></Field>
      {q.status === 'Draft' && <div className="alert info small"><IconLock size={16} />The quote will be finished, so it can't be changed after this.</div>}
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
        <div className="between"><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>Finished pictures</b><span className="small muted">The customer's home with the new windows and doors. Switched-on pictures go in the quote.</span></div></div>
        {q.makeovers.length === 0 ? <Empty icon={<IconPhoto size={22} />} title="No pictures yet" sub={q.photos.length ? 'Choose a photo below and start a makeover.' : 'Add a photo of the house below to get started.'} /> : (
          <div className="grid-3">
            {q.makeovers.map(m => (
              <div key={m.id} className="card" style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
                <button style={{ border: 0, padding: 0, background: 'none' }} onClick={() => nav(`/quotes/${q.id}/visualiser/${m.id}`)}><MakeoverView m={m} q={q} /></button>
                <div className="vstack" style={{ padding: 12, gap: 8 }}>
                  <div className="between"><b>{m.name}</b>{m.real && <Tag tone="jade" icon={<IconWand size={12} />}>Made real</Tag>}</div>
                  <span className="tiny muted">{m.placed.length} item{m.placed.length === 1 ? '' : 's'} placed · {m.saved ? `saved ${m.saved}` : 'not saved yet'}</span>
                  <div className="between"><span className="hstack small" style={{ gap: 8 }}><Switch on={m.onQuote} onChange={v => st.setQuote(q.id, x => ({ makeovers: x.makeovers.map(y => (y.id === m.id ? { ...y, onQuote: v } : y)) }))} />Put it in the quote</span>
                    <span className="hstack" style={{ gap: 4 }}><button className="btn btn-ghost btn-xs" onClick={() => nav(`/quotes/${q.id}/visualiser/${m.id}`)}>Edit</button><button className="btn btn-ghost btn-xs" style={{ color: 'var(--err)' }} onClick={() => setDel(m)}>Delete</button></span></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card">
        <div className="between"><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 15 }}>Photo bank</b><span className="small muted">Photos of the house for this quote.</span></div>
          <span className="hstack" style={{ gap: 8 }}><label className="btn btn-primary btn-sm" style={{ cursor: 'pointer' }}><IconUpload size={15} />Upload photos<input type="file" accept="image/*" hidden multiple onChange={e => Array.from(e.target.files || []).forEach(f => upload(f))} /></label></span></div>
        {!drawn && <div className="alert warn small"><IconInfoCircle size={16} />Draw at least one window or door first, so there is something to place on the photo.</div>}
        <div className="grid-4">
          {q.photos.map((p, i) => (
            <div key={i} className="card" style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
              <img src={p} alt="" style={{ width: '100%', height: 140, objectFit: 'cover' }} />
              <div className="between" style={{ padding: 10 }}><button className="btn btn-dark btn-xs" disabled={!drawn} onClick={() => start(p)}>Start a makeover</button><button className="btn btn-ghost btn-xs" style={{ color: 'var(--err)' }} onClick={() => setDelPhoto(p)}><IconTrash size={14} /></button></div>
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

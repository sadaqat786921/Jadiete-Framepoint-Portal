// The quote PDF (and the surveyor's report and contract), sending, quote links and the customer's signing page.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { IconArrowLeft, IconDownload, IconPrinter, IconMail, IconLink, IconCopy, IconCheck, IconLock, IconEye, IconSend, IconSignature, IconShieldCheck, IconPhone, IconFileText, IconEraser, IconCircleCheck } from '@tabler/icons-react';
import { useStore, gbp, nowLabel } from '../data/store';
import { QB, Item, Order, PartOrder, totals, linePrice, lineName, lineSize, custName, qRef, productById, isDoorKind, nameOf, uid, WINDOW_OPENERS, DOOR_OPENERS, EXTRAS, SUPPLIERS } from '../data/qb';
import { paneRects, WindowDrawing } from '../components/Drawing';
import { MakeoverView } from '../components/Makeover';
import { Modal, Field, Check, Seg, Tag, useToast } from '../components/ui';
import { Confirm, IMG } from '../components/bits';

type Store = ReturnType<typeof useStore>;
const addWeeks = (w: number) => { const d = new Date('2026-10-16T12:00:00'); d.setDate(d.getDate() + w * 7); return d.toISOString().slice(0, 10); };
export function startOrder(st: Store, q: QB): Order {
  const c = st.customers.find(x => x.id === q.customer);
  const groups: Record<string, string[]> = {};
  q.lines.filter(l => l.type === 'design').forEach(l => { const s = productById((l as Item).productId).supplier; (groups[s] = groups[s] || []).push(l.id); });
  const parts: PartOrder[] = Object.entries(groups).map(([supplier, lines]) => {
    const sup = st.settings.suppliers.find(s => s.name === supplier);
    return { id: uid('po'), supplier, ref: `${q.ref.split('-')[0]}-${sup?.code || supplier.slice(0, 3).toUpperCase()}-JGL1-${(c?.last || 'JOB').toUpperCase().replace(/\W/g, '')}-1-v${q.version}`, lines, status: 'New', notes: '', delivery: st.settings.company.address, instructions: '', requiredBy: addWeeks(sup?.leadWeeks || 4), supplierRef: '' };
  });
  const o: Order = { id: uid('o'), ref: qRef(q), quote: q.id, customer: q.customer, created: '16 Oct', parts };
  st.set('orders', os => [o, ...os]);
  st.setQuote(q.id, { status: 'Ordered', order: o.id }, `${parts.length} supplier order${parts.length === 1 ? '' : 's'} started`);
  return o;
}
const validLabel = (days: number) => { const d = new Date('2026-10-16T12:00:00'); d.setDate(d.getDate() + days); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }); };

export function EmailModal({ q, onClose }: { q: QB; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const c = st.customers.find(x => x.id === q.customer);
  const t = totals(q, st.settings);
  const [to, setTo] = useState(c?.email || '');
  const [subject, setSubject] = useState(`Your quote from Jadeite Glazing · ${qRef(q)}`);
  const [msg, setMsg] = useState(`Dear ${c?.title ? `${c.title} ${c.last}` : c?.first || 'customer'},\n\nThank you for your time. Your quote for ${q.name.toLowerCase()} is attached. The total is ${gbp(t.final)} including VAT.\n\nYou can read it and sign it online with the link below. Any questions, just reply to this email.\n\nKind regards,\n${st.meUser.name}\n${st.settings.company.phone}`);
  const [sign, setSign] = useState(true);
  const valid = /\S+@\S+\.\S+/.test(to);
  const send = () => {
    st.setQuote(q.id, x => ({ status: x.status === 'Draft' || x.status === 'Locked' ? 'Sent' : x.status, validUntil: validLabel(st.settings.validDays), signing: sign ? { sentTo: to, sentOn: nowLabel() } : x.signing }), `Quote emailed to ${to}${sign ? ' with a link to sign online' : ''}`);
    toast(`Quote ${qRef(q)} sent to ${to}`); onClose();
  };
  return (
    <Modal title="Email the quote" sub={`From ${st.meUser.email}`} onClose={onClose} width={640}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!valid || !q.lines.length} onClick={send}><IconSend size={16} />Send</button></>}>
      <Field label="To"><input className="input" value={to} onChange={e => setTo(e.target.value)} style={{ borderColor: to && !valid ? 'var(--err)' : undefined }} /></Field>
      {!c?.email && <span className="tiny" style={{ color: 'var(--err)', marginTop: -8 }}>This customer has no email saved. Type one here.</span>}
      <Field label="Subject"><input className="input" value={subject} onChange={e => setSubject(e.target.value)} /></Field>
      <Field label="Message"><textarea className="input" rows={9} value={msg} onChange={e => setMsg(e.target.value)} /></Field>
      <div className="hstack small" style={{ gap: 8, flexWrap: 'wrap' }}><span className="muted">Attached:</span><Tag tone="jade">Quote {qRef(q)}.pdf</Tag>{q.attach.map(a => st.settings.docs.find(d => d.id === a)).filter(Boolean).map(d => <Tag key={d!.id} tone="grey">{d!.name}</Tag>)}</div>
      <Check on={sign} onChange={setSign} label="Add a link so the customer can sign online" />
      {q.status === 'Draft' && <div className="alert info small"><IconLock size={16} />Sending finishes the quote, so it can't be changed after. You can always make a new version.</div>}
    </Modal>
  );
}

export function LinkModal({ q, onClose }: { q: QB; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const [made, setMade] = useState(!!q.signing && !q.signing.cancelled);
  const url = `https://quotes.jadeiteglazing.co.uk/s/${q.id}`;
  const make = () => { st.setQuote(q.id, x => ({ status: x.status === 'Draft' || x.status === 'Locked' ? 'Sent' : x.status, validUntil: validLabel(st.settings.validDays), signing: { sentTo: 'Quote link', sentOn: nowLabel() } }), 'Quote link made'); setMade(true); };
  return (
    <Modal title="Quote link" sub="Paste it into your own email or a text message." onClose={onClose} width={560}
      footer={made ? <><button className="btn btn-grey" onClick={() => nav(`/sign/${q.id}`)}><IconEye size={16} />See what the customer sees</button><button className="btn btn-primary" onClick={onClose}>Done</button></> : <><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={make}><IconLink size={16} />Make the link</button></>}>
      {made ? (
        <>
          <div className="hstack" style={{ gap: 8 }}><input className="input" readOnly value={url} /><button className="btn btn-dark" onClick={() => { navigator.clipboard?.writeText(url).catch(() => {}); toast('Link copied'); }}><IconCopy size={16} />Copy</button></div>
          <span className="small muted">The customer can read the quote, see the pictures and sign it. You get a notification when they open it and when they sign.</span>
        </>
      ) : <div className="alert info small"><IconLock size={16} />Making a link finishes the quote, so it can't be changed after. You can always make a new version.</div>}
    </Modal>
  );
}

/* ---------------- document pages ---------------- */
function Sheet({ q, page, of, children, preview, title }: { q: QB; page: number; of: number; children: React.ReactNode; preview: boolean; title: string }) {
  const st = useStore();
  return (
    <div className="sheet">
      {preview && <div className="sheet-band">This is not the customer's quote · Do not send</div>}
      <div className="sheet-head">
        <div className="hstack" style={{ gap: 10 }}><img src="images/mark.svg" alt="" style={{ height: 34 }} /><div className="vstack" style={{ gap: 0 }}><b style={{ fontSize: 17 }}>Jadeite</b><span className="tiny muted">Glazing</span></div></div>
        <b style={{ fontSize: 15, color: 'var(--primary-dark)', margin: '0 auto' }}>{title}</b>
        <div className="sheet-meta">{[['Reference', qRef(q)], ['Date', q.edited.split(',')[0]], ['Total items', String(q.lines.length)], ['Page', `${page} of ${of}`]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      </div>
      <div className="sheet-body">{children}</div>
      <div className="sheet-foot"><span><b>{st.settings.company.name}</b> · {st.settings.company.address} · {st.settings.company.phone} · VAT {st.settings.company.vatNo}</span><span>{st.settings.company.footer} · Produced using Jadeite Quote Builder</span></div>
      {preview && <div className="watermark">PREVIEW — NOT FOR CUSTOMER</div>}
    </div>
  );
}
export function specRows(it: Item, st: Store): [string, string][] {
  const p = productById(it.productId);
  const rects = paneRects(it);
  const ops = [...WINDOW_OPENERS, ...DOOR_OPENERS];
  return [
    ['Frame', `${it.frame} Chamfered`], ['Sash', it.sash], ['Mullion', it.mullion], ['Bead', it.bead], ['Cill', it.cill === 'None' ? 'None' : it.cill], ['Frame joint type', it.joint], ['Sash joint type', 'Welded'],
    ['Colour', it.finish.frame.out === it.finish.frame.in ? it.finish.frame.out : `${it.finish.frame.out} & ${it.finish.frame.in}`],
    ['Openers', rects.map(r => `${r.letter} ${r.p.opener === 'fixed' ? 'fixed' : r.p.opener === 'leaf' ? 'leaf' : (ops.find(o => o.id === r.p.opener)?.label || '').toLowerCase()}`).join(' · ')],
    ['Glass', [...new Set(rects.map(r => (r.p.unit === 'Panel' ? 'Panel' : `${r.p.unit} - ${it.spacer} - ${r.p.texture}`)))].join(' · ')],
    ['Glazing', [...new Set(rects.map(r => (r.p.bars === 'none' ? 'None' : `${r.p.bars[0].toUpperCase()}${r.p.bars.slice(1)} · ${r.p.barStyle}`)))].join(' · ')],
    [isDoorKind(p.kind) ? 'Door handle' : 'Window handle', it.handle], ...(isDoorKind(p.kind) ? [['Hinges', it.hinge] as [string, string]] : []),
    ...(it.letterbox !== 'None' ? [['Letterbox', it.letterbox] as [string, string]] : []), ...(it.vent !== 'None' ? [['Vents', it.vent] as [string, string]] : []),
    ...(it.extras.length || it.custom.some(c => c.onDocs) ? [['Extras', [...it.extras.map(e => EXTRAS.find(x => x.id === e)?.name), ...it.custom.filter(c => c.onDocs).map(c => c.name)].join(', ')] as [string, string]] : []),
  ];
}

export function QuoteSheets({ q, doc }: { q: QB; doc: 'quote' | 'survey' | 'contract' }) {
  const st = useStore();
  const c = st.customers.find(x => x.id === q.customer);
  const owner = st.users.find(u => u.id === q.owner);
  const t = totals(q, st.settings);
  const preview = q.status === 'Draft' && doc === 'quote';
  const designs = q.lines.filter(l => l.type === 'design') as Item[];
  const extraPages = q.lines.filter(l => l.type !== 'design' && (doc === 'survey' ? l.pages.survey : doc === 'contract' ? l.pages.contract : l.pages.quote));
  const chunks: typeof q.lines[] = [];
  for (let i = 0; i < q.lines.length; i += 7) chunks.push(q.lines.slice(i, i + 7));
  const makeovers = doc === 'quote' ? q.makeovers.filter(m => m.onQuote && m.placed.length) : [];
  const cover = doc === 'quote' && st.settings.company.coverPage;
  const title = doc === 'quote' ? 'Quotation' : doc === 'survey' ? 'Surveyor Report' : 'Contract';
  const pages: React.ReactNode[] = [];
  if (cover) pages.push(
    <div className="vstack" style={{ gap: 18, height: '100%' }}>
      <div style={{ borderRadius: 12, overflow: 'hidden', height: 520 }}>{makeovers[0] ? <MakeoverView m={makeovers[0]} q={q} /> : <img src={IMG.house} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
      <h1 style={{ fontSize: 34, letterSpacing: -0.6 }}>Your new windows and doors</h1>
      <span style={{ fontSize: 16, color: 'var(--text-2)' }}>Prepared for <b>{custName(c)}</b> · {q.site.address}, {q.site.postcode}</span>
      <div className="grid-3" style={{ marginTop: 'auto' }}>{[['Quote', qRef(q)], ['Prepared by', `${owner?.name} · ${owner?.phone}`], ['Total inc VAT', gbp(t.final)]].map(([k, v]) => <div key={k} className="vstack" style={{ gap: 2, padding: 12, background: 'var(--tint)', borderRadius: 10 }}><span className="tiny muted">{k}</span><b>{v}</b></div>)}</div>
    </div>,
  );
  if (doc !== 'survey') chunks.forEach((ch, ci) => pages.push(
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 250px', gap: 18, height: '100%' }}>
      <div className="vstack" style={{ gap: 10 }}>
        <b style={{ fontSize: 16 }}>{ci === 0 ? 'Project Summary' : 'Project Summary (continued)'}</b>
        <table className="doc-tbl"><thead><tr><th></th><th>Item</th><th>Quantity</th>{!q.totalOnly && <th style={{ textAlign: 'right' }}>Each inc VAT</th>}{!q.totalOnly && <th style={{ textAlign: 'right' }}>Total inc VAT</th>}</tr></thead><tbody>
          {ch.map((l, i) => { const pr = linePrice(l, st.settings); return (
            <tr key={l.id}><td style={{ width: 70 }}><div style={{ width: 64, height: 54 }}>{l.type === 'design' ? <WindowDrawing item={l} /> : l.type === 'custom' && l.image ? <img src={l.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : null}</div></td>
              <td><b>{ci * 7 + i + 1}. {l.location}</b><div className="tiny muted">{lineName(l, st.settings)}{lineSize(l) ? ` · ${lineSize(l)}` : ''}</div><div className="tiny muted">{l.jobType}</div>{l.type !== 'design' && (l as any).note && <div className="tiny">{(l as any).note}</div>}</td>
              <td>{l.qty}</td>{!q.totalOnly && <td style={{ textAlign: 'right' }}>{gbp((pr.sell / l.qty) * (1 + q.vatPct / 100))}</td>}{!q.totalOnly && <td style={{ textAlign: 'right' }}><b>{gbp(pr.sell * (1 + q.vatPct / 100))}</b></td>}</tr>); })}
        </tbody></table>
        {ci === chunks.length - 1 && q.notes && <div className="small" style={{ padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}><b>Notes</b><div className="t2" style={{ whiteSpace: 'pre-wrap', marginTop: 4 }}>{q.notes}</div></div>}
      </div>
      <div className="vstack" style={{ gap: 12, borderLeft: '1px solid var(--border)', paddingLeft: 16 }}>
        <div className="vstack" style={{ gap: 2 }}><span className="tiny muted">Quotation for</span><b>{custName(c)}</b><span className="tiny">{q.site.address}, {q.site.postcode}</span></div>
        <div className="vstack" style={{ gap: 2 }}><span className="tiny muted">Prepared by</span><b>{owner?.name}</b><span className="tiny">{owner?.email}</span></div>
        <div className="vstack" style={{ gap: 2 }}><span className="tiny muted">Lead time</span><span className="small">{st.settings.company.leadTime}</span></div>
        <div className="vstack" style={{ gap: 2 }}><span className="tiny muted">Guarantee</span><span className="small">{st.settings.company.guarantee}</span></div>
        <div className="vstack" style={{ gap: 2 }}><span className="tiny muted">Payment terms</span><span className="tiny" style={{ lineHeight: 1.45 }}>{q.terms}</span></div>
        <div className="vstack" style={{ gap: 4 }}><span className="tiny muted">Payment schedule</span>{t.stages.map((s, i) => <div key={i} className="between tiny"><span>{s.label} ({s.pct}%)</span><b>{gbp(s.amount)}</b></div>)}</div>
        <div className="vstack" style={{ gap: 4, marginTop: 'auto', padding: 12, background: 'var(--tint)', borderRadius: 10 }}>
          
          {q.adjustShow && q.adjust !== 0 && <div className="between tiny"><span>Adjustment</span><b>{gbp(q.adjust)}</b></div>}
          {q.discountShow && q.discount > 0 && <div className="between tiny"><span>Discount ({q.discount}%)</span><b>−{gbp(t.disc)}</b></div>}
          <div className="between" style={{ marginTop: 4 }}><b>Final price (inc VAT)</b><b style={{ fontSize: 18, color: 'var(--primary-dark)' }}>{gbp(t.final)}</b></div>
          <div className="between tiny"><span>Of which VAT ({q.vatPct}%)</span><b>{gbp(Math.round(t.final - t.final / (1 + q.vatPct / 100)))}</b></div>{q.validUntil && <span className="tiny muted">Valid until {q.validUntil}</span>}
        </div>
      </div>
    </div>,
  ));
  designs.forEach((it, i) => pages.push(
    <div className="vstack" style={{ gap: 12, height: '100%' }}>
      <div className="between"><b style={{ fontSize: 16 }}>Technical detail: {q.lines.indexOf(it) + 1} - {it.location} - {it.jobType}</b><span className="small">Quantity {it.qty}</span></div>
      <div className="grid-2" style={{ gap: 14 }}>
        {(['out', 'in'] as const).map(v => <div key={v} className="vstack" style={{ gap: 6, alignItems: 'center' }}><span className="small b t2">{v === 'out' ? 'Viewed from outside' : 'Viewed from inside'}</span><div style={{ height: 330, width: '100%', background: '#f8faf9', borderRadius: 10 }}><WindowDrawing item={it} view={v} dims={doc !== 'contract'} /></div></div>)}
      </div>
      <b style={{ fontSize: 15 }}>{nameOf(st.settings, productById(it.productId))} · {it.w} × {it.h}mm</b>
      <div className="spec two">{specRows(it, st).map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      {doc === 'survey' && (
        <div className="grid-3" style={{ marginTop: 'auto' }}>{['Measured width', 'Measured height', 'Same as quoted (within 5mm)?'].map(k => <div key={k} className="vstack" style={{ gap: 6 }}><span className="tiny muted">{k}</span><div style={{ height: 34, border: '1px solid var(--border-input)', borderRadius: 6 }} /></div>)}</div>
      )}
      {doc === 'quote' && !q.totalOnly && <div className="between" style={{ marginTop: 'auto', padding: 12, background: 'var(--bg)', borderRadius: 10 }}><span className="small">Price for {it.qty} inc VAT</span><b>{gbp(linePrice(it, st.settings).sell * (1 + q.vatPct / 100))}</b></div>}
    </div>,
  ));
  extraPages.forEach(l => pages.push(
    <div className="vstack" style={{ gap: 12 }}>
      <b style={{ fontSize: 16 }}>{q.lines.indexOf(l) + 1}. {l.location} · {lineName(l, st.settings)}</b>
      {l.type === 'custom' && l.image && <img src={l.image} alt="" style={{ maxHeight: 360, objectFit: 'contain', borderRadius: 10 }} />}
      <div className="spec">{[['Job', l.jobType], ['Quantity', String(l.qty)], ...(l.type === 'custom' ? [['Priced', l.unit]] : []), ['Note', (l as any).note || '—']].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
    </div>,
  ));
  makeovers.forEach(m => pages.push(<div className="vstack" style={{ gap: 12 }}><b style={{ fontSize: 16 }}>How your home will look · {m.name}</b><div style={{ borderRadius: 12, overflow: 'hidden' }}><MakeoverView m={m} q={q} /></div><span className="small muted">A picture to help you imagine the finished job. Colours on screen may look slightly different.</span></div>));
  if (doc === 'contract') pages.push(
    <div className="vstack" style={{ gap: 14 }}>
      <b style={{ fontSize: 16 }}>Agreement</b>
      <p className="small t2" style={{ lineHeight: 1.6 }}>By signing below you agree to buy the items in quote {qRef(q)} for {gbp(t.final)} including VAT, on our terms and conditions. {q.terms} The final survey checks every size before anything is made. You have 14 days to cancel without charge.</p>
      <div className="grid-2" style={{ marginTop: 20 }}>{['Signed for the customer', 'Signed for Jadeite Glazing'].map(k => <div key={k} className="vstack" style={{ gap: 8 }}><span className="tiny muted">{k}</span><div style={{ height: 70, borderBottom: '1px solid var(--text)' }}>{k.includes('customer') && q.signing?.signedBy ? <span style={{ fontFamily: 'cursive', fontSize: 24 }}>{q.signing.signedBy}</span> : null}</div><span className="tiny muted">Date {k.includes('customer') && q.signing?.signedOn ? q.signing.signedOn : ''}</span></div>)}</div>
    </div>,
  );
  if (doc === 'quote' && q.attach.length) pages.push(<div className="vstack" style={{ gap: 10 }}><b style={{ fontSize: 16 }}>Also sent with this quote</b>{q.attach.map(a => st.settings.docs.find(d => d.id === a)).filter(Boolean).map(d => <div key={d!.id} className="hstack small" style={{ gap: 8, padding: 10, border: '1px solid var(--border)', borderRadius: 8 }}><IconFileText size={16} />{d!.name}<span className="muted ml-auto">{d!.size}</span></div>)}</div>);
  return <>{pages.map((p, i) => <Sheet key={i} q={q} page={i + 1} of={pages.length} preview={preview} title={title}>{p}</Sheet>)}</>;
}

export default function Preview() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const q = st.quotes.find(x => x.id === id);
  const [doc, setDoc] = useState<'quote' | 'survey' | 'contract'>((params.get('doc') as any) || 'quote');
  const [email, setEmail] = useState(false), [link, setLink] = useState(false);
  const [lockWhat, setLockWhat] = useState<null | 'download' | 'print'>(null);
  const finish = params.get('finish') === '1';
  useEffect(() => { if (params.get('print') === '1') setTimeout(() => window.print(), 400); }, []);
  if (!q) return <div style={{ padding: 40 }}>Quote not found. <Link className="link" to="/customers">Back</Link></div>;
  const draft = q.status === 'Draft';
  const doLock = (what: string) => draft && st.setQuote(q.id, { status: 'Locked' }, `Quote finished (${what})`);
  const dl = () => (draft ? setLockWhat('download') : toast(`Downloading ${doc === 'quote' ? 'quote' : doc} ${qRef(q)}.pdf`));
  const pr = () => (draft ? setLockWhat('print') : window.print());
  return (
    <div className="viewer">
      <div className="d-top no-print">
        <button className="btn btn-grey btn-sm" onClick={() => nav(`/quotes/${q.id}`)}><IconArrowLeft size={16} />Back to quote</button>
        <div className="vstack" style={{ gap: 1, marginLeft: 6 }}><b style={{ fontSize: 15 }}>{qRef(q)} · {q.name}</b><span className="tiny muted">{custName(st.customers.find(c => c.id === q.customer))}</span></div>
        <span style={{ margin: '0 auto' }}><Seg value={doc} onChange={v => setDoc(v as any)} items={[{ id: 'quote', label: 'Customer Quote' }, { id: 'survey', label: 'Surveyor Report' }, { id: 'contract', label: 'Contract' }]} /></span>
        <button className="btn btn-grey btn-sm" disabled={!q.lines.length} onClick={dl}><IconDownload size={15} />Download PDF</button>
        <button className="btn btn-grey btn-sm" disabled={!q.lines.length} onClick={pr}><IconPrinter size={15} />Print</button>
        {doc === 'quote' && !q.archived && <><button className="btn btn-grey btn-sm" disabled={!q.lines.length} onClick={() => setLink(true)}><IconLink size={15} />Quote link</button><button className="btn btn-primary btn-sm" disabled={!q.lines.length} onClick={() => setEmail(true)}><IconMail size={15} />Email to customer</button></>}
      </div>
      {draft && doc === 'quote' && <div className="alert info small no-print" style={{ margin: '12px auto 0', width: 794 }}><IconEye size={16} /><div><>This is a preview. It won't lock or send the quote. Downloading, emailing or printing locks it.</></div></div>}
      <div className="sheets">{q.lines.length ? <QuoteSheets q={q} doc={doc} /> : <div className="sheet" style={{ display: 'grid', placeItems: 'center' }}>Add items to see the quote.</div>}</div>
      {email && <EmailModal q={q} onClose={() => setEmail(false)} />}
      {link && <LinkModal q={q} onClose={() => setLink(false)} />}
      {lockWhat && <Confirm title="Lock this quote?" body="The quote is locked and can't be changed after this. To change it later, copy the quote." cta={lockWhat === 'download' ? 'Download PDF' : 'Print'} onClose={() => setLockWhat(null)} onYes={() => { doLock(lockWhat === 'download' ? 'downloaded' : 'printed'); if (lockWhat === 'download') toast(`Quote ${qRef(q)} locked · downloading the PDF`); else setTimeout(() => window.print(), 300); }} />}
    </div>
  );
}

/* ---------------- what the customer sees (quote link / email) ---------------- */
export function SignPage() {
  const { id = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const q = st.quotes.find(x => x.id === id);
  const c = q && st.customers.find(x => x.id === q.customer);
  const [agree, setAgree] = useState(false);
  const [name, setName] = useState(c ? custName(c) : '');
  const [drawn, setDrawn] = useState(false);
  const [pdf, setPdf] = useState(false);
  const cv = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  useEffect(() => { if (q && q.signing && !q.signing.opened && !q.signing.cancelled) { st.setQuote(q.id, x => ({ signing: x.signing ? { ...x.signing, opened: nowLabel() } : x.signing }), 'Customer opened the quote'); st.notify({ icon: 'quote', title: `${custName(c)} opened quote ${qRef(q)}`, sub: 'Opened just now', to: `/quotes/${q.id}?tab=docs` }); } }, []);
  if (!q || !c) return <div style={{ padding: 40 }}>This link is not right. Please call us on 01732 793 792.</div>;
  const t = totals(q, st.settings);
  const dead = !q.signing || q.signing.cancelled || q.archived;
  const signed = !!q.signing?.signedOn;
  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const sign = () => {
    st.setQuote(q.id, x => ({ status: 'Signed', signing: { ...(x.signing as any), signedBy: name.trim(), signedOn: nowLabel() } }), `Signed online by ${name.trim()}`);
    st.notify({ icon: 'sign', title: `${custName(c)} signed quote ${qRef(q)}`, sub: `Signed online by ${name.trim()} · ready to order`, to: `/quotes/${q.id}` });
  };
  const designs = q.lines.filter(l => l.type === 'design') as Item[];
  return (
    <div className="signpage">
      <div className="sign-top"><span className="hstack" style={{ gap: 10 }}><img src="images/mark.svg" alt="" style={{ height: 30 }} /><b style={{ fontSize: 18 }}>Jadeite</b><span className="small muted">Glazing</span></span><span className="hstack small t2" style={{ gap: 8, marginLeft: 'auto' }}><IconPhone size={15} />{st.settings.company.phone}</span><button className="btn btn-grey btn-sm no-print" onClick={() => nav(`/quotes/${q.id}?tab=docs`)}>Back to the Quote Builder (demo)</button></div>
      <div className="sign-body">
        {dead ? (
          <div className="card" style={{ alignItems: 'center', textAlign: 'center', padding: 40 }}><IconLock size={32} color="#6b7a78" /><h2>This link no longer works</h2><span className="muted">The quote may have changed. Please call {st.settings.company.phone} and we will send you the latest one.</span></div>
        ) : (
          <>
            <div className="vstack" style={{ gap: 6 }}><span className="tiny muted">Quote {qRef(q)}{q.validUntil ? ` · valid until ${q.validUntil}` : ''}</span><h1 style={{ fontSize: 30, letterSpacing: -0.5 }}>Hello {c.title ? `${c.title} ${c.last}` : c.first}, here is your quote</h1><span className="t2" style={{ fontSize: 15 }}>{q.name} for {q.site.address}. Prepared by {st.users.find(u => u.id === q.owner)?.name}.</span></div>
            {q.makeovers.filter(m => m.onQuote && m.placed.length)[0] && <div style={{ borderRadius: 14, overflow: 'hidden' }}><MakeoverView m={q.makeovers.filter(m => m.onQuote && m.placed.length)[0]} q={q} /></div>}
            <div className="card">
              <b style={{ fontSize: 16 }}>What we will do</b>
              <div className="list">{q.lines.map((l, i) => (
                <div key={l.id} className="hstack" style={{ padding: '12px 0', gap: 14 }}>
                  <div style={{ width: 80, height: 66 }}>{l.type === 'design' ? <WindowDrawing item={l} /> : null}</div>
                  <div className="vstack" style={{ gap: 2, flex: 1 }}><b>{i + 1}. {l.location}</b><span className="small muted">{lineName(l, st.settings)}{lineSize(l) ? ` · ${lineSize(l)}` : ''}{l.type === 'design' ? ` · ${l.finish.frame.out}` : ''}</span></div>
                  <span className="small">×{l.qty}</span>{!q.totalOnly && <b style={{ width: 90, textAlign: 'right' }}>{gbp(linePrice(l, st.settings).sell * (1 + q.vatPct / 100))}</b>}
                </div>))}</div>
              <div className="between" style={{ padding: 14, borderRadius: 10, background: 'var(--tint)' }}><b>Total including VAT</b><b style={{ fontSize: 22, color: 'var(--primary-dark)' }}>{gbp(t.final)}</b></div>
              <div className="grid-3">{t.stages.map((s, i) => <div key={i} className="vstack" style={{ gap: 2, padding: 12, border: '1px solid var(--border)', borderRadius: 10 }}><span className="tiny muted">{s.label}</span><b>{gbp(s.amount)}</b><span className="tiny muted">{s.pct}%</span></div>)}</div>
              <div className="hstack" style={{ gap: 8, flexWrap: 'wrap' }}><button className="btn btn-grey btn-sm" onClick={() => setPdf(true)}><IconFileText size={15} />Read the full quote</button>{q.attach.map(a => st.settings.docs.find(d => d.id === a)).filter(Boolean).map(d => <button key={d!.id} className="btn btn-grey btn-sm" onClick={() => setPdf(true)}><IconFileText size={15} />{d!.name.replace('.pdf', '')}</button>)}</div>
            </div>
            {signed ? (
              <div className="card" style={{ alignItems: 'center', textAlign: 'center', padding: 32 }}><IconCircleCheck size={40} color="#1f9d5b" /><h2>Thank you, it's signed</h2><span className="muted">Signed by {q.signing!.signedBy} on {q.signing!.signedOn}. We will call you about the final survey and your deposit.</span></div>
            ) : (
              <div className="card">
                <b style={{ fontSize: 16 }}>Sign to go ahead</b>
                <Field label="Your full name"><input className="input" value={name} onChange={e => setName(e.target.value)} /></Field>
                <div className="vstack" style={{ gap: 6 }}>
                  <div className="between"><span className="small b t2">Your signature</span><button className="link" onClick={() => { const x = cv.current!.getContext('2d')!; x.clearRect(0, 0, 9999, 9999); setDrawn(false); }}><IconEraser size={14} />Clear</button></div>
                  <canvas ref={cv} width={640} height={160} className="sigpad"
                    onPointerDown={e => { drawing.current = true; const [x, y] = pos(e); const g = cv.current!.getContext('2d')!; g.lineWidth = 2.5; g.lineCap = 'round'; g.strokeStyle = '#0b1f1b'; g.beginPath(); g.moveTo(x, y); }}
                    onPointerMove={e => { if (!drawing.current) return; const [x, y] = pos(e); const g = cv.current!.getContext('2d')!; g.lineTo(x, y); g.stroke(); setDrawn(true); }}
                    onPointerUp={() => { drawing.current = false; }} onPointerLeave={() => { drawing.current = false; }} />
                </div>
                <Check on={agree} onChange={setAgree} label={<span className="small">I have read the quote and the terms and conditions, and I want to go ahead.</span>} />
                <button className="btn btn-primary btn-lg" disabled={!agree || !drawn || !name.trim()} onClick={sign}><IconSignature size={18} />Sign the quote</button>
                <span className="tiny muted hstack" style={{ gap: 6 }}><IconShieldCheck size={14} />You have 14 days to change your mind. Nothing is made until the final survey.</span>
              </div>
            )}
          </>
        )}
      </div>
      {pdf && <div className="overlay" onMouseDown={() => setPdf(false)}><div className="modal" style={{ width: 860 }} onMouseDown={e => e.stopPropagation()}><div className="modal-head"><h3>Quote {qRef(q)}</h3><button className="icon-btn ml-auto" onClick={() => setPdf(false)}>×</button></div><div className="modal-body" style={{ background: '#e9eeec', alignItems: 'center' }}><div style={{ transform: 'scale(.95)', transformOrigin: 'top center' }}><QuoteSheets q={q} doc="quote" /></div></div></div></div>}
      {designs.length === 0 && null}
    </div>
  );
}
export { SUPPLIERS };

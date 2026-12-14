// "Create from parts shop" and "New Custom Item" pages, laid out like Framepoint.
import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { IconChevronRight, IconPhoto, IconInfoCircle } from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import { CustomLine, PartLine, custName, qRef, uid, editable } from '../data/qb';
import { Field, Check, useToast, Empty } from '../components/ui';
import { NumberInput } from '../components/bits';
import { PagesFields } from '../components/Modals';

function Crumbs({ qid, last }: { qid: string; last: string }) {
  const st = useStore();
  const q = st.quotes.find(x => x.id === qid)!;
  const c = st.customers.find(x => x.id === q.customer);
  return <div className="fp-crumb"><Link to="/customers">My customers</Link><IconChevronRight size={14} /><Link to={`/customers/${q.customer}`}>Quotes for {custName(c)}</Link><IconChevronRight size={14} /><Link to={`/quotes/${q.id}`}>{qRef(q)}</Link><IconChevronRight size={14} /><span>{last}</span></div>;
}

export function PartPage() {
  const { qid = '', pid = '', lid } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const q = st.quotes.find(x => x.id === qid);
  const existing = q?.lines.find(l => l.id === lid && l.type === 'part') as PartLine | undefined;
  const part = st.settings.parts.find(p => p.id === (existing?.partId || pid));
  const [l, setL] = useState<PartLine | null>(part ? existing || { id: uid('pl'), type: 'part', partId: part.id, location: '', jobType: st.settings.jobTypes[0].name, qty: 1, price: part.price, note: '', pages: { quote: true, survey: true, contract: true } } : null);
  if (!q || !part || !l) return <div className="card"><Empty icon={<IconInfoCircle size={22} />} title="This item could not be found" action={<Link className="btn btn-primary" to={q ? `/quotes/${q.id}` : '/customers'}>Back</Link>} /></div>;
  const ro = !editable(q);
  const s = (p: Partial<PartLine>) => setL(x => ({ ...x!, ...p }));
  const save = () => { if (existing) st.setLine(q.id, l.id, l); else st.addLine(q.id, l, `${part.name} added from the Parts Shop`); toast(existing ? 'Item updated' : 'Added to Quote'); nav(`/quotes/${q.id}`); };
  return (
    <>
      <Crumbs qid={q.id} last={existing ? part.name : 'Create from parts shop'} />
      <h1 className="fp-h1">{part.name}</h1>
      <div className="card" style={{ maxWidth: 820 }}>
        <fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-2">
            <Field label="Title"><input className="input" value={part.name} disabled /></Field>
            <Field label="Location"><input className="input" value={l.location} onChange={e => s({ location: e.target.value })} placeholder="e.g. Whole job" /></Field>
            <Field label="Job type"><select className="input" value={l.jobType} onChange={e => s({ jobType: e.target.value })}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
            <Field label="Quantity"><select className="input" value={l.qty} onChange={e => s({ qty: +e.target.value })}>{Array.from({ length: 30 }, (_, i) => i + 1).map(n => <option key={n} value={n}>x{n}</option>)}</select></Field>
            <Field label="Selling price ex-VAT" hint={`£${(l.price * l.qty).toFixed(2)} discountable · usual price ${gbp(part.price)}`}><NumberInput value={l.price} onChange={v => s({ price: v })} prefix="£" width={200} /></Field>
          </div>
          {!q.totalOnly && <span className="small muted">Item will be shown on quote PDF as prices are shown itemised</span>}
          <PagesFields pages={l.pages} onChange={pages => s({ pages })} />
          <Field label="Notes" hint="Shown on the quote PDF"><textarea className="input" rows={3} value={l.note} onChange={e => s({ note: e.target.value })} /></Field>
        </fieldset>
        <div className="hstack" style={{ gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-grey" onClick={() => nav(-1)}>Cancel</button>
          {!ro && <button className="btn btn-primary" onClick={save}>{existing ? 'Save' : 'Add to Quote'}</button>}
        </div>
      </div>
    </>
  );
}

export function CustomItemPage() {
  const { qid = '', lid } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const q = st.quotes.find(x => x.id === qid);
  const existing = q?.lines.find(l => l.id === lid && l.type === 'custom') as CustomLine | undefined;
  const [l, setL] = useState<CustomLine>(existing || { id: uid('cl'), type: 'custom', name: '', location: '', jobType: st.settings.jobTypes[0].name, unit: 'Each', qty: 1, cost: 0, price: 0, discountable: true, supplier: '', supplierRef: '', note: '', pages: { quote: true, survey: false, contract: true } });
  if (!q) return <div className="card"><Empty icon={<IconInfoCircle size={22} />} title="Quote not found" action={<Link className="btn btn-primary" to="/customers">Back</Link>} /></div>;
  const ro = !editable(q);
  const s = (p: Partial<CustomLine>) => setL(x => ({ ...x, ...p }));
  const pick = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => s({ image: String(r.result) }); r.readAsDataURL(f); };
  const save = () => { if (existing) st.setLine(q.id, l.id, l); else st.addLine(q.id, l, `Custom item ${l.name} added`); toast(existing ? 'Item updated' : 'Added to Quote'); nav(`/quotes/${q.id}`); };
  return (
    <>
      <Crumbs qid={q.id} last={existing ? l.name : 'New Custom Item'} />
      <h1 className="fp-h1">{existing ? 'Edit Custom Item' : 'New Custom Item'}</h1>
      <div className="card" style={{ maxWidth: 900 }}>
        <fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-2">
            <Field label="Name *"><input className="input" value={l.name} onChange={e => s({ name: e.target.value })} /></Field>
            <Field label="Location"><input className="input" value={l.location} onChange={e => s({ location: e.target.value })} /></Field>
            <Field label="Job type"><select className="input" value={l.jobType} onChange={e => s({ jobType: e.target.value })}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
            <div className="grid-2">
              <Field label="Pricing unit"><select className="input" value={l.unit} onChange={e => s({ unit: e.target.value })}>{['Each', 'Per metre', 'Per square metre', 'Per litre', 'Per kilo'].map(u => <option key={u}>{u}</option>)}</select></Field>
              <Field label="Quantity"><select className="input" value={l.qty} onChange={e => s({ qty: +e.target.value })}>{Array.from({ length: 50 }, (_, i) => i + 1).map(n => <option key={n} value={n}>x{n}</option>)}</select></Field>
            </div>
            <Field label="Cost price ex-VAT"><NumberInput value={l.cost} onChange={v => s({ cost: v })} prefix="£" width={200} /></Field>
            <Field label="Selling price ex-VAT"><NumberInput value={l.price} onChange={v => s({ price: v })} prefix="£" width={200} /></Field>
          </div>
          <Check on={l.discountable} onChange={v => s({ discountable: v })} label="Discountable" />
          <div className="grid-2">
            <Field label="Supplier"><input className="input" value={l.supplier} onChange={e => s({ supplier: e.target.value })} /></Field>
            <Field label="Supplier quote reference"><input className="input" value={l.supplierRef} onChange={e => s({ supplierRef: e.target.value })} /></Field>
            <Field label="Item image">
              <label className="dropzone" style={{ height: 130, display: 'grid', placeItems: 'center', cursor: 'pointer', overflow: 'hidden' }}>
                {l.image ? <img src={l.image} alt="" style={{ maxHeight: 120, maxWidth: '100%' }} /> : <span className="vstack small muted" style={{ alignItems: 'center', gap: 4 }}><IconPhoto size={22} />Upload image</span>}
                <input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} />
              </label>
            </Field>
            <Field label="Notes" hint={`Shown on the quote PDF · ${l.note.length}/500`}><textarea className="input" rows={5} maxLength={500} value={l.note} onChange={e => s({ note: e.target.value })} /></Field>
          </div>
          <PagesFields pages={l.pages} onChange={pages => s({ pages })} />
          <div className="alert info small"><IconInfoCircle size={16} />Custom items are not included in orders to manufacturers.</div>
        </fieldset>
        <div className="hstack" style={{ gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-grey" onClick={() => nav(-1)}>Cancel</button>
          {!ro && <button className="btn btn-primary" disabled={!l.name.trim()} onClick={save}>{existing ? 'Save' : 'Add to quote'}</button>}
        </div>
      </div>
    </>
  );
}

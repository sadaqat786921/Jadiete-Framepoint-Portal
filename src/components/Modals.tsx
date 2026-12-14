import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconSearch, IconUserPlus, IconPhoto, IconInfoCircle } from '@tabler/icons-react';
import { Modal, Field, Check, Avatar, Tag } from './ui';
import { NumberInput } from './bits';
import { useStore, gbp } from '../data/store';
import { Customer, CustomLine, PartLine, Stage, DEFAULT_STAGES, custName, custInitials, uid, productById, newItem, Product } from '../data/qb';

export function CustomerModal({ value, onClose, onSaved }: { value?: Customer; onClose: () => void; onSaved?: (c: Customer) => void }) {
  const st = useStore();
  const [c, setC] = useState<Omit<Customer, 'id' | 'created' | 'archived'>>(value ? { ...value } : { title: '', first: '', last: '', address: '', postcode: '', phone: '', phone2: '', email: '', ref: '', terms: st.settings.terms, stages: st.settings.stages.map(s => ({ ...s })), owner: st.me });
  const [manual, setManual] = useState(!!value);
  const [find, setFind] = useState('');
  const s = (p: Partial<Customer>) => setC(x => ({ ...x, ...p }));
  const nameOk = !!(c.first.trim() || c.last.trim());
  const phoneOk = !c.phone || c.phone.replace(/\D/g, '').length >= 5;
  const total = c.stages.reduce((a, x) => a + x.pct, 0);
  const lookups = [['22 Grove Road, Ilkley', 'LS29 9PH'], ['14 Oak Avenue, Harrogate', 'HG2 7QP'], ['8 Kings Road, Harrogate', 'HG1 5JX'], ['2 The Green, Otley', 'LS21 1HB'], ['51 High Street, Knaresborough', 'HG5 0HB']];
  const found = find.length > 1 ? lookups.filter(([a, p]) => (a + p).toLowerCase().includes(find.toLowerCase())) : [];
  const save = () => {
    if (value) { st.set('customers', cs => cs.map(x => (x.id === value.id ? { ...x, ...c } : x))); onSaved?.({ ...value, ...c }); }
    else { const n = st.addCustomer(c); onSaved?.(n); }
    onClose();
  };
  return (
    <Modal title={value ? `Change details for ${custName(value)}` : 'New customer'} onClose={onClose} width={680}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!nameOk || !phoneOk || total !== 100} onClick={save}>{value ? 'Save changes' : 'Add customer'}</button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 1fr', gap: 12 }}>
        <Field label="Title"><select className="input" value={c.title} onChange={e => s({ title: e.target.value })}>{['', 'Mr', 'Mrs', 'Ms', 'Miss', 'Dr'].map(t => <option key={t}>{t}</option>)}</select></Field>
        <Field label="First name"><input className="input" value={c.first} onChange={e => s({ first: e.target.value })} /></Field>
        <Field label="Last name"><input className="input" value={c.last} onChange={e => s({ last: e.target.value })} /></Field>
      </div>
      {!nameOk && <span className="tiny" style={{ color: 'var(--err)', marginTop: -8 }}>Add a first name or a last name.</span>}
      {!manual ? (
        <Field label="Address" hint="Type part of the address or the postcode.">
          <div className="input-icon"><IconSearch size={16} /><input className="input" value={find} onChange={e => setFind(e.target.value)} placeholder="e.g. HG2 or Oak Avenue" /></div>
          {found.length > 0 && <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 8, marginTop: 6 }}>{found.map(([a, p]) => <button key={a} className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => { s({ address: a, postcode: p }); setManual(true); }}>{a}, {p}</button>)}</div>}
          <button className="link" style={{ marginTop: 6 }} onClick={() => setManual(true)}>Type the address myself</button>
        </Field>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 12 }}>
          <Field label="Address"><input className="input" value={c.address} onChange={e => s({ address: e.target.value })} /></Field>
          <Field label="Postcode"><input className="input" value={c.postcode} onChange={e => s({ postcode: e.target.value.toUpperCase() })} /></Field>
        </div>
      )}
      <div className="grid-2">
        <Field label="Phone"><input className="input" value={c.phone} onChange={e => s({ phone: e.target.value })} style={{ borderColor: phoneOk ? undefined : 'var(--err)' }} /></Field>
        <Field label="Other phone"><input className="input" value={c.phone2} onChange={e => s({ phone2: e.target.value })} /></Field>
        <Field label="Email" hint="Needed to email quotes and get them signed online."><input className="input" type="email" value={c.email} onChange={e => s({ email: e.target.value })} /></Field>
        <Field label="Our reference (optional)"><input className="input" value={c.ref} onChange={e => s({ ref: e.target.value })} /></Field>
      </div>
      {(st.isManager) && <Field label="Salesperson"><select className="input" value={c.owner} onChange={e => s({ owner: e.target.value })}>{st.users.filter(u => u.active).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>}
      <PaymentFields terms={c.terms} stages={c.stages} onChange={(terms, stages) => s({ terms, stages })} />
    </Modal>
  );
}

export function PaymentFields({ terms, stages, onChange }: { terms: string; stages: Stage[]; onChange: (t: string, s: Stage[]) => void }) {
  const st = useStore();
  const total = stages.reduce((a, x) => a + x.pct, 0);
  return (
    <div className="vstack" style={{ gap: 10 }}>
      <Field label="Payment terms (shown on the quote)" hint={`${700 - terms.length} characters left`}><textarea className="input" rows={2} maxLength={700} value={terms} onChange={e => onChange(e.target.value, stages)} /></Field>
      <div className="between"><span className="small b t2">Stage payments</span><button className="link" onClick={() => onChange(st.settings.terms, st.settings.stages.map(s => ({ ...s })))}>Reset to our usual terms</button></div>
      {stages.map((s, i) => (
        <div key={i} className="hstack" style={{ gap: 8 }}>
          <input className="input" value={s.label} onChange={e => onChange(terms, stages.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} style={{ flex: 1 }} />
          <NumberInput value={s.pct} max={100} onChange={v => onChange(terms, stages.map((x, j) => (j === i ? { ...x, pct: v } : x)))} suffix="%" width={100} />
          <button className="btn btn-ghost btn-xs" disabled={stages.length < 2} onClick={() => onChange(terms, stages.filter((_, j) => j !== i))}>Remove</button>
        </div>
      ))}
      <div className="between small"><button className="link" onClick={() => onChange(terms, [...stages, { label: 'Another stage', pct: 0 }])}>+ Add a stage</button><span style={{ color: total === 100 ? 'var(--ok)' : 'var(--err)', fontWeight: 600 }}>Total {total}%{total !== 100 ? ' · must be 100%' : ''}</span></div>
    </div>
  );
}

export function NewQuoteModal({ onClose, customerId }: { onClose: () => void; customerId?: string }) {
  const st = useStore();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [pick, setPick] = useState(customerId || '');
  const [name, setName] = useState('');
  const [newCust, setNewCust] = useState(false);
  const list = st.visibleCustomers.filter(c => !c.archived && (custName(c) + c.postcode + c.address).toLowerCase().includes(q.toLowerCase()));
  const go = () => { const qb = st.newQuote(pick, name.trim() || 'New quote'); onClose(); nav(`/quotes/${qb.id}/add`); };
  return (
    <>
      <Modal title="Start a new quote" sub="Choose the customer, then pick the first product." onClose={onClose} width={620}
        footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!pick} onClick={go}>Start the quote</button></>}>
        <Field label="Name of the quote (optional)"><input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Front windows and door" /></Field>
        <div className="between"><span className="small b t2">Customer</span><button className="btn btn-grey btn-xs" onClick={() => setNewCust(true)}><IconUserPlus size={14} />New customer</button></div>
        <div className="input-icon"><IconSearch size={16} /><input className="input" placeholder="Search name, address or postcode" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 10, maxHeight: 300, overflowY: 'auto' }}>
          {list.map(c => (
            <button key={c.id} className="hstack" onClick={() => setPick(c.id)} style={{ width: '100%', border: 0, gap: 12, padding: '10px 12px', textAlign: 'left', background: pick === c.id ? 'var(--tint)' : '#fff' }}>
              <Avatar i={custInitials(c)} size={34} /><div className="vstack" style={{ gap: 1, flex: 1 }}><b>{custName(c)}</b><span className="tiny muted">{c.address} · {c.postcode}</span></div>
              {pick === c.id && <Tag tone="jade">Chosen</Tag>}
            </button>
          ))}
          {list.length === 0 && <div className="small muted" style={{ padding: 14 }}>No customer matches. Add a new customer.</div>}
        </div>
      </Modal>
      {newCust && <CustomerModal onClose={() => setNewCust(false)} onSaved={c => setPick(c.id)} />}
    </>
  );
}

export function NewItemModal({ product, onClose, onCreate }: { product: Product; onClose: () => void; onCreate: (location: string, jobType: string) => void }) {
  const st = useStore();
  const [loc, setLoc] = useState('');
  const [jt, setJt] = useState(st.settings.jobTypes[0].name);
  const rooms = ['Lounge', 'Kitchen', 'Bedroom 1', 'Bedroom 2', 'Bathroom', 'Landing', 'Front door', 'Back door', 'Garden room'];
  return (
    <Modal title={product.name} sub="Where does it go, and what is the job?" onClose={onClose} width={520}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!loc.trim()} onClick={() => onCreate(loc.trim(), jt)}>Start drawing</button></>}>
      <Field label="Job"><select className="input" value={jt} onChange={e => setJt(e.target.value)}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
      <Field label="Location in the house"><input className="input" autoFocus value={loc} onChange={e => setLoc(e.target.value)} placeholder="e.g. Kitchen" /></Field>
      <div className="hstack" style={{ gap: 6, flexWrap: 'wrap' }}>{rooms.map(r => <button key={r} className={`chip ${loc === r ? 'on' : ''}`} onClick={() => setLoc(r)}>{r}</button>)}</div>
    </Modal>
  );
}

export function PartModal({ value, partId, onClose, onSave }: { value?: PartLine; partId: string; onClose: () => void; onSave: (l: PartLine) => void }) {
  const st = useStore();
  const part = st.settings.parts.find(p => p.id === partId)!;
  const [l, setL] = useState<PartLine>(value || { id: uid('pl'), type: 'part', partId, location: '', jobType: st.settings.jobTypes[0].name, qty: 1, price: part.price, note: '', pages: { quote: true, survey: true, contract: true } });
  const s = (p: Partial<PartLine>) => setL(x => ({ ...x, ...p }));
  return (
    <Modal title={part.name} sub={`${part.group} · ${part.unit}`} onClose={onClose} width={560} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => onSave(l)}>{value ? 'Save' : 'Add to quote'}</button></>}>
      <div className="grid-2">
        <Field label="Location"><input className="input" value={l.location} onChange={e => s({ location: e.target.value })} placeholder="e.g. Whole job" /></Field>
        <Field label="Job"><select className="input" value={l.jobType} onChange={e => s({ jobType: e.target.value })}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
        <Field label={`How many (${part.unit.toLowerCase()})`}><NumberInput value={l.qty} min={1} onChange={v => s({ qty: v })} width={160} /></Field>
        <Field label="Selling price each (ex VAT)" hint={`Usual price ${gbp(part.price)} · can be discounted`}><NumberInput value={l.price} onChange={v => s({ price: v })} prefix="£" width={160} /></Field>
      </div>
      <Field label="Note (shown on the quote)"><textarea className="input" rows={2} value={l.note} onChange={e => s({ note: e.target.value })} /></Field>
      <PagesFields pages={l.pages} onChange={pages => s({ pages })} />
    </Modal>
  );
}
function PagesFields({ pages, onChange }: { pages: PartLine['pages']; onChange: (p: PartLine['pages']) => void }) {
  return (
    <div className="vstack" style={{ gap: 8 }}><span className="small b t2">Give it its own page in</span>
      <div className="hstack" style={{ gap: 20 }}>
        <Check on={pages.quote} onChange={v => onChange({ ...pages, quote: v })} label="The quote" />
        <Check on={pages.survey} onChange={v => onChange({ ...pages, survey: v })} label="The surveyor's report" />
        <Check on={pages.contract} onChange={v => onChange({ ...pages, contract: v })} label="The contract" />
      </div>
    </div>
  );
}

export function CustomItemModal({ value, onClose, onSave }: { value?: CustomLine; onClose: () => void; onSave: (l: CustomLine) => void }) {
  const st = useStore();
  const [l, setL] = useState<CustomLine>(value || { id: uid('cl'), type: 'custom', name: '', location: '', jobType: st.settings.jobTypes[0].name, unit: 'Each', qty: 1, cost: 0, price: 0, discountable: true, supplier: '', supplierRef: '', note: '', pages: { quote: true, survey: false, contract: true } });
  const s = (p: Partial<CustomLine>) => setL(x => ({ ...x, ...p }));
  const pick = (f?: File) => { if (!f) return; const r = new FileReader(); r.onload = () => s({ image: String(r.result) }); r.readAsDataURL(f); };
  return (
    <Modal title={value ? 'Change custom item' : 'New custom item'} sub="For anything not in the product list, like a roof lantern or a bespoke door." onClose={onClose} width={720}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!l.name.trim()} onClick={() => onSave(l)}>{value ? 'Save' : 'Add to quote'}</button></>}>
      <div className="grid-2">
        <Field label="Name"><input className="input" value={l.name} onChange={e => s({ name: e.target.value })} /></Field>
        <Field label="Location"><input className="input" value={l.location} onChange={e => s({ location: e.target.value })} /></Field>
        <Field label="Job"><select className="input" value={l.jobType} onChange={e => s({ jobType: e.target.value })}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
        <div className="hstack" style={{ gap: 10 }}>
          <Field label="Priced"><select className="input" value={l.unit} onChange={e => s({ unit: e.target.value })}>{['Each', 'Per metre', 'Per square metre', 'Per litre', 'Per kilo'].map(u => <option key={u}>{u}</option>)}</select></Field>
          <Field label="How many"><NumberInput value={l.qty} min={1} onChange={v => s({ qty: v })} width={110} /></Field>
        </div>
        <Field label="Cost price each (ex VAT)"><NumberInput value={l.cost} onChange={v => s({ cost: v })} prefix="£" width={180} /></Field>
        <Field label="Selling price each (ex VAT)" hint={l.cost && l.price ? `Margin ${Math.round(((l.price - l.cost) / l.price) * 100)}%` : undefined}><NumberInput value={l.price} onChange={v => s({ price: v })} prefix="£" width={180} /></Field>
        <Field label="Supplier"><input className="input" value={l.supplier} onChange={e => s({ supplier: e.target.value })} /></Field>
        <Field label="Supplier quote number"><input className="input" value={l.supplierRef} onChange={e => s({ supplierRef: e.target.value })} /></Field>
      </div>
      <Check on={l.discountable} onChange={v => s({ discountable: v })} label="Can be discounted" />
      <div className="grid-2">
        <Field label="Picture">
          <label className="dropzone" style={{ height: 120, display: 'grid', placeItems: 'center', cursor: 'pointer', overflow: 'hidden' }}>
            {l.image ? <img src={l.image} alt="" style={{ maxHeight: 110, maxWidth: '100%' }} /> : <span className="vstack small muted" style={{ alignItems: 'center', gap: 4 }}><IconPhoto size={22} />Upload a picture</span>}
            <input type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} />
          </label>
        </Field>
        <Field label="Note (shown on the quote)" hint={`${500 - l.note.length} characters left`}><textarea className="input" rows={5} maxLength={500} value={l.note} onChange={e => s({ note: e.target.value })} /></Field>
      </div>
      <PagesFields pages={l.pages} onChange={pages => s({ pages })} />
      <div className="alert info small"><IconInfoCircle size={16} />Custom items are not sent in supplier orders. Order them from the supplier yourself.</div>
    </Modal>
  );
}

export const useCreateItem = () => {
  const st = useStore();
  const nav = useNavigate();
  return (qid: string, productId: string, location: string, jobType: string) => {
    const it = newItem(productId, location, jobType);
    st.addLine(qid, it, `${productById(productId).name} added (${location})`);
    nav(`/quotes/${qid}/item/${it.id}`);
  };
};
export { DEFAULT_STAGES };
export const useCustomerOptions = () => { const st = useStore(); return useMemo(() => st.visibleCustomers.filter(c => !c.archived), [st.visibleCustomers]); };

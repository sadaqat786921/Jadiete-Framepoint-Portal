import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconSearch, IconUserPlus, IconPhoto, IconInfoCircle } from '@tabler/icons-react';
import { Modal, Field, Check, Avatar, Tag } from './ui';
import { NumberInput } from './bits';
import { useStore, gbp } from '../data/store';
import { Customer, CustomLine, PartLine, Stage, DEFAULT_STAGES, COUPLED_TYPES, custName, custInitials, uid, productById, newItem, Product } from '../data/qb';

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
    <Modal title={value ? `Update customer details for ${custName(value)}` : 'Create new customer'} onClose={onClose} width={680}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!nameOk || !phoneOk || total !== 100} onClick={save}>Save</button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 1fr', gap: 12 }}>
        <Field label="Title"><select className="input" value={c.title} onChange={e => s({ title: e.target.value })}>{['', 'Mr', 'Mrs', 'Ms', 'Miss', 'Dr'].map(t => <option key={t}>{t}</option>)}</select></Field>
        <Field label="First name"><input className="input" value={c.first} onChange={e => s({ first: e.target.value })} /></Field>
        <Field label="Last name"><input className="input" value={c.last} onChange={e => s({ last: e.target.value })} /></Field>
      </div>
      {!nameOk && <span className="tiny" style={{ color: 'var(--err)', marginTop: -8 }}>First name or last name is required</span>}
      {!manual ? (
        <Field label="Address" hint="Type to search by postcode or address.">
          <div className="input-icon"><IconSearch size={16} /><input className="input" value={find} onChange={e => setFind(e.target.value)} placeholder="Start typing an address or postcode" /></div>
          {found.length > 0 && <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 8, marginTop: 6 }}>{found.map(([a, p]) => <button key={a} className="nav-item" style={{ width: '100%', border: 0, background: 'none' }} onClick={() => { s({ address: a, postcode: p }); setManual(true); }}>{a}, {p}</button>)}</div>}
          <button className="link" style={{ marginTop: 6 }} onClick={() => setManual(true)}>Enter address manually</button>
        </Field>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 160px', gap: 12 }}>
          <Field label="Address"><input className="input" value={c.address} onChange={e => s({ address: e.target.value })} /></Field>
          <Field label="Postcode"><input className="input" value={c.postcode} onChange={e => s({ postcode: e.target.value.toUpperCase() })} /></Field>
        </div>
      )}
      <div className="grid-2">
        <Field label="Phone"><input className="input" value={c.phone} onChange={e => s({ phone: e.target.value })} style={{ borderColor: phoneOk ? undefined : 'var(--err)' }} /></Field>
        <Field label="Alternate phone"><input className="input" value={c.phone2} onChange={e => s({ phone2: e.target.value })} /></Field>
        <Field label="Email"><input className="input" type="email" value={c.email} onChange={e => s({ email: e.target.value })} /></Field>
        <Field label="Internal customer reference"><input className="input" value={c.ref} onChange={e => s({ ref: e.target.value })} /></Field>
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
    <div className="vstack" style={{ gap: 12 }}>
      <Field label="Payment terms *" hint={`${terms.length}/700`}><textarea className="input" rows={3} maxLength={700} value={terms} onChange={e => onChange(e.target.value, stages)} /></Field>
      <button className="link" style={{ alignSelf: 'flex-start', marginTop: -6 }} onClick={() => onChange(st.settings.terms, st.settings.stages.map(s => ({ ...s })))}>Reset to default</button>
      <span className="small b t2">Stage payments</span>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${stages.length}, 1fr)`, gap: 10 }}>
        {stages.map((s, i) => <Field key={i} label={s.label}><NumberInput value={s.pct} max={100} onChange={v => onChange(terms, stages.map((x, j) => (j === i ? { ...x, pct: v } : x)))} suffix="%" width={150} /></Field>)}
      </div>
      <span className="small" style={{ color: total === 100 ? 'var(--ok)' : 'var(--err)', fontWeight: 600 }}>Total {total}%{total !== 100 ? ' · must add up to 100%' : ''}</span>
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

export function NewItemModal({ product, onClose, onCreate }: { product: Product; onClose: () => void; onCreate: (location: string, jobType: string, coupled?: { type: string; facets: number }) => void }) {
  const st = useStore();
  const [loc, setLoc] = useState('');
  const [jt, setJt] = useState(st.settings.jobTypes[0].name);
  const [ctype, setCtype] = useState('');
  const [facets, setFacets] = useState('');
  const coupled = product.kind === 'coupled';
  const nf = parseInt(facets, 10);
  const facetsOk = !coupled || (nf >= 1 && nf <= 8);
  return (
    <Modal title={coupled ? `${product.range} Coupled Items` : product.name} sub={coupled ? product.name : product.range} onClose={onClose} width={coupled ? 700 : 520}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!loc.trim() || (coupled && (!ctype || !facetsOk))} onClick={() => onCreate(loc.trim(), jt, coupled ? { type: ctype, facets: nf } : undefined)}>Save</button></>}>
      {coupled ? (
        <div className="grid-2">
          <Field label="Coupled Items Type"><select className="input" value={ctype} onChange={e => setCtype(e.target.value)}><option value="">Please select...</option>{COUPLED_TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
          <Field label="Number of Facets" hint={facets && !facetsOk ? 'Enter a number from 1 to 8' : undefined}><input className="input" type="number" min={1} max={8} placeholder="1 to 8" value={facets} onChange={e => setFacets(e.target.value)} /></Field>
          <Field label="Job Type"><select className="input" value={jt} onChange={e => setJt(e.target.value)}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
          <Field label="Location"><input className="input" value={loc} onChange={e => setLoc(e.target.value)} /></Field>
        </div>
      ) : (
        <>
          <Field label="Job type"><select className="input" value={jt} onChange={e => setJt(e.target.value)}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
          <Field label="Location"><input className="input" autoFocus value={loc} onChange={e => setLoc(e.target.value)} placeholder="e.g. Kitchen" /></Field>
        </>
      )}
    </Modal>
  );
}

export function PagesFields({ pages, onChange }: { pages: PartLine['pages']; onChange: (p: PartLine['pages']) => void }) {
  return (
    <div className="vstack" style={{ gap: 8 }}><span className="small b t2">Show as dedicated page in documents</span>
      <div className="hstack" style={{ gap: 20 }}>
        <Check on={pages.quote} onChange={v => onChange({ ...pages, quote: v })} label="Quotes" />
        <Check on={pages.survey} onChange={v => onChange({ ...pages, survey: v })} label="Surveyor Report" />
        <Check on={pages.contract} onChange={v => onChange({ ...pages, contract: v })} label="Contract" />
      </div>
    </div>
  );
}

export const useCreateItem = () => {
  const st = useStore();
  const nav = useNavigate();
  return (qid: string, productId: string, location: string, jobType: string, coupled?: { type: string; facets: number }) => {
    const it = newItem(productId, location, jobType);
    if (coupled) it.coupled = coupled;
    st.addLine(qid, it, `${productById(productId).name} added (${location})`);
    nav(`/quotes/${qid}/item/${it.id}`);
  };
};
export { DEFAULT_STAGES };
export const useCustomerOptions = () => { const st = useStore(); return useMemo(() => st.visibleCustomers.filter(c => !c.archived), [st.visibleCustomers]); };

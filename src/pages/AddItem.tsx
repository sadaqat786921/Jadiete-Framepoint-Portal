// Choose a product to add to the quote (windows, doors, extras or a custom item).
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { IconArrowLeft, IconSearch, IconPlus, IconTool, IconLock } from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import { RANGES, Range, PRODUCTS, Product, custName, qRef, editable, nameOf } from '../data/qb';
import { NewItemModal, PartModal, CustomItemModal, useCreateItem } from '../components/Modals';
import { Tag, useToast, Empty } from '../components/ui';
import { IMG } from '../components/bits';

export default function AddItem() {
  const { qid = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const create = useCreateItem();
  const q = st.quotes.find(x => x.id === qid);
  const ranges = RANGES.filter(r => st.settings.rangeOn[r]);
  const [range, setRange] = useState<Range>(ranges[0] || 'PVCu');
  const [find, setFind] = useState('');
  const [prod, setProd] = useState<Product | null>(null);
  const [part, setPart] = useState<string | null>(null);
  const [custom, setCustom] = useState(false);
  if (!q) return <div style={{ padding: 40 }}>Quote not found. <Link className="link" to="/quotes">Back to quotes</Link></div>;
  const c = st.customers.find(x => x.id === q.customer);
  if (!editable(q)) return (
    <div className="designer"><div className="d-top"><button className="btn btn-grey btn-sm" onClick={() => nav(`/quotes/${q.id}`)}><IconArrowLeft size={16} />Back to quote</button></div>
      <div style={{ padding: 40 }}><Empty icon={<IconLock size={22} />} title="This quote is finished" sub="Make a new version from the quote page to add items." action={<button className="btn btn-primary" onClick={() => nav(`/quotes/${q.id}`)}>Open the quote</button>} /></div></div>
  );
  const products = PRODUCTS.filter(p => p.range === range && st.settings.productOn[p.id] !== false && (nameOf(st.settings, p) + p.supplier).toLowerCase().includes(find.toLowerCase()));
  const parts = st.settings.parts.filter(p => p.name.toLowerCase().includes(find.toLowerCase()));
  const groups = [...new Set(parts.map(p => p.group))];
  return (
    <div className="designer">
      <div className="d-top">
        <button className="btn btn-grey btn-sm" onClick={() => nav(`/quotes/${q.id}`)}><IconArrowLeft size={16} />Back to quote</button>
        <div className="vstack" style={{ gap: 1, marginLeft: 6 }}><b style={{ fontSize: 16 }}>Add a product</b><span className="tiny muted">{custName(c)} · quote {qRef(q)} · {q.lines.length} item{q.lines.length === 1 ? '' : 's'} so far</span></div>
        <div className="input-icon ml-auto" style={{ width: 280 }}><IconSearch size={16} /><input className="input" style={{ height: 36 }} placeholder="Search products" value={find} onChange={e => setFind(e.target.value)} /></div>
        <button className="btn btn-outline btn-sm" onClick={() => setCustom(true)}><IconPlus size={16} />Custom item</button>
      </div>
      <div style={{ padding: '18px 24px 0', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {ranges.map(r => <button key={r} className={`chip ${range === r ? 'on' : ''}`} onClick={() => setRange(r)}>{r}<span className="n">{r === 'Extras' ? st.settings.parts.length : PRODUCTS.filter(p => p.range === r && st.settings.productOn[p.id] !== false).length}</span></button>)}
      </div>
      <div style={{ padding: 24, overflowY: 'auto', flex: 1 }}>
        {range !== 'Extras' ? (
          <div className="grid-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
            {products.map(p => (
              <button key={p.id} className="card prod-card" onClick={() => setProd(p)}>
                <div className="prod-img"><img src={IMG[p.photo]} alt="" /><span className="glass-pill" style={{ position: 'absolute', left: 10, top: 10, background: 'rgba(11,31,27,.6)' }}>{p.supplier}</span></div>
                <div className="vstack" style={{ gap: 4, padding: '12px 14px 14px', textAlign: 'left' }}>
                  <b style={{ fontSize: 14 }}>{nameOf(st.settings, p)}</b><span className="small muted" style={{ lineHeight: 1.4 }}>{p.blurb}</span>
                  <span className="hstack" style={{ gap: 6, marginTop: 4 }}><Tag tone="jade">{p.kind === 'window' ? 'Window' : p.kind === 'coupled' ? 'Bay or coupled' : p.kind === 'bifold' ? 'Bi-fold' : p.kind === 'patio' ? 'Sliding door' : 'Door'}</Tag><span className="tiny muted">{p.perM2 ? `from ${gbp(Math.round(p.base + p.perM2 * 0.6))}` : `from ${gbp(p.base)}`} cost</span></span>
                </div>
              </button>
            ))}
            {products.length === 0 && <Empty icon={<IconSearch size={22} />} title="No product matches" sub="Try another range or search word." />}
          </div>
        ) : (
          <div className="vstack" style={{ gap: 20 }}>
            {groups.map(g => (
              <div key={g} className="vstack" style={{ gap: 10 }}>
                <b className="t2">{g}</b>
                <div className="grid-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                  {parts.filter(p => p.group === g).map(p => (
                    <button key={p.id} className="card hstack" style={{ flexDirection: 'row', padding: 14, gap: 12, textAlign: 'left', cursor: 'pointer' }} onClick={() => setPart(p.id)}>
                      <span className="tile" style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--tint)', color: 'var(--primary-dark)' }}><IconTool size={19} /></span>
                      <span className="vstack" style={{ gap: 2 }}><b>{p.name}</b><span className="tiny muted">{gbp(p.price)} · {p.unit.toLowerCase()}</span></span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {prod && <NewItemModal product={prod} onClose={() => setProd(null)} onCreate={(loc, jt) => { setProd(null); create(q.id, prod.id, loc, jt); }} />}
      {part && <PartModal partId={part} onClose={() => setPart(null)} onSave={l => { st.addLine(q.id, l, `${st.settings.parts.find(p => p.id === part)?.name} added`); toast('Added to the quote'); nav(`/quotes/${q.id}`); }} />}
      {custom && <CustomItemModal onClose={() => setCustom(false)} onSave={l => { st.addLine(q.id, l, `Custom item ${l.name} added`); toast('Custom item added'); nav(`/quotes/${q.id}`); }} />}
    </div>
  );
}

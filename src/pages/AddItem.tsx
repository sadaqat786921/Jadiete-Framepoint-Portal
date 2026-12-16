// "Add a new product" (the showroom): ranges as tabs, then the Parts Shop, laid out like Framepoint.
import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { IconX, IconSearch, IconChevronRight } from '@tabler/icons-react';
import { useStore } from '../data/store';
import { PRODUCTS, RANGES, PART_GROUPS, custName, qRef, nameOf, editable, Product } from '../data/qb';
import { IMG } from '../components/bits';
import { NewItemModal, useCreateItem } from '../components/Modals';
import { Empty } from '../components/ui';

export default function AddItem() {
  const { qid = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const create = useCreateItem();
  const q = st.quotes.find(x => x.id === qid);
  const ranges = RANGES.filter(r => st.settings.rangeOn[r] !== false);
  const [tab, setTab] = useState<string>(ranges[0] || 'Parts Shop');
  const [find, setFind] = useState('');
  const [pick, setPick] = useState<Product | null>(null);
  if (!q) return <div style={{ padding: 40 }}>Quote not found. <Link className="link" to="/customers">Back</Link></div>;
  if (!editable(q)) return <div style={{ padding: 40 }}>This quote is locked. <Link className="link" to={`/quotes/${q.id}`}>Back to the quote</Link></div>;
  const c = st.customers.find(x => x.id === q.customer);
  const products = PRODUCTS.filter(p => p.range === tab && st.settings.productOn[p.id] !== false && nameOf(st.settings, p).toLowerCase().includes(find.toLowerCase()));
  const parts = st.settings.parts.filter(p => p.name.toLowerCase().includes(find.toLowerCase()));
  return (
    <div className="showroom">
      <div className="sr-top">
        <img src="images/mark.svg" alt="" style={{ width: 28, height: 28 }} />
        <div className="vstack" style={{ gap: 1 }}><b style={{ fontSize: 17 }}>Add a new product</b><span className="tiny muted">{custName(c)} · {qRef(q)}</span></div>
        <div className="input-icon ml-auto" style={{ width: 280 }}><IconSearch size={16} /><input className="input" placeholder="Search products" value={find} onChange={e => setFind(e.target.value)} /></div>
        <button className="fp-iconbtn" title="Close" onClick={() => nav(`/quotes/${q.id}`)}><IconX size={18} /></button>
      </div>
      <div className="fp-tabs" style={{ padding: '0 28px', background: '#fff' }}>
        {[...ranges, 'Parts Shop'].map(r => <button key={r} className={tab === r ? 'on' : ''} onClick={() => setTab(r)}>{r}</button>)}
      </div>
      <div className="sr-body">
        {tab !== 'Parts Shop' ? (
          <div className="sr-grid">
            {products.map(p => (
              <button key={p.id} className="card prod-card" onClick={() => setPick(p)}>
                <img src={p.img || IMG[p.photo]} alt="" />
                <div className="vstack" style={{ gap: 2, padding: '12px 14px', textAlign: 'left' }}><span className="tiny muted" style={{ textTransform: 'uppercase', letterSpacing: '.5px' }}>{p.range}</span><b>{nameOf(st.settings, p)}</b></div>
              </button>
            ))}
            {products.length === 0 && <Empty icon={<IconSearch size={22} />} title="No products found" />}
          </div>
        ) : (
          <div className="vstack" style={{ gap: 22 }}>
            {PART_GROUPS.map(g => { const list = parts.filter(p => p.group === g); if (!list.length) return null; return (
              <div key={g} className="vstack" style={{ gap: 10 }}>
                <b style={{ fontSize: 14 }}>{g}</b>
                <div className="sr-grid">
                  {list.map(p => (
                    <button key={p.id} className="fp-row" style={{ cursor: 'pointer', textAlign: 'left' }} onClick={() => nav(`/quotes/${q.id}/parts-shop/${p.id}`)}>
                      <div className="vstack" style={{ gap: 2, flex: 1 }}><b>{p.name}</b><span className="tiny muted">{p.unit}</span></div><IconChevronRight size={17} color="#6b7a78" />
                    </button>
                  ))}
                </div>
              </div>); })}
            {parts.length === 0 && <Empty icon={<IconSearch size={22} />} title="No parts found" />}
          </div>
        )}
      </div>
      {pick && <NewItemModal product={pick} onClose={() => setPick(null)} onCreate={(loc, jt, cp) => create(q.id, pick.id, loc, jt, cp)} />}
    </div>
  );
}

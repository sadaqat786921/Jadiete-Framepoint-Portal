// Visualiser: place the quote's windows and doors on a photo of the home.
import React, { useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { IconArrowLeft, IconCheck, IconPlus, IconTrash, IconWand, IconInfoCircle, IconArrowsMove } from '@tabler/icons-react';
import { useStore, nowLabel } from '../data/store';
import { Item, Makeover, qRef, custName, uid, productById } from '../data/qb';
import { WindowDrawing } from '../components/Drawing';
import { MakeoverView } from '../components/Makeover';
import { Switch, useToast, Tag } from '../components/ui';

export default function Visualiser() {
  const { qid = '', mid = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const q = st.quotes.find(x => x.id === qid);
  const m = q?.makeovers.find(x => x.id === mid);
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<null | { id: string; sx: number; sy: number; x: number; y: number }>(null);
  if (!q || !m) return <div style={{ padding: 40 }}>Picture not found. <Link className="link" to={q ? `/quotes/${q.id}?tab=visualiser` : '/quotes'}>Back</Link></div>;
  const items = (q.lines.filter(l => l.type === 'design' && (l as Item).drawn) as Item[]);
  const upd = (patch: Partial<Makeover> | ((mm: Makeover) => Partial<Makeover>), what?: string) => st.setQuote(q.id, x => ({ makeovers: x.makeovers.map(y => (y.id === m.id ? { ...y, ...(typeof patch === 'function' ? patch(y) : patch) } : y)) }), what);
  const cur = m.placed.find(p => p.id === sel);
  const place = (it: Item) => { const id = uid('pp'); upd(mm => ({ placed: [...mm.placed, { id, itemId: it.id, x: 30 + (mm.placed.length % 3) * 12, y: 30, w: Math.min(30, Math.max(8, it.w / 90)) }] })); setSel(id); };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const dx = ((e.clientX - drag.current.sx) / r.width) * 100, dy = ((e.clientY - drag.current.sy) / r.height) * 100;
    const { id, x, y } = drag.current;
    upd(mm => ({ placed: mm.placed.map(p => (p.id === id ? { ...p, x: Math.max(-5, Math.min(95, x + dx)), y: Math.max(-5, Math.min(95, y + dy)) } : p)) }));
  };
  const real = () => { setBusy(true); setTimeout(() => { upd({ real: !m.real }, m.real ? 'Picture set back to plain' : 'Picture made to look real'); setBusy(false); toast(m.real ? 'Back to the plain picture' : 'Light and shadows added to make it look real'); }, 900); };
  return (
    <div className="designer">
      <div className="d-top">
        <button className="btn btn-grey btn-sm" onClick={() => nav(`/quotes/${q.id}?tab=visualiser`)}><IconArrowLeft size={16} />Back to quote</button>
        <input className="input" style={{ width: 240, height: 36, marginLeft: 6 }} value={m.name} onChange={e => upd({ name: e.target.value })} />
        <span className="tiny muted">{custName(st.customers.find(c => c.id === q.customer))} · {qRef(q)}</span>
        <span className="hstack small" style={{ gap: 8, marginLeft: 'auto' }}><Switch on={m.onQuote} onChange={v => upd({ onQuote: v })} />Put it in the quote</span>
        <button className="btn btn-outline btn-sm" disabled={busy || !m.placed.length} onClick={real}><IconWand size={16} />{busy ? 'Working…' : m.real ? 'Plain picture' : 'Make it look real'}</button>
        <button className="btn btn-primary btn-sm" onClick={() => { upd({ saved: nowLabel() }, `Picture “${m.name}” saved`); toast('Picture saved'); nav(`/quotes/${q.id}?tab=visualiser`); }}><IconCheck size={16} />Save picture</button>
      </div>
      <div className="d-body">
        <aside className="d-panel" style={{ order: 0, width: 320 }}>
          <div className="vstack" style={{ gap: 3 }}><b style={{ fontSize: 15.5 }}>Items in this quote</b><span className="small muted">Press Place, then drag it over the opening on the photo.</span></div>
          <div className="vstack" style={{ gap: 8 }}>
            {items.map(it => (
              <div key={it.id} className="hstack" style={{ gap: 10, padding: 8, border: '1px solid var(--border)', borderRadius: 10 }}>
                <span style={{ width: 54, height: 46 }}><WindowDrawing item={it} /></span>
                <div className="vstack" style={{ gap: 1, flex: 1, minWidth: 0 }}><b className="small">{it.location}</b><span className="tiny muted">{productById(it.productId).name}</span></div>
                <button className="btn btn-dark btn-xs" onClick={() => place(it)}><IconPlus size={13} />Place</button>
              </div>
            ))}
          </div>
          {cur ? (
            <div className="vstack" style={{ gap: 10, padding: 12, background: 'var(--tint)', borderRadius: 10 }}>
              <b className="small">{(q.lines.find(l => l.id === cur.itemId) as Item)?.location} on the photo</b>
              <span className="small t2">Size on the photo</span>
              <input type="range" min={3} max={80} step={0.5} value={cur.w} onChange={e => upd(mm => ({ placed: mm.placed.map(p => (p.id === cur.id ? { ...p, w: +e.target.value } : p)) }))} />
              <div className="hstack" style={{ gap: 8 }}>
                <button className="btn btn-grey btn-sm" onClick={() => { const id = uid('pp'); upd(mm => ({ placed: [...mm.placed, { ...cur, id, x: cur.x + 6 }] })); setSel(id); }}>Place another</button>
                <button className="btn btn-grey btn-sm" style={{ color: 'var(--err)' }} onClick={() => { upd(mm => ({ placed: mm.placed.filter(p => p.id !== cur.id) })); setSel(null); }}><IconTrash size={14} />Take off</button>
              </div>
            </div>
          ) : <div className="alert info small"><IconInfoCircle size={16} />Tap an item on the photo to change its size or take it off.</div>}
          <span className="tiny muted" style={{ marginTop: 'auto' }}>{m.placed.length} placed{m.real ? ' · made to look real' : ''}{m.saved ? ` · saved ${m.saved}` : ''}</span>
        </aside>
        <section className="d-canvas" style={{ flex: 1 }}>
          <div className="d-stage" onPointerMove={onMove} onPointerUp={() => { drag.current = null; }} onPointerLeave={() => { drag.current = null; }} onClick={() => setSel(null)}>
            <div ref={box} style={{ width: '100%', maxWidth: 1100, margin: 'auto', position: 'relative' }}>
              <MakeoverView m={m} q={q} selected={sel} onPick={setSel} onDragStart={(id, e) => { const p = m.placed.find(x => x.id === id)!; drag.current = { id, sx: e.clientX, sy: e.clientY, x: p.x, y: p.y }; }} />
            </div>
          </div>
          <div className="d-foot small muted"><IconArrowsMove size={15} />Drag items to move them. {m.real && <Tag tone="jade">Made real</Tag>}</div>
        </section>
      </div>
    </div>
  );
}

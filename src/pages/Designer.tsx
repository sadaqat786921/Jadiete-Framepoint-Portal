// The designer: draw a window or door once, then set every part while the drawing and the price update.
import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  IconArrowLeft, IconChevronLeft, IconChevronRight, IconPlus, IconCheck, IconArrowBackUp, IconTrash, IconRuler2, IconSun, IconHome, IconZoomIn, IconZoomOut,
  IconBrush, IconCopy, IconDoor, IconWindow, IconPalette, IconLayoutColumns, IconGridDots, IconHandGrab, IconSparkles, IconListDetails, IconLock, IconPencil,
  IconDimensions, IconInfoCircle, IconCurrencyPound, IconPointer, IconWand,
} from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import {
  Item, Opener, Pane, BarType, productById, isDoorKind, WINDOW_OPENERS, DOOR_OPENERS, FRAMES, SASHES, MULLIONS, BEADS, JOINTS, CILLS, COLOURS, colourByName,
  UNITS, TEXTURES, SPACERS, SOLAR, SELF_CLEAN, BAR_TYPES, BAR_STYLES, WIN_HANDLES, DOOR_HANDLES, HINGES, LETTERBOXES, KNOCKERS, VENTS, STAYS, EXTRAS, WINDOW_SHAPES,
  stylesFor, linePrice, itemCost, markupFor, nameOf, editable, qRef, custName, uid, CustomExtra, pane as mkPane, Col,
} from '../data/qb';
import { setSize, setColW, setRowH, splitV, splitH, joinV, joinH, MIN } from '../data/shape';
import { WindowDrawing, paneRects } from '../components/Drawing';
import { Modal, Field, Switch, Seg, Tag, Check, useToast } from '../components/ui';
import { NumberInput, OptionGrid, Confirm } from '../components/bits';

type Tab = 'sizes' | 'openers' | 'profile' | 'colours' | 'glass' | 'bars' | 'hardware' | 'extras' | 'summary';
const TABS: { id: Tab; label: string; icon: any; pane?: boolean }[] = [
  { id: 'sizes', label: 'Sizes and panes', icon: IconDimensions },
  { id: 'openers', label: 'Which panes open', icon: IconWindow, pane: true },
  { id: 'profile', label: 'Frame', icon: IconLayoutColumns },
  { id: 'colours', label: 'Colours', icon: IconPalette },
  { id: 'glass', label: 'Glass', icon: IconSparkles, pane: true },
  { id: 'bars', label: 'Glazing bars', icon: IconGridDots, pane: true },
  { id: 'hardware', label: 'Handles and hardware', icon: IconHandGrab },
  { id: 'extras', label: 'Extras', icon: IconPlus },
  { id: 'summary', label: 'Check and price', icon: IconListDetails },
];

export default function Designer() {
  const { qid = '', iid = '' } = useParams();
  const st = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const q = st.quotes.find(x => x.id === qid);
  const items = (q?.lines.filter(l => l.type === 'design') || []) as Item[];
  const it = items.find(i => i.id === iid);
  const [tab, setTab] = useState<Tab>('openers');
  const [sel, setSel] = useState<string>('0-0');
  const [view, setView] = useState<'out' | 'in'>('out');
  const [dims, setDims] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [showCost, setShowCost] = useState(false);
  const [dimEdit, setDimEdit] = useState<null | { kind: 'w' | 'h' | 'col' | 'row'; ci?: number; ri?: number }>(null);
  const [brush, setBrush] = useState(false);
  const [del, setDel] = useState(false);
  const [rename, setRename] = useState(false);
  if (!q || !it) return <div style={{ padding: 40 }}>This item could not be found. <Link className="link" to={q ? `/quotes/${q.id}` : '/quotes'}>Back</Link></div>;
  const ro = !editable(q);
  const p = productById(it.productId);
  const door = isDoorKind(p.kind);
  const up = (patch: Partial<Item> | ((i: Item) => Partial<Item>)) => { if (!ro) st.setLine(q.id, it.id, patch as any); };
  const replace = (n: Item) => up(() => n);
  const idx = items.findIndex(i => i.id === it.id);
  const price = linePrice(it, st.settings);
  const [ci, ri] = sel.split('-').map(Number);
  const curPane: Pane | undefined = it.cols[ci]?.panes[ri] || it.cols[0]?.panes[0];
  const setPane = (patch: Partial<Pane>, all = false) => up(i => ({ cols: i.cols.map((c, a) => ({ ...c, panes: c.panes.map((pn, b) => (all || (a === ci && b === ri) ? { ...pn, ...patch } : pn)) })) }));
  const letter = paneRects(it).find(r => r.ci === ci && r.ri === ri)?.letter || 'A';
  const back = () => nav(`/quotes/${q.id}`);

  return (
    <div className="designer">
      <div className="d-top">
        <button className="btn btn-grey btn-sm" onClick={back}><IconArrowLeft size={16} />Back to quote</button>
        <div className="vstack" style={{ gap: 1, marginLeft: 6 }}>
          <button className="d-title" onClick={() => !ro && setRename(true)}>{it.location || 'No location'} {!ro && <IconPencil size={14} />}</button>
          <span className="tiny muted">{nameOf(st.settings, p)} · {p.supplier} · {qRef(q)} · {custName(st.customers.find(c => c.id === q.customer))}</span>
        </div>
        <div className="hstack" style={{ gap: 6, margin: '0 auto' }}>
          <button className="icon-btn" disabled={idx <= 0} onClick={() => nav(`/quotes/${q.id}/item/${items[idx - 1].id}`)} aria-label="Previous item"><IconChevronLeft size={18} /></button>
          <span className="small t2" style={{ minWidth: 86, textAlign: 'center' }}>Item {idx + 1} of {items.length}</span>
          <button className="icon-btn" disabled={idx >= items.length - 1} onClick={() => nav(`/quotes/${q.id}/item/${items[idx + 1].id}`)} aria-label="Next item"><IconChevronRight size={18} /></button>
        </div>
        <button className={`price-pill ${showCost ? 'on' : ''}`} onClick={() => setShowCost(!showCost)} title="Show or hide the cost price">
          <IconCurrencyPound size={15} />{gbp(price.sell / it.qty)}<span className="tiny">ex VAT{it.qty > 1 ? ` · ×${it.qty}` : ''}</span>
          {showCost && <span className="tiny" style={{ borderLeft: '1px solid var(--border)', paddingLeft: 8 }}>cost {gbp(price.cost / it.qty)} · markup {markupFor(st.settings, it)}%</span>}
        </button>
        {!ro && <button className="btn btn-outline btn-sm" onClick={() => nav(`/quotes/${q.id}/add`)}><IconPlus size={16} />Add another item</button>}
        <button className="btn btn-primary btn-sm" onClick={back}><IconCheck size={16} />Done</button>
      </div>
      {ro && <div className="alert warn small" style={{ margin: '12px 20px 0' }}><IconLock size={16} />This quote is {q.status === 'Draft' ? 'archived' : 'finished'}, so its items can't change. To change it, make a new version from the quote page.</div>}

      {!it.drawn ? (
        <DrawStage it={it} door={door} ro={ro} onDone={n => { replace({ ...n, drawn: true }); setTab('openers'); setSel('0-0'); toast('Drawing confirmed · now choose which panes open'); }} />
      ) : (
        <div className="d-body">
          <nav className="d-rail">
            {TABS.map((t, i) => (
              <button key={t.id} className={`d-step ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
                <span className="n">{i + 1}</span><t.icon size={17} /><span>{t.label}</span>
              </button>
            ))}
            <div className="d-rail-foot small muted"><IconPointer size={15} />Tap a pane on the drawing to choose it.</div>
          </nav>
          <section className="d-canvas">
            <div className="d-tools">
              <Seg value={view} onChange={v => setView(v as any)} items={[{ id: 'out', label: 'Outside', icon: <IconSun size={15} /> }, { id: 'in', label: 'Inside', icon: <IconHome size={15} /> }]} />
              <span className="hstack small" style={{ gap: 8 }}><Switch on={dims} onChange={setDims} /><IconRuler2 size={15} />Sizes and opening lines</span>
              <span className="hstack" style={{ gap: 4, marginLeft: 'auto' }}>
                <button className="icon-btn" onClick={() => setZoom(z => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label="Zoom out"><IconZoomOut size={17} /></button>
                <span className="tiny muted" style={{ width: 38, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
                <button className="icon-btn" onClick={() => setZoom(z => Math.min(2, +(z + 0.2).toFixed(1)))} aria-label="Zoom in"><IconZoomIn size={17} /></button>
              </span>
              {!ro && items.length > 1 && <button className="btn btn-grey btn-sm" onClick={() => setBrush(true)}><IconBrush size={15} />Copy colours to other items</button>}
              {!ro && <button className="btn btn-grey btn-sm" onClick={() => { const n = { ...JSON.parse(JSON.stringify(it)), id: uid('it'), location: `${it.location} (copy)` }; st.addLine(q.id, n, 'Item copied'); nav(`/quotes/${q.id}/item/${n.id}`); toast('Item copied'); }}><IconCopy size={15} />Copy</button>}
              {!ro && <button className="btn btn-grey btn-sm" style={{ color: 'var(--err)' }} onClick={() => setDel(true)}><IconTrash size={15} />Delete</button>}
            </div>
            <div className="d-stage" onClick={() => {}}>
              <div style={{ width: `${70 * zoom}%`, height: `${86 * zoom}%`, minWidth: 260, margin: 'auto' }}>
                <WindowDrawing item={it} view={view} dims={dims} letters selected={TABS.find(t => t.id === tab)?.pane ? sel : null}
                  onPane={(a, b) => { setSel(`${a}-${b}`); if (!TABS.find(t => t.id === tab)?.pane) setTab('openers'); }}
                  onDim={ro ? undefined : (kind, a, b) => setDimEdit({ kind, ci: a, ri: b })} />
              </div>
            </div>
            <div className="d-foot small muted">
              <span><b className="t2">{it.w} × {it.h}mm</b> · {it.cols.reduce((a, c) => a + c.panes.length, 0)} panes · {view === 'out' ? 'seen from outside' : 'seen from inside'}</span>
              <span className="ml-auto">Tap a size to change it.</span>
            </div>
          </section>
          <aside className="d-panel">
            <fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
              {tab === 'sizes' && <SizesPanel it={it} sel={[ci, ri]} letter={letter} replace={replace} onRedraw={() => up({ drawn: false, w: 0, h: 0, cols: [] })} />}
              {tab === 'openers' && curPane && <OpenersPanel door={door} pane={curPane} letter={letter} setPane={setPane} />}
              {tab === 'profile' && <ProfilePanel it={it} up={up} door={door} />}
              {tab === 'colours' && <ColoursPanel it={it} up={up} />}
              {tab === 'glass' && curPane && <GlassPanel it={it} pane={curPane} letter={letter} setPane={setPane} up={up} />}
              {tab === 'bars' && curPane && <BarsPanel pane={curPane} letter={letter} setPane={setPane} />}
              {tab === 'hardware' && <HardwarePanel it={it} up={up} door={door} kind={p.kind} />}
              {tab === 'extras' && <ExtrasPanel it={it} up={up} door={door} />}
              {tab === 'summary' && <SummaryPanel it={it} up={up} showCost={showCost} />}
            </fieldset>
            <div className="hstack" style={{ gap: 8, marginTop: 'auto', paddingTop: 14 }}>
              {TABS.findIndex(t => t.id === tab) > 0 && <button className="btn btn-grey btn-sm" onClick={() => setTab(TABS[TABS.findIndex(t => t.id === tab) - 1].id)}><IconChevronLeft size={15} />Back</button>}
              {tab !== 'summary' ? <button className="btn btn-dark btn-sm ml-auto" onClick={() => setTab(TABS[TABS.findIndex(t => t.id === tab) + 1].id)}>Next: {TABS[TABS.findIndex(t => t.id === tab) + 1].label}<IconChevronRight size={15} /></button>
                : <button className="btn btn-primary btn-sm ml-auto" onClick={back}><IconCheck size={15} />Done · back to the quote</button>}
            </div>
          </aside>
        </div>
      )}

      {dimEdit && <DimModal it={it} e={dimEdit} onClose={() => setDimEdit(null)} onSave={n => { replace(n); setDimEdit(null); toast('Size changed'); }} />}
      {brush && <BrushModal it={it} others={items.filter(i => i.id !== it.id)} onClose={() => setBrush(false)} onApply={(ids, colours, handles) => {
        ids.forEach(id => st.setLine(q.id, id, (l: any) => ({ ...(colours ? { finish: JSON.parse(JSON.stringify(it.finish)) } : {}), ...(handles ? { handle: isDoorKind(productById(l.productId).kind) === door ? it.handle : l.handle, hinge: it.hinge } : {}) })));
        toast(`Copied to ${ids.length} item${ids.length === 1 ? '' : 's'}`); setBrush(false);
      }} />}
      {del && <Confirm title="Delete this item?" danger cta="Delete item" body={<>The {it.location || 'item'} {nameOf(st.settings, p).toLowerCase()} will be taken off quote {qRef(q)}.</>} onClose={() => setDel(false)} onYes={() => { st.removeLine(q.id, it.id); toast('Item deleted'); back(); }} />}
      {rename && <RenameModal it={it} onClose={() => setRename(false)} onSave={(location, jobType) => { up({ location, jobType }); setRename(false); }} />}
    </div>
  );
}

/* ---------------- drawing the shape (draw once) ---------------- */
type Shape = { w: number; h: number; cols: Col[] };
function DrawStage({ it, door, ro, onDone }: { it: Item; door: boolean; ro: boolean; onDone: (n: Item) => void }) {
  const p = productById(it.productId);
  const styles = stylesFor(p);
  const unit = door ? 'Double glazed (toughened)' : undefined;
  const [shape, setShape] = useState<Shape | null>(null);
  const [hist, setHist] = useState<(Shape | null)[]>([]);
  const [pickStyle, setPickStyle] = useState(door);
  const [drag, setDrag] = useState<null | { a: [number, number]; b: [number, number] }>(null);
  const [err, setErr] = useState('');
  const [typed, setTyped] = useState({ w: door ? 920 : 1200, h: door ? 2100 : 1200 });
  const svg = useRef<SVGSVGElement>(null);
  const W = 5000, H = 3200;
  const off = shape ? { x: (W - shape.w) / 2, y: (H - shape.h) / 2 - 100 } : { x: 0, y: 0 };
  const commit = (n: Shape | null) => { setHist(h => [...h, shape]); setShape(n); setErr(''); };
  const pt = (e: React.PointerEvent): [number, number] => { const s = svg.current!; const r = s.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const toItem = (s: Shape): Item => ({ ...it, ...s });
  const finishLine = (a: [number, number], b: [number, number]) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    if (!shape) {
      const w = Math.round(Math.abs(dx) / 10) * 10, h = Math.round(Math.abs(dy) / 10) * 10;
      if (w < 300 || h < 300) { setErr('The frame is too small. Press and drag a bigger box on the grid.'); return; }
      commit({ w, h, cols: [{ w, panes: [mkPane(h, 'fixed', unit)] }] });
      return;
    }
    if (Math.hypot(dx, dy) < 120) { setErr('Draw a longer line right across the frame.'); return; }
    const lx = (a[0] + b[0]) / 2 - off.x, ly = (a[1] + b[1]) / 2 - off.y;
    const base = toItem(shape);
    if (Math.abs(dx) < Math.abs(dy)) {
      if (lx < MIN || lx > shape.w - MIN) { setErr('Draw the line inside the frame, not too close to the edge.'); return; }
      let x = 0; const ci = shape.cols.findIndex(c => { const hit = lx > x && lx < x + c.w; if (!hit) x += c.w; return hit; });
      if (ci < 0) return;
      const n = splitV(base, ci, lx - x);
      commit({ w: n.w, h: n.h, cols: n.cols });
    } else {
      if (ly < MIN || ly > shape.h - MIN) { setErr('Draw the line inside the frame, not too close to the edge.'); return; }
      const across = Math.abs(dx) > shape.w * 0.7;
      let x = 0; const ci = Math.max(0, shape.cols.findIndex(c => { const hit = lx > x && lx < x + c.w; if (!hit) x += c.w; return hit; }));
      const n = splitH(base, ci, 0, ly, across);
      commit({ w: n.w, h: n.h, cols: n.cols });
    }
  };
  const grid: React.ReactNode[] = [];
  for (let x = 0; x <= W; x += 100) grid.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} stroke={x % 500 ? '#e9efed' : '#d5dfdb'} strokeWidth={x % 500 ? 3 : 5} />);
  for (let y = 0; y <= H; y += 100) grid.push(<line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} stroke={y % 500 ? '#e9efed' : '#d5dfdb'} strokeWidth={y % 500 ? 3 : 5} />);
  const rects = shape ? paneRects(toItem(shape)) : [];
  return (
    <div className="d-body">
      <aside className="d-panel" style={{ order: 0, width: 340 }}>
        <div className="vstack" style={{ gap: 4 }}><b style={{ fontSize: 16 }}>{door ? 'Choose the layout, then draw' : 'Draw the window'}</b><span className="small muted">{nameOf2(p)} · draw it once, then set every part.</span></div>
        <ol className="d-howto">
          {!door && <li className={!shape ? 'on' : 'done'}><b>Draw the outside of the frame.</b> Press and drag a box on the grid.</li>}
          {door && <li className={pickStyle ? 'on' : 'done'}><b>Pick the door layout.</b> Side lights and top lights can be added.</li>}
          <li className={shape ? 'on' : ''}><b>Draw a line across</b> to split it into panes. Up and down makes two panes side by side; left to right adds a top light.</li>
          <li className={shape ? 'on' : ''}><b>Press Confirm.</b> Then choose which panes open, colours, glass and handles.</li>
        </ol>
        {!door && (
          <>
            <div className="nav-label" style={{ padding: '4px 0 0' }}>Or start from a shape</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {WINDOW_SHAPES.map(s => { const sh = s.make(); return (
                <button key={s.id} className="opt" disabled={ro} onClick={() => commit({ ...sh, cols: sh.cols.map(c => ({ ...c, panes: c.panes.map(pp => ({ ...pp, opener: 'fixed' as Opener })) })) })} style={{ flexDirection: 'column', height: 86, gap: 4 }}>
                  <span style={{ height: 44, width: '100%' }}><WindowDrawing item={{ ...it, ...sh, drawn: true, cill: 'None' }} height={44} /></span><span className="tiny">{s.label}</span>
                </button>); })}
            </div>
          </>
        )}
        {door && <button className="btn btn-outline btn-sm" onClick={() => setPickStyle(true)}><IconDoor size={15} />Change the door layout</button>}
        <div className="nav-label" style={{ padding: '4px 0 0' }}>Or type the sizes</div>
        <div className="hstack" style={{ gap: 8 }}>
          <NumberInput value={typed.w} onChange={v => setTyped(t => ({ ...t, w: v }))} suffix="mm wide" width={140} />
          <NumberInput value={typed.h} onChange={v => setTyped(t => ({ ...t, h: v }))} suffix="mm high" width={140} />
        </div>
        <button className="btn btn-grey btn-sm" disabled={ro || typed.w < 300 || typed.h < 300} onClick={() => commit(shape ? setSize(toItem(shape), typed.w, typed.h) : { w: typed.w, h: typed.h, cols: [{ w: typed.w, panes: [mkPane(typed.h, 'fixed', unit)] }] })}>{shape ? 'Change the size' : 'Make this frame'}</button>
        {err && <div className="alert err small"><IconInfoCircle size={16} />{err}</div>}
        <div className="hstack" style={{ gap: 8, marginTop: 'auto' }}>
          <button className="btn btn-grey btn-sm" disabled={!hist.length} onClick={() => { setShape(hist[hist.length - 1]); setHist(h => h.slice(0, -1)); }}><IconArrowBackUp size={15} />Undo</button>
          <button className="btn btn-grey btn-sm" disabled={!shape} onClick={() => commit(null)}><IconTrash size={15} />Start again</button>
          <button className="btn btn-primary btn-sm ml-auto" disabled={!shape || ro} onClick={() => shape && onDone(toItem(shape))}><IconCheck size={15} />Confirm</button>
        </div>
      </aside>
      <section className="d-canvas" style={{ flex: 1 }}>
        <div className="d-stage" style={{ padding: 0 }}>
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%', touchAction: 'none', userSelect: 'none', cursor: ro ? 'default' : 'crosshair', background: '#f8faf9' }}
            onPointerDown={e => { if (ro || pickStyle) return; (e.target as Element).setPointerCapture?.(e.pointerId); const a = pt(e); setDrag({ a, b: a }); }}
            onPointerMove={e => drag && setDrag({ ...drag, b: pt(e) })}
            onPointerUp={() => { if (drag) { finishLine(drag.a, drag.b); setDrag(null); } }}>
            {grid}
            {shape && (
              <g transform={`translate(${off.x} ${off.y})`}>
                <rect x={0} y={0} width={shape.w} height={shape.h} fill="#fff" stroke="#0b6e5c" strokeWidth={14} />
                {rects.map(r => <rect key={`${r.ci}-${r.ri}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="#dfeef0" stroke="#0b6e5c" strokeWidth={8} />)}
                {rects.map(r => <text key={`t${r.ci}-${r.ri}`} x={r.x + r.w / 2} y={r.y + r.h / 2 + 40} textAnchor="middle" fontSize={110} fontWeight={700} fill="#0b6e5c" opacity={0.6}>{r.letter}</text>)}
                <text x={shape.w / 2} y={-60} textAnchor="middle" fontSize={110} fontWeight={600} fill="#0b6e5c">{shape.w}mm</text>
                <text x={shape.w + 60} y={shape.h / 2} fontSize={110} fontWeight={600} fill="#0b6e5c">{shape.h}mm</text>
              </g>
            )}
            {drag && !shape && <rect x={Math.min(drag.a[0], drag.b[0])} y={Math.min(drag.a[1], drag.b[1])} width={Math.abs(drag.b[0] - drag.a[0])} height={Math.abs(drag.b[1] - drag.a[1])} fill="rgba(0,199,161,.12)" stroke="#00c7a1" strokeWidth={14} strokeDasharray="60 30" />}
            {drag && shape && <line x1={drag.a[0]} y1={drag.a[1]} x2={drag.b[0]} y2={drag.b[1]} stroke="#00c7a1" strokeWidth={22} strokeLinecap="round" />}
            {!shape && !drag && <text x={W / 2} y={H / 2} textAnchor="middle" fontSize={120} fill="#6b7a78">Press and drag here to draw the frame</text>}
          </svg>
        </div>
        <div className="d-foot small muted"><span>Each small square is 100mm. Sizes snap to 10mm and can be changed after.</span></div>
      </section>
      {pickStyle && (
        <Modal title="Choose the door layout" sub={`${nameOf2(p)} · you can add midrails or top lights after`} onClose={() => setPickStyle(false)} width={760}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {styles.map(s => { const sh = s.make(p); return (
              <button key={s.id} className="opt" style={{ flexDirection: 'column', height: 190, gap: 8 }} onClick={() => { commit(sh); setPickStyle(false); }}>
                <span style={{ height: 140, width: '100%' }}><WindowDrawing item={{ ...it, ...sh, drawn: true }} dims height={140} /></span><span className="small b">{s.label}</span>
              </button>); })}
          </div>
        </Modal>
      )}
    </div>
  );
}
const nameOf2 = (p: ReturnType<typeof productById>) => p.name;

/* ---------------- panels ---------------- */
function PanelHead({ title, sub }: { title: string; sub?: React.ReactNode }) {
  return <div className="vstack" style={{ gap: 3 }}><b style={{ fontSize: 15.5 }}>{title}</b>{sub && <span className="small muted" style={{ lineHeight: 1.45 }}>{sub}</span>}</div>;
}
function Group({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return <div className="vstack" style={{ gap: 8 }}><span className="small b t2">{label}</span>{children}{hint && <span className="tiny muted">{hint}</span>}</div>;
}

function SizesPanel({ it, sel, letter, replace, onRedraw }: { it: Item; sel: [number, number]; letter: string; replace: (n: Item) => void; onRedraw: () => void }) {
  const [ci, ri] = sel;
  const col = it.cols[ci];
  const [redraw, setRedraw] = useState(false);
  return (
    <div className="vstack" style={{ gap: 16 }}>
      <PanelHead title="Sizes and panes" sub="Change the overall size, or split a pane. Every size is in millimetres." />
      <Group label="Overall size">
        <div className="hstack" style={{ gap: 8 }}><NumberInput value={it.w} onChange={v => v >= MIN * it.cols.length && replace(setSize(it, v, it.h))} suffix="wide" width={150} /><NumberInput value={it.h} onChange={v => v >= MIN && replace(setSize(it, it.w, v))} suffix="high" width={150} /></div>
      </Group>
      {it.cols.length > 1 && (
        <Group label="Width of each section" hint="Changing one section takes the space from the next one.">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>{it.cols.map((c, i) => <div key={i} className="hstack" style={{ gap: 6 }}><span className="tiny b muted" style={{ width: 16 }}>{i + 1}</span><NumberInput value={c.w} onChange={v => replace(setColW(it, i, v))} suffix="mm" width={130} /></div>)}</div>
        </Group>
      )}
      {col && col.panes.length > 1 && (
        <Group label={`Height of each pane in section ${ci + 1}`}>
          {col.panes.map((p, j) => <div key={j} className="hstack" style={{ gap: 6 }}><span className="tiny b muted" style={{ width: 70 }}>{j === 0 ? 'Top' : j === col.panes.length - 1 ? 'Bottom' : `Middle ${j}`}</span><NumberInput value={p.h} onChange={v => replace(setRowH(it, ci, j, v))} suffix="mm" width={130} /></div>)}
        </Group>
      )}
      <Group label={`Pane ${letter} (tap another pane to choose it)`}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <button className="btn btn-grey btn-sm" disabled={!col || col.w < MIN * 2} onClick={() => replace(splitV(it, ci))}>Split side by side</button>
          <button className="btn btn-grey btn-sm" disabled={!col || col.panes[ri]?.h < MIN * 2} onClick={() => replace(splitH(it, ci, ri))}>Add a top light</button>
          <button className="btn btn-grey btn-sm" disabled={it.cols.length < 2} onClick={() => replace(joinV(it, ci))}>Join with the pane beside</button>
          <button className="btn btn-grey btn-sm" disabled={!col || col.panes.length < 2} onClick={() => replace(joinH(it, ci, ri))}>Join with the pane above or below</button>
        </div>
      </Group>
      <button className="btn btn-outline btn-sm" onClick={() => setRedraw(true)}><IconPencil size={15} />Draw it again from the start</button>
      {redraw && <Confirm title="Draw this item again?" body="The drawing, openers and glass choices for this item will be cleared. Colours, handles and extras stay." cta="Draw again" onClose={() => setRedraw(false)} onYes={onRedraw} />}
    </div>
  );
}

const OpenerIcon = ({ o }: { o: Opener }) => {
  const pts: Record<string, string> = { left: '34,6 6,26 34,46', right: '6,6 34,26 6,46', top: '6,46 20,6 34,46', 'in-left': '34,6 6,26 34,46', 'in-right': '6,6 34,26 6,46', 'out-left': '34,6 6,26 34,46', 'out-right': '6,6 34,26 6,46' };
  return (
    <svg viewBox="0 0 40 52" width={30} height={38}><rect x="2" y="2" width="36" height="48" rx="2" fill="#ebf7f3" stroke="#0b6e5c" strokeWidth="2.5" />
      {pts[o] && <polyline points={pts[o]} fill="none" stroke="#00c7a1" strokeWidth="2.5" strokeDasharray={o.startsWith('in-') ? '4 3' : undefined} />}
      {o === 'dummy' && <rect x="8" y="8" width="24" height="36" fill="none" stroke="#0b6e5c" strokeWidth="2" />}</svg>
  );
};
function OpenersPanel({ door, pane, letter, setPane }: { door: boolean; pane: Pane; letter: string; setPane: (p: Partial<Pane>, all?: boolean) => void }) {
  const opts = door ? [...DOOR_OPENERS, { id: 'fixed' as Opener, label: 'Fixed (side or top light)' }, { id: 'leaf' as Opener, label: 'Folding or sliding leaf' }] : WINDOW_OPENERS;
  return (
    <div className="vstack" style={{ gap: 16 }}>
      <PanelHead title={`Which way pane ${letter} opens`} sub="Tap a pane on the drawing, then choose. Hinges are on the side the lines point to." />
      <div className="vstack" style={{ gap: 8 }}>
        {opts.map(o => (
          <button key={o.id} className={`opt row ${pane.opener === o.id ? 'on' : ''}`} onClick={() => setPane({ opener: o.id })}>
            <OpenerIcon o={o.id} /><span>{o.label}</span>{pane.opener === o.id && <IconCheck size={15} className="opt-tick" />}
          </button>
        ))}
      </div>
      <button className="btn btn-grey btn-sm" onClick={() => setPane({ opener: 'fixed' }, true)}>Make every pane fixed</button>
      <div className="alert info small"><IconInfoCircle size={16} />{door ? 'Dashed lines mean the door opens inwards.' : 'Bedroom windows need at least one opener big enough to escape from.'}</div>
    </div>
  );
}

function ProfilePanel({ it, up, door }: { it: Item; up: (p: Partial<Item>) => void; door: boolean }) {
  return (
    <div className="vstack" style={{ gap: 16 }}>
      <PanelHead title="Frame" sub="The shape and thickness of the frame and sashes." />
      <Group label="Frame"><OptionGrid options={FRAMES} value={it.frame} onChange={v => up({ frame: v })} /></Group>
      <span className="hstack small" style={{ gap: 8 }}><Switch on={it.sameAllSides} onChange={v => up({ sameAllSides: v })} />Same frame on all four sides</span>
      <Group label={door ? 'Door leaf' : 'Opening sash'}><OptionGrid options={SASHES} value={it.sash} onChange={v => up({ sash: v })} /></Group>
      <Group label="Middle bars (mullions and transoms)"><OptionGrid options={MULLIONS} value={it.mullion} onChange={v => up({ mullion: v })} cols={3} /></Group>
      <Group label="How the corners are joined" hint="Mechanical joints look like traditional timber."><OptionGrid options={JOINTS} value={it.joint} onChange={v => up({ joint: v })} /></Group>
      <Group label="Glazing bead"><OptionGrid options={BEADS} value={it.bead} onChange={v => up({ bead: v })} /></Group>
      <Group label="Cill under the frame"><OptionGrid options={CILLS} value={it.cill} onChange={v => up({ cill: v })} cols={4} /></Group>
    </div>
  );
}

function Swatches({ value, onPick, filter }: { value: string; onPick: (n: string) => void; filter: string }) {
  const groups: ['White' | 'Foil' | 'Paint', string][] = [['White', 'White'], ['Foil', 'Wood grain foils'], ['Paint', 'Painted colours']];
  return (
    <div className="vstack" style={{ gap: 12 }}>
      {groups.map(([k, label]) => {
        const list = COLOURS.filter(c => c.kind === k && c.name.toLowerCase().includes(filter.toLowerCase()));
        if (!list.length) return null;
        return (
          <div key={k} className="vstack" style={{ gap: 6 }}><span className="tiny b muted">{label}</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
              {list.map(c => (
                <button key={c.name} className={`swatch ${value === c.name ? 'on' : ''}`} onClick={() => onPick(c.name)} title={c.name}>
                  <span className="chipc" style={{ background: c.grain ? `repeating-linear-gradient(100deg, ${c.hex} 0 6px, ${shade2(c.hex)} 6px 8px)` : c.hex }} />
                  <span className="tiny">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
const shade2 = (hex: string) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, v - 14)); return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
function ColoursPanel({ it, up }: { it: Item; up: (p: Partial<Item> | ((i: Item) => Partial<Item>)) => void }) {
  const [part, setPart] = useState<'frame' | 'sash' | 'cill'>('frame');
  const [side, setSide] = useState<'out' | 'in'>('out');
  const [same, setSame] = useState(it.finish.frame.out === it.finish.frame.in);
  const [q, setQ] = useState('');
  const cur = part === 'cill' ? it.finish.cill : it.finish[part][side];
  const pick = (n: string) => up(i => {
    const f = JSON.parse(JSON.stringify(i.finish));
    if (part === 'cill') f.cill = n;
    else { const parts: ('frame' | 'sash')[] = part === 'frame' ? ['frame', 'sash'] : ['sash']; parts.forEach(pp => { f[pp][side] = n; if (same) f[pp][side === 'out' ? 'in' : 'out'] = n; }); if (part === 'frame' && side === 'out') f.cill = n; }
    return { finish: f };
  });
  return (
    <div className="vstack" style={{ gap: 14 }}>
      <PanelHead title="Colours" sub="Choose the outside and inside colours. The frame colour is copied to the sashes and cill; change them on their own if needed." />
      <Seg value={part} onChange={v => setPart(v as any)} items={[{ id: 'frame', label: 'Frame' }, { id: 'sash', label: 'Opening sashes' }, { id: 'cill', label: 'Cill' }]} />
      {part !== 'cill' && <Seg value={side} onChange={v => setSide(v as any)} items={[{ id: 'out', label: 'Outside' }, { id: 'in', label: 'Inside' }]} />}
      {part !== 'cill' && <span className="hstack small" style={{ gap: 8 }}><Switch on={same} onChange={setSame} />Same colour inside and outside</span>}
      <div className="hstack" style={{ gap: 10, padding: 10, background: 'var(--bg)', borderRadius: 10 }}>
        <span className="chipc" style={{ width: 34, height: 34, borderRadius: 8, background: colourByName(cur).hex, border: '1px solid var(--border)' }} />
        <div className="vstack" style={{ gap: 1 }}><b>{cur}</b><span className="tiny muted">{colourByName(cur).kind === 'White' ? 'Standard' : colourByName(cur).kind === 'Foil' ? 'Wood grain foil · price +14%' : 'Painted · price +20%'}</span></div>
      </div>
      <input className="input" placeholder="Search a colour by name or RAL number" value={q} onChange={e => setQ(e.target.value)} />
      <Swatches value={cur} onPick={pick} filter={q.replace(/ral\s*\d+/i, '')} />
      {q && !COLOURS.some(c => c.name.toLowerCase().includes(q.toLowerCase())) && <div className="alert info small"><IconInfoCircle size={16} />No match for “{q}”. Special colours can be added as an extra once the supplier has priced them.</div>}
    </div>
  );
}

function GlassPanel({ it, pane, letter, setPane, up }: { it: Item; pane: Pane; letter: string; setPane: (p: Partial<Pane>, all?: boolean) => void; up: (p: Partial<Item>) => void }) {
  const [all, setAll] = useState(false);
  const ap = (p: Partial<Pane>) => setPane(p, all);
  return (
    <div className="vstack" style={{ gap: 16 }}>
      <PanelHead title={`Glass for pane ${letter}`} sub="Tap a pane on the drawing to choose it, or switch on “All panes”." />
      <span className="hstack small" style={{ gap: 8 }}><Switch on={all} onChange={setAll} />Change all panes at once</span>
      <Group label="Glass type"><OptionGrid options={UNITS} value={pane.unit} onChange={v => ap({ unit: v })} /></Group>
      <Group label="Patterned (obscure) glass" hint="For bathrooms and front doors.">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {TEXTURES.map(t => <button key={t} className={`swatch ${pane.texture === t ? 'on' : ''}`} onClick={() => ap({ texture: t })}><span className="chipc tex" style={{ background: t === 'Clear' ? '#dbe9f2' : undefined }} /><span className="tiny">{t}</span></button>)}
        </div>
      </Group>
      <Group label="Spacer bar (the strip between the panes of glass)"><OptionGrid options={SPACERS} value={it.spacer} onChange={v => up({ spacer: v })} /></Group>
      <Group label="Solar control"><OptionGrid options={SOLAR} value={it.solar} onChange={v => up({ solar: v })} cols={1} /></Group>
      <Group label="Self-cleaning glass"><OptionGrid options={SELF_CLEAN} value={it.selfClean} onChange={v => up({ selfClean: v })} /></Group>
    </div>
  );
}

function BarsPanel({ pane, letter, setPane }: { pane: Pane; letter: string; setPane: (p: Partial<Pane>, all?: boolean) => void }) {
  const [all, setAll] = useState(false);
  const ap = (p: Partial<Pane>) => setPane(p, all);
  return (
    <div className="vstack" style={{ gap: 16 }}>
      <PanelHead title={`Glazing bars on pane ${letter}`} sub="Bars split the glass into smaller squares for a traditional look." />
      <span className="hstack small" style={{ gap: 8 }}><Switch on={all} onChange={setAll} />Change all panes at once</span>
      <Group label="Type of bar"><OptionGrid options={BAR_TYPES.map(b => b.id)} value={pane.bars} onChange={v => ap({ bars: v as BarType, barStyle: BAR_STYLES[v as BarType][0] || '' })} render={o => BAR_TYPES.find(b => b.id === o)!.label} /></Group>
      {pane.bars !== 'none' && (
        <>
          <Group label="Style"><OptionGrid options={BAR_STYLES[pane.bars]} value={pane.barStyle} onChange={v => ap({ barStyle: v })} cols={1} /></Group>
          {pane.barStyle !== 'Diamonds' && (
            <Group label="Number of squares">
              <div className="hstack" style={{ gap: 8 }}><NumberInput value={pane.barGrid[0]} min={1} max={6} onChange={v => ap({ barGrid: [v, pane.barGrid[1]] })} suffix="across" width={130} /><NumberInput value={pane.barGrid[1]} min={1} max={6} onChange={v => ap({ barGrid: [pane.barGrid[0], v] })} suffix="down" width={130} /></div>
            </Group>
          )}
        </>
      )}
    </div>
  );
}

function HardwarePanel({ it, up, door, kind }: { it: Item; up: (p: Partial<Item>) => void; door: boolean; kind: string }) {
  const handles = door ? DOOR_HANDLES : WIN_HANDLES;
  const entrance = kind === 'door';
  const opens = it.cols.some(c => c.panes.some(p => p.opener !== 'fixed'));
  return (
    <div className="vstack" style={{ gap: 16 }}>
      <PanelHead title="Handles and hardware" sub={door ? 'Handles, hinges and door furniture.' : 'Handles, stays and vents for the opening sashes.'} />
      {!opens && <div className="alert warn small"><IconInfoCircle size={16} />No pane opens yet, so there are no handles. Choose openers first.</div>}
      <Group label="Handle"><OptionGrid options={handles} value={it.handle} onChange={v => up({ handle: v })} render={o => <span className="hstack" style={{ gap: 8 }}><span className="chipc" style={{ width: 14, height: 14, borderRadius: 7, background: /gold/i.test(o) ? '#c9a54a' : /black/i.test(o) ? '#222' : /graphite/i.test(o) ? '#4a4d52' : /chrome|satin/i.test(o) ? '#b9bec4' : '#f4f4f2', border: '1px solid #ccc' }} />{o}</span>} /></Group>
      {door && <Group label="Hinges"><OptionGrid options={HINGES} value={it.hinge} onChange={v => up({ hinge: v })} /></Group>}
      {door && (entrance ? <Group label="Letterbox"><OptionGrid options={LETTERBOXES} value={it.letterbox} onChange={v => up({ letterbox: v })} /></Group> : <span className="small muted">Letterbox, knocker and number are not available on this product.</span>)}
      {door && entrance && <Group label="Knocker"><OptionGrid options={KNOCKERS} value={it.knocker} onChange={v => up({ knocker: v })} /></Group>}
      {door && entrance && <Group label="House number on the door" hint="Leave empty for no number."><input className="input" style={{ width: 140 }} maxLength={4} value={it.number} onChange={e => up({ number: e.target.value })} /></Group>}
      {!door && <Group label="Peg stay (holds the window a little open)"><OptionGrid options={STAYS} value={it.stay} onChange={v => up({ stay: v })} cols={3} /></Group>}
      <Group label="Trickle vents (fresh air when closed)"><OptionGrid options={VENTS} value={it.vent} onChange={v => up({ vent: v })} cols={1} /></Group>
    </div>
  );
}

function ExtrasPanel({ it, up, door }: { it: Item; up: (p: Partial<Item> | ((i: Item) => Partial<Item>)) => void; door: boolean }) {
  const list = EXTRAS.filter(e => (door ? e.door : e.window));
  const [edit, setEdit] = useState<CustomExtra | null>(null);
  return (
    <div className="vstack" style={{ gap: 14 }}>
      <PanelHead title="Extras" sub="Switch on anything else this item needs. Prices are cost prices before the markup." />
      <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 10 }}>
        {list.map(e => { const on = it.extras.includes(e.id); return (
          <div key={e.id} className="between" style={{ padding: '10px 12px' }}>
            <span className="hstack" style={{ gap: 10 }}><Switch on={on} onChange={v => up(i => ({ extras: v ? [...i.extras, e.id] : i.extras.filter(x => x !== e.id) }))} /><span className="small">{e.name}</span></span>
            <span className="tiny muted">+{gbp(e.price)}</span>
          </div>); })}
      </div>
      <div className="between"><span className="small b t2">Your own extras</span><button className="btn btn-grey btn-xs" onClick={() => setEdit({ id: uid('ce'), name: '', qty: 1, price: 0, supplier: '', ref: '', note: '', onDocs: true, onDrawing: false })}><IconPlus size={14} />Add an extra</button></div>
      {it.custom.length === 0 && <span className="tiny muted">For anything not in the list, like a special colour or a bespoke part.</span>}
      {it.custom.map(c => (
        <div key={c.id} className="between small" style={{ padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8 }}>
          <span className="vstack" style={{ gap: 1 }}><b>{c.name}</b><span className="tiny muted">{c.qty} × {gbp(c.price)}{c.supplier ? ` · ${c.supplier}` : ''}{c.onDocs ? ' · on documents' : ''}</span></span>
          <span className="hstack" style={{ gap: 4 }}><button className="btn btn-ghost btn-xs" onClick={() => setEdit(c)}>Change</button><button className="btn btn-ghost btn-xs" style={{ color: 'var(--err)' }} onClick={() => up(i => ({ custom: i.custom.filter(x => x.id !== c.id) }))}>Remove</button></span>
        </div>
      ))}
      {edit && <CustomExtraModal value={edit} onClose={() => setEdit(null)} onSave={v => { up(i => ({ custom: i.custom.some(x => x.id === v.id) ? i.custom.map(x => (x.id === v.id ? v : x)) : [...i.custom, v] })); setEdit(null); }} />}
    </div>
  );
}
function CustomExtraModal({ value, onClose, onSave }: { value: CustomExtra; onClose: () => void; onSave: (v: CustomExtra) => void }) {
  const [v, setV] = useState(value);
  const s = (p: Partial<CustomExtra>) => setV(x => ({ ...x, ...p }));
  return (
    <Modal title={value.name ? 'Change the extra' : 'Add your own extra'} onClose={onClose} width={560} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!v.name.trim()} onClick={() => onSave(v)}>Save extra</button></>}>
      <Field label="What it is"><input className="input" value={v.name} onChange={e => s({ name: e.target.value })} placeholder="e.g. Special colour RAL 6005" /></Field>
      <div className="grid-2"><Field label="How many"><NumberInput value={v.qty} min={1} onChange={x => s({ qty: x })} width={160} /></Field><Field label="Price each (ex VAT)"><NumberInput value={v.price} onChange={x => s({ price: x })} prefix="£" width={160} /></Field></div>
      <div className="grid-2"><Field label="Supplier"><input className="input" value={v.supplier} onChange={e => s({ supplier: e.target.value })} /></Field><Field label="Supplier quote number"><input className="input" value={v.ref} onChange={e => s({ ref: e.target.value })} /></Field></div>
      <Field label="Note"><textarea className="input" rows={2} value={v.note} onChange={e => s({ note: e.target.value })} /></Field>
      <div className="hstack" style={{ gap: 20 }}><Check on={v.onDocs} onChange={x => s({ onDocs: x })} label="Show on all documents" /><Check on={v.onDrawing} onChange={x => s({ onDrawing: x })} label="Show on the drawing" /></div>
    </Modal>
  );
}

function SummaryPanel({ it, up, showCost }: { it: Item; up: (p: Partial<Item>) => void; showCost: boolean }) {
  const st = useStore();
  const pr = linePrice(it, st.settings);
  const p = productById(it.productId);
  const rects = paneRects(it);
  const rows: [string, string][] = [
    ['Product', `${nameOf(st.settings, p)} (${p.supplier})`], ['Size', `${it.w} × ${it.h}mm`], ['Job', it.jobType],
    ['Openers', rects.map(r => `${r.letter}: ${r.p.opener === 'fixed' ? 'fixed' : (WINDOW_OPENERS.concat(DOOR_OPENERS).find(o => o.id === r.p.opener)?.label || 'leaf').toLowerCase()}`).join(', ')],
    ['Frame', `${it.frame}, ${it.joint.toLowerCase()} corners`], ['Sash', it.sash], ['Bead', it.bead], ['Cill', it.cill],
    ['Colour outside', it.finish.frame.out], ['Colour inside', it.finish.frame.in],
    ['Glass', [...new Set(rects.map(r => `${r.p.unit}${r.p.texture !== 'Clear' ? `, ${r.p.texture}` : ''}`))].join(' · ')],
    ['Spacer bar', it.spacer], ['Bars', [...new Set(rects.map(r => (r.p.bars === 'none' ? 'None' : `${r.p.barStyle}`)))].join(' · ')],
    ['Handle', it.handle], ...(isDoorKind(p.kind) ? [['Hinges', it.hinge] as [string, string], ['Letterbox', it.letterbox] as [string, string]] : [['Peg stay', it.stay] as [string, string]]), ['Vents', it.vent],
    ['Extras', [...it.extras.map(e => EXTRAS.find(x => x.id === e)?.name || ''), ...it.custom.map(c => c.name)].join(', ') || 'None'],
  ];
  return (
    <div className="vstack" style={{ gap: 14 }}>
      <PanelHead title="Check and price" sub="Everything chosen for this item. This is what goes on the quote." />
      <div className="hstack" style={{ gap: 8 }}>
        <Field label="How many"><select className="input" value={it.qty} onChange={e => up({ qty: +e.target.value })}>{[1, 2, 3, 4, 5, 6, 8, 10, 12].map(n => <option key={n}>{n}</option>)}</select></Field>
        <Field label="Job"><select className="input" value={it.jobType} onChange={e => up({ jobType: e.target.value })}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
      </div>
      <div className="spec">{rows.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      <div className="vstack" style={{ gap: 6, padding: 12, borderRadius: 10, background: 'var(--tint)' }}>
        {showCost && <div className="between small"><span className="t2">Cost price each</span><b>{gbp(itemCost(it, st.settings))}</b></div>}
        {showCost && <div className="between small"><span className="t2">Markup</span><b>{markupFor(st.settings, it)}%</b></div>}
        <div className="between small"><span className="t2">Selling price each (ex VAT)</span><b>{gbp(pr.sell / it.qty)}</b></div>
        <div className="between"><b>Total for {it.qty} (ex VAT)</b><b style={{ fontSize: 17, color: 'var(--primary-dark)' }}>{gbp(pr.sell)}</b></div>
        {!showCost && <span className="tiny muted">Tap the price at the top to see the cost price.</span>}
      </div>
    </div>
  );
}

/* ---------------- small modals ---------------- */
function DimModal({ it, e, onClose, onSave }: { it: Item; e: { kind: 'w' | 'h' | 'col' | 'row'; ci?: number; ri?: number }; onClose: () => void; onSave: (n: Item) => void }) {
  const [w, setW] = useState(it.w), [h, setH] = useState(it.h);
  const [v, setV] = useState(e.kind === 'col' ? it.cols[e.ci!].w : e.kind === 'row' ? it.cols[e.ci!].panes[e.ri!].h : 0);
  const overall = e.kind === 'w' || e.kind === 'h';
  return (
    <Modal title={overall ? 'Change the overall size' : e.kind === 'col' ? `Width of section ${e.ci! + 1}` : 'Height of this pane'} sub="Sizes in millimetres" onClose={onClose} width={460}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => onSave(overall ? setSize(it, w, h) : e.kind === 'col' ? setColW(it, e.ci!, v) : setRowH(it, e.ci!, e.ri!, v))}>Apply</button></>}>
      {overall ? <div className="grid-2"><Field label="Width"><NumberInput value={w} onChange={setW} suffix="mm" width={180} /></Field><Field label="Height"><NumberInput value={h} onChange={setH} suffix="mm" width={180} /></Field></div>
        : <Field label="Size" hint="The pane next to it gets bigger or smaller to keep the overall size the same."><NumberInput value={v} onChange={setV} suffix="mm" width={180} /></Field>}
    </Modal>
  );
}
function BrushModal({ it, others, onClose, onApply }: { it: Item; others: Item[]; onClose: () => void; onApply: (ids: string[], colours: boolean, handles: boolean) => void }) {
  const [ids, setIds] = useState(others.map(o => o.id));
  const [colours, setColours] = useState(true), [handles, setHandles] = useState(true);
  return (
    <Modal title="Copy to other items" sub={`Use the colours and handles of ${it.location} on the rest of the quote`} onClose={onClose} width={560}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!ids.length || (!colours && !handles)} onClick={() => onApply(ids, colours, handles)}><IconWand size={16} />Copy to {ids.length} item{ids.length === 1 ? '' : 's'}</button></>}>
      <div className="hstack" style={{ gap: 20 }}><Check on={colours} onChange={setColours} label={`Colours (${it.finish.frame.out} / ${it.finish.frame.in})`} /><Check on={handles} onChange={setHandles} label={`Handles (${it.handle})`} /></div>
      <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 10 }}>
        {others.map(o => <div key={o.id} className="hstack" style={{ padding: '10px 12px', gap: 12 }}><Check on={ids.includes(o.id)} onChange={v => setIds(x => (v ? [...x, o.id] : x.filter(y => y !== o.id)))} /><span style={{ width: 46, height: 40 }}><WindowDrawing item={o} /></span><div className="vstack" style={{ gap: 1 }}><b>{o.location}</b><span className="tiny muted">{productById(o.productId).name} · {o.finish.frame.out}</span></div></div>)}
      </div>
    </Modal>
  );
}
function RenameModal({ it, onClose, onSave }: { it: Item; onClose: () => void; onSave: (loc: string, jt: string) => void }) {
  const st = useStore();
  const [loc, setLoc] = useState(it.location), [jt, setJt] = useState(it.jobType);
  return (
    <Modal title="Where it goes and the job" onClose={onClose} width={480} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!loc.trim()} onClick={() => onSave(loc.trim(), jt)}>Save</button></>}>
      <Field label="Location in the house"><input className="input" value={loc} onChange={e => setLoc(e.target.value)} /></Field>
      <Field label="Job"><select className="input" value={jt} onChange={e => setJt(e.target.value)}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
    </Modal>
  );
}

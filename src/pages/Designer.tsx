// The item designer, laid out like Framepoint: draw once on graph paper, then OPENERS · PROFILE · FINISH · GLASS · GLAZING · HARDWARE · EXTRAS.
import React, { useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  IconX, IconPlus, IconCheck, IconTrash, IconRuler2, IconSun, IconMoon, IconArrowsMaximize, IconCurrencyPound, IconInfoCircle, IconChevronLeft, IconChevronRight,
  IconBrush, IconWifi, IconWifiOff, IconLock, IconSearch, IconPencil,
} from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import {
  Item, Opener, Pane, BarType, productById, isDoorKind, WINDOW_OPENERS, DOOR_OPENERS, FRAMES, SASHES, MULLIONS, BEADS, JOINTS, CILLS, COLOURS, colourByName, FOIL_NAMES, PAINT_NAMES, PAINT_BASES,
  UNITS, MORE_UNITS, PANEL, TEXTURES, SPACERS, SOLAR, SELF_CLEAN, BAR_TYPES, BAR_STYLES, WIN_HANDLES, DOOR_HANDLES, DOOR_HANDLE_TYPES, HINGES, LETTERBOXES, KNOCKERS, VENTS, STAYS, EXTRAS,
  stylesFor, isSash, linePrice, nameOf, editable, qRef, custName, uid, CustomExtra, pane as mkPane, Col,
} from '../data/qb';
import { setSize, setColW, setRowH, splitV, splitH, MIN } from '../data/shape';
import { WindowDrawing, paneRects } from '../components/Drawing';
import { Modal, Field, Switch, Check, useToast } from '../components/ui';
import { NumberInput, Confirm } from '../components/bits';
import { TextureSample, ALI_SLIDING } from '../components/Texture';
import { familyFor, CD_STYLE_GLASS, PILKINGTON, textureImg } from '../data/catalog';
import { GroupPicker, OptCards, ColourChips, SupVal } from '../components/SupplierOptions';
const famOf = (it: Item) => { const p = productById(it.productId); return familyFor(p.id, p.name, p.range); };

type Tab = 'openers' | 'profile' | 'finish' | 'glass' | 'glazing' | 'hardware' | 'extras';
const TABS: { id: Tab; label: string; pane?: boolean }[] = [
  { id: 'openers', label: 'Openers', pane: true }, { id: 'profile', label: 'Profile' }, { id: 'finish', label: 'Finish' }, { id: 'glass', label: 'Glass', pane: true },
  { id: 'glazing', label: 'Glazing', pane: true }, { id: 'hardware', label: 'Hardware' }, { id: 'extras', label: 'Extras' },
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
  const [modal, setModal] = useState<null | { tab: Tab; ci: number; ri: number }>(null);
  const [view, setView] = useState<'out' | 'in'>('out');
  const [dims, setDims] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [cost, setCost] = useState(false);
  const [offline, setOffline] = useState(false);
  const [info, setInfo] = useState(false);
  const [dimEdit, setDimEdit] = useState<null | { kind: 'w' | 'h' | 'col' | 'row'; ci?: number; ri?: number }>(null);
  const [brush, setBrush] = useState(false);
  const [del, setDel] = useState(false);
  if (!q || !it) return <div style={{ padding: 40 }}>This item could not be found. <Link className="link" to={q ? `/quotes/${q.id}` : '/customers'}>Back</Link></div>;
  const ro = !editable(q);
  const p = productById(it.productId);
  const door = isDoorKind(p.kind);
  const up = (patch: Partial<Item> | ((i: Item) => Partial<Item>)) => { if (!ro) st.setLine(q.id, it.id, patch as any); };
  const replace = (n: Item) => up(() => n);
  const idx = items.findIndex(i => i.id === it.id);
  const price = linePrice(it, st.settings);
  const back = () => nav(`/quotes/${q.id}`);
  const openTab = (t: Tab) => { setTab(t); if (!TABS.find(x => x.id === t)!.pane) setModal({ tab: t, ci: 0, ri: 0 }); };

  return (
    <div className="fpd">
      <div className="fpd-top">
        <img src="images/mark.svg" alt="" style={{ width: 28, height: 28 }} />
        <div className="vstack" style={{ gap: 1, position: 'relative' }}>
          <b style={{ fontSize: 16 }}>{it.location || 'No location'}</b>
          <button className="hstack tiny muted fpd-info" onClick={() => setInfo(!info)}>{nameOf(st.settings, p)}<IconInfoCircle size={14} /></button>
          {info && <InfoPop it={it} ro={ro} onClose={() => setInfo(false)} up={up} onRedraw={() => { up({ drawn: false, w: 0, h: 0, cols: [] }); setInfo(false); }} />}
        </div>
        <span className="tiny muted" style={{ marginLeft: 10 }}>{custName(st.customers.find(c => c.id === q.customer))} · {qRef(q)}</span>
        <span className="ml-auto" />
        {!ro && <button className="btn btn-primary" onClick={() => nav(`/quotes/${q.id}/add`)}>Add Item<IconPlus size={16} /></button>}
        <button className="fp-iconbtn" title="Close" onClick={back}><IconX size={18} /></button>
      </div>
      {ro && <div className="alert warn small" style={{ margin: '10px 20px 0' }}><IconLock size={16} />This quote is locked, so this item can't be changed. Copy the quote to make a new version.</div>}

      {!it.drawn ? (
        <DrawStage it={it} door={door} ro={ro} onDone={n => { replace({ ...n, drawn: true }); setTab('openers'); toast('Item drawn'); }} />
      ) : (
        <>
          <div className="fpd-tabs">
            {TABS.map(t => <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => openTab(t.id)}>{t.label}</button>)}
          </div>
          <div className="fpd-hint small">{TABS.find(t => t.id === tab)!.pane ? <>Tap a pane on the drawing to change its {tab === 'openers' ? 'opener' : tab === 'glass' ? 'glass' : 'glazing'}.</> : <>Tap the drawing or the {TABS.find(t => t.id === tab)!.label.toUpperCase()} tab to make changes.</>} Tap a size to change it.</div>
          <div className="fpd-stage" onClick={() => !TABS.find(t => t.id === tab)!.pane && setModal({ tab, ci: 0, ri: 0 })}>
            <div style={{ width: `${62 * zoom}%`, height: `${78 * zoom}%`, minWidth: 260, margin: 'auto' }}>
              <WindowDrawing item={it} view={view} dims={dims} letters mode={tab}
                onPane={(a, b) => setModal({ tab: TABS.find(t => t.id === tab)!.pane ? tab : tab, ci: a, ri: b })}
                onDim={ro ? undefined : (kind, a, b) => setDimEdit({ kind, ci: a, ri: b })} />
            </div>
          </div>
          <div className="fpd-tools left">
            <button className={`fpd-tool ${view === 'in' ? 'on' : ''}`} title={view === 'out' ? 'Viewed from outside · tap for inside' : 'Viewed from inside · tap for outside'} onClick={() => setView(view === 'out' ? 'in' : 'out')}>{view === 'out' ? <IconSun size={19} /> : <IconMoon size={19} />}</button>
            <button className={`fpd-tool ${dims ? 'on' : ''}`} title="Dimensions and opening lines" onClick={() => setDims(!dims)}><IconRuler2 size={19} /></button>
            <button className="fpd-tool" title="Fit to screen" onClick={() => setZoom(1)}><IconArrowsMaximize size={19} /></button>
            <button className={`fpd-tool price ${cost ? 'on' : ''}`} title={cost ? 'Showing cost price' : 'Showing selling price · tap for cost price'} onClick={() => setCost(!cost)}><IconCurrencyPound size={17} />{gbp((cost ? price.cost : price.sell) / it.qty)}<span className="tiny">{cost ? 'cost' : 'ex VAT'}</span></button>
            <span className="tiny muted" style={{ marginLeft: 6 }}>{view === 'out' ? 'Viewed from outside' : 'Viewed from inside'}</span>
          </div>
          <div className="fpd-tools right">
            {!ro && items.length > 1 && <button className="fpd-tool brush" title="Global changes: apply this item's finish or handles to all items in quote" onClick={() => setBrush(true)}><IconBrush size={19} /></button>}
            {!ro && <button className="fpd-tool danger" title="Delete item" onClick={() => setDel(true)}><IconTrash size={19} /></button>}
            <button className={`fpd-tool ${offline ? 'on' : ''}`} title={offline ? 'Working offline' : 'Online'} onClick={() => { setOffline(!offline); toast(offline ? 'Back online · changes saved' : 'Working offline · changes will save when you are back online'); }}>{offline ? <IconWifiOff size={19} /> : <IconWifi size={19} />}</button>
          </div>
        </>
      )}
      <div className="fpd-foot">
        <button className="fp-iconbtn" disabled={idx <= 0} onClick={() => nav(`/quotes/${q.id}/item/${items[idx - 1].id}`)} aria-label="Previous item"><IconChevronLeft size={17} /></button>
        <span className="small b">Item {idx + 1} of {items.length}</span>
        <button className="fp-iconbtn" disabled={idx >= items.length - 1} onClick={() => nav(`/quotes/${q.id}/item/${items[idx + 1].id}`)} aria-label="Next item"><IconChevronRight size={17} /></button>
      </div>

      {modal && it.drawn && (
        <fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0 }}>
          {modal.tab === 'openers' && <OpenerModal it={it} door={door} ci={modal.ci} ri={modal.ri} up={up} onClose={() => setModal(null)} />}
          {modal.tab === 'profile' && <ProfileModal it={it} up={up} onClose={() => setModal(null)} />}
          {modal.tab === 'finish' && <FinishModal it={it} up={up} onClose={() => setModal(null)} />}
          {modal.tab === 'glass' && <GlassModal it={it} ci={modal.ci} ri={modal.ri} up={up} onClose={() => setModal(null)} />}
          {modal.tab === 'glazing' && <GlazingModal it={it} ci={modal.ci} ri={modal.ri} up={up} onClose={() => setModal(null)} />}
          {modal.tab === 'hardware' && <HardwareModal it={it} kind={p.kind} up={up} onClose={() => setModal(null)} />}
          {modal.tab === 'extras' && <ExtrasModal it={it} door={door} up={up} onClose={() => setModal(null)} />}
        </fieldset>
      )}
      {dimEdit && <DimModal it={it} e={dimEdit} onClose={() => setDimEdit(null)} onSave={n => { replace(n); setDimEdit(null); }} />}
      {brush && <BrushModal it={it} others={items.filter(i => i.id !== it.id)} onClose={() => setBrush(false)} onApply={(ids, what) => {
        ids.forEach(id => st.setLine(q.id, id, (l: any) => (what === 'finish' ? { finish: JSON.parse(JSON.stringify(it.finish)) } : { handle: isDoorKind(productById(l.productId).kind) === door ? it.handle : l.handle, hinge: it.hinge })));
        toast(`${what === 'finish' ? 'Finish' : 'Handles'} applied to ${ids.length} item${ids.length === 1 ? '' : 's'}`); setBrush(false);
      }} />}
      {del && <Confirm title="Delete item?" danger cta="Delete item" body={<>{it.location} · {nameOf(st.settings, p)} will be removed from quote {qRef(q)}.</>} onClose={() => setDel(false)} onYes={() => { st.removeLine(q.id, it.id); toast('Item deleted'); back(); }} />}
    </div>
  );
}

function InfoPop({ it, ro, up, onClose, onRedraw }: { it: Item; ro: boolean; up: (p: Partial<Item>) => void; onClose: () => void; onRedraw: () => void }) {
  const st = useStore();
  const p = productById(it.productId);
  const [loc, setLoc] = useState(it.location), [jt, setJt] = useState(it.jobType);
  const [redraw, setRedraw] = useState(false);
  return (
    <div className="popover" style={{ left: 0, right: 'auto', top: 44, width: 340, padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="vstack" style={{ gap: 2 }}><b>{nameOf(st.settings, p)}</b><span className="tiny muted">{p.range} · made by {p.supplier}</span></div>
      <fieldset disabled={ro} style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Field label="Location"><input className="input" value={loc} onChange={e => setLoc(e.target.value)} /></Field>
        <Field label="Job type"><select className="input" value={jt} onChange={e => setJt(e.target.value)}>{st.settings.jobTypes.map(j => <option key={j.id}>{j.name}</option>)}</select></Field>
        <div className="hstack" style={{ gap: 8 }}>
          <button className="btn btn-grey btn-sm" onClick={() => setRedraw(true)}><IconPencil size={14} />Redraw item</button>
          <button className="btn btn-grey btn-sm ml-auto" onClick={onClose}>Close</button>
          <button className="btn btn-primary btn-sm" disabled={!loc.trim()} onClick={() => { up({ location: loc.trim(), jobType: jt }); onClose(); }}>Save</button>
        </div>
      </fieldset>
      {redraw && <Confirm title="Redraw item?" body="The drawing, openers, glass and glazing for this item are cleared. Finish, hardware and extras stay." cta="Redraw item" onClose={() => setRedraw(false)} onYes={onRedraw} />}
    </div>
  );
}

/* ---------------- draw once ---------------- */
type Shape = { w: number; h: number; cols: Col[] };
function DrawStage({ it, door, ro, onDone }: { it: Item; door: boolean; ro: boolean; onDone: (n: Item) => void }) {
  const toast = useToast();
  const p = productById(it.productId);
  const styles = stylesFor(p);
  const unit = door ? 'DG Toughened' : undefined;
  const sashWin = isSash(p);
  const facetPreset = (): Shape | null => { if (!it.coupled) return null; const n = it.coupled.facets, fw = n > 4 ? 600 : 800, h = 1200; return { w: fw * n, h, cols: Array.from({ length: n }, () => ({ w: fw, panes: [mkPane(h, 'fixed', unit)] })) }; };
  const [shape, setShape] = useState<Shape | null>(facetPreset);
  const [pickStyle, setPickStyle] = useState(door);
  const fam = familyFor(p.id, p.name, p.range);
  const [doorStyle, setDoorStyle] = useState(it.doorStyle);
  const [drag, setDrag] = useState<null | { pts: [number, number][] }>(null);
  const svg = useRef<SVGSVGElement>(null);
  const W = 5000, H = 3200;
  const off = shape ? { x: (W - shape.w) / 2, y: (H - shape.h) / 2 - 100 } : { x: 0, y: 0 };
  const pt = (e: React.PointerEvent): [number, number] => { const s = svg.current!; const r = s.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const toItem = (s: Shape): Item => ({ ...it, ...s, doorStyle });
  const finish = (pts: [number, number][]) => {
    const xs = pts.map(a => a[0]), ys = pts.map(a => a[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    if (!shape) {
      const w = Math.round((maxX - minX) / 10) * 10, h = Math.round((maxY - minY) / 10) * 10;
      if (w < 300 || h < 300) { toast('Initial frame design should not be too narrow or too short. Please try again'); return; }
      const half = Math.round(h / 20) * 10;
      setShape({ w, h, cols: [{ w, panes: sashWin ? [mkPane(half), mkPane(h - half)] : [mkPane(h, 'fixed', unit)] }] });
      return;
    }
    const a = pts[0], b = pts[pts.length - 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    if (Math.hypot(dx, dy) < 120) return;
    const lx = (a[0] + b[0]) / 2 - off.x, ly = (a[1] + b[1]) / 2 - off.y;
    const base = toItem(shape);
    if (Math.abs(dx) < Math.abs(dy)) {
      if (lx < MIN || lx > shape.w - MIN) { toast('Draw the line inside the frame, away from the edge'); return; }
      let x = 0; const ci = shape.cols.findIndex(c => { const hit = lx > x && lx < x + c.w; if (!hit) x += c.w; return hit; });
      if (ci < 0) return;
      const n = splitV(base, ci, lx - x); setShape({ w: n.w, h: n.h, cols: n.cols });
    } else {
      if (ly < MIN || ly > shape.h - MIN) { toast('Draw the line inside the frame, away from the edge'); return; }
      const across = Math.abs(dx) > shape.w * 0.7;
      let x = 0; const ci = Math.max(0, shape.cols.findIndex(c => { const hit = lx > x && lx < x + c.w; if (!hit) x += c.w; return hit; }));
      const n = splitH(base, ci, 0, ly, across); setShape({ w: n.w, h: n.h, cols: n.cols });
    }
  };
  const grid: React.ReactNode[] = [];
  for (let x = 0; x <= W; x += 100) grid.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={H} stroke={x % 500 ? '#e4ece9' : '#cfdcd7'} strokeWidth={x % 500 ? 3 : 5} />);
  for (let y = 0; y <= H; y += 100) grid.push(<line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} stroke={y % 500 ? '#e4ece9' : '#cfdcd7'} strokeWidth={y % 500 ? 3 : 5} />);
  const rects = shape ? paneRects(toItem(shape)) : [];
  return (
    <>
      <div className="fpd-hint small">{!shape ? (door ? 'Select a door style to start.' : sashWin ? 'Draw the outline of the sash window on the grid. The top and bottom sashes are added for you.' : 'Draw the outline of the frame on the grid.') : it.coupled ? <><b>{it.coupled.type} · {it.coupled.facets} facet{it.coupled.facets === 1 ? '' : 's'}</b> — draw a line on a facet to add mullions or transoms. Tap the green tick when you're done; change sizes after.</> : <><b>Midrail, mullions and transoms</b> — draw a line on top of the drawing to add one. Tap the green tick when you're done.</>}</div>
      <div className="fpd-stage" style={{ padding: 0 }}>
        <svg ref={svg} viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%', touchAction: 'none', userSelect: 'none', cursor: ro ? 'default' : 'crosshair' }}
          onPointerDown={e => { if (ro || pickStyle) return; (e.target as Element).setPointerCapture?.(e.pointerId); setDrag({ pts: [pt(e)] }); }}
          onPointerMove={e => drag && setDrag({ pts: [...drag.pts, pt(e)] })}
          onPointerUp={() => { if (drag) { finish(drag.pts); setDrag(null); } }}>
          {grid}
          {shape && (
            <g transform={`translate(${off.x} ${off.y})`}>
              <rect x={0} y={0} width={shape.w} height={shape.h} fill="#fff" stroke="#0b6e5c" strokeWidth={14} />
              {rects.map(r => <rect key={`${r.ci}-${r.ri}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="#dfeef0" stroke="#0b6e5c" strokeWidth={8} />)}
              {rects.map(r => <text key={`t${r.ci}-${r.ri}`} x={r.x + r.w / 2} y={r.y + r.h / 2 + 40} textAnchor="middle" fontSize={110} fontWeight={700} fill="#0b6e5c" opacity={0.6}>{r.letter}</text>)}
              <text x={shape.w / 2} y={-60} textAnchor="middle" fontSize={110} fontWeight={600} fill="#0b6e5c">{shape.w}</text>
              <text x={shape.w + 60} y={shape.h / 2} fontSize={110} fontWeight={600} fill="#0b6e5c">{shape.h}</text>
            </g>
          )}
          {drag && drag.pts.length > 1 && <polyline points={drag.pts.map(a => a.join(',')).join(' ')} fill="none" stroke="#00c7a1" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />}
        </svg>
      </div>
      <div className="fpd-tools right">
        <button className="fpd-tool danger" title="Delete drawing" disabled={!shape || ro} onClick={() => { setShape(facetPreset()); if (door) setPickStyle(true); }}><IconTrash size={19} /></button>
        <button className="fpd-tool ok" title="Confirm drawing" disabled={!shape || ro} onClick={() => shape && onDone(toItem(shape))}><IconCheck size={22} /></button>
      </div>
      {pickStyle && (
        <Modal title={fam?.stylesTitle || 'Select Door Style'} sub={nameOf2(p)} onClose={() => setPickStyle(false)} width={860}>
          {fam?.styles && <><div className="sup-head"><span className="tag">{fam.supplier}</span><b>{fam.stylesTitle === 'Select Panel' ? 'Door panels' : 'Door styles'}</b><span className="muted">· {fam.styles.length} from the {fam.brochure} brochure</span></div>
            <div style={{ maxHeight: 440, minHeight: 250, flexShrink: 0, overflowY: 'auto' }}><OptCards tall cover={false} options={fam.styles} value={doorStyle} onChange={v => { setDoorStyle(v as string); setShape(styles[0].make(p)); setPickStyle(false); }} /></div>
            <span className="small b">Or start from a plain door shape</span></>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {styles.map(s => { const sh = s.make(p); return (
              <button key={s.id} className="opt" style={{ flexDirection: 'column', height: 200, gap: 8 }} onClick={() => { setShape(sh); setDoorStyle(undefined); setPickStyle(false); }}>
                <span style={{ height: 150, width: '100%' }}><WindowDrawing item={{ ...it, ...sh, drawn: true }} height={150} /></span><span className="small b">{s.label}</span>
              </button>); })}
          </div>
          <div className="alert info small"><IconInfoCircle size={16} />Midrail, mullions and transoms — draw on top of the image to add.</div>
        </Modal>
      )}
    </>
  );
}
const nameOf2 = (p: ReturnType<typeof productById>) => p.name;

/* ---------------- small helpers ---------------- */
function MTabs({ items, value, onChange }: { items: { id: string; label: string; off?: boolean }[]; value: string; onChange: (v: any) => void }) {
  return <div className="fp-tabs" style={{ marginTop: -6 }}>{items.map(i => <button key={i.id} className={value === i.id ? 'on' : ''} onClick={() => onChange(i.id)}>{i.label}</button>)}</div>;
}
function Choice({ options, value, onChange, cols = 2, render }: { options: string[]; value: string; onChange: (v: string) => void; cols?: number; render?: (o: string) => React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: 8 }}>
      {options.map(o => <button key={o} className={`opt ${o === value ? 'on' : ''}`} onClick={() => onChange(o)}>{render ? render(o) : o}{o === value && <IconCheck size={14} className="opt-tick" />}</button>)}
    </div>
  );
}
const NA = ({ what }: { what: string }) => <div className="alert info small"><IconInfoCircle size={16} />{what} is not available for this product.</div>;
const paneLetter = (it: Item, ci: number, ri: number) => paneRects(it).find(r => r.ci === ci && r.ri === ri)?.letter || 'A';
const setPanes = (it: Item, keys: string[], patch: Partial<Pane>): Partial<Item> => ({ cols: it.cols.map((c, a) => ({ ...c, panes: c.panes.map((pn, b) => (keys.includes(`${a}-${b}`) ? { ...pn, ...patch } : pn)) })) });
const allKeys = (it: Item) => paneRects(it).map(r => `${r.ci}-${r.ri}`);

/* ---------------- OPENERS ---------------- */
const OpenerIcon = ({ o }: { o: Opener }) => {
  const pts: Record<string, string> = { left: '34,6 6,26 34,46', right: '6,6 34,26 6,46', top: '6,46 20,6 34,46', 'in-left': '34,6 6,26 34,46', 'in-right': '6,6 34,26 6,46', 'out-left': '34,6 6,26 34,46', 'out-right': '6,6 34,26 6,46' };
  return (
    <svg viewBox="0 0 40 52" width={34} height={44}><rect x="2" y="2" width="36" height="48" rx="2" fill="#ebf7f3" stroke="#0b6e5c" strokeWidth="2.5" />
      {pts[o] && <polyline points={pts[o]} fill="none" stroke="#00c7a1" strokeWidth="2.5" strokeDasharray={o.startsWith('in-') ? '4 3' : undefined} />}
      {o === 'dummy' && <rect x="8" y="8" width="24" height="36" fill="none" stroke="#0b6e5c" strokeWidth="2" />}</svg>
  );
};
function OpenerModal({ it, door, ci, ri, up, onClose }: { it: Item; door: boolean; ci: number; ri: number; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const pane = it.cols[ci]?.panes[ri];
  const [o, setO] = useState<Opener>(pane?.opener || 'fixed');
  const [noSpecial, setNoSpecial] = useState(true);
  const [special, setSpecial] = useState('Fire escape hinges');
  const L = paneLetter(it, ci, ri);
  const opts = door ? DOOR_OPENERS : WINDOW_OPENERS;
  const apply = (v: Opener) => { up(setPanes(it, [`${ci}-${ri}`], { opener: v })); onClose(); };
  return (
    <Modal title={door ? 'Manage Door Opener' : `Opener at Pane ${L}`} onClose={onClose} width={560}
      footer={<><button className="btn btn-grey" onClick={() => apply('fixed')}>Remove Opener</button><span className="ml-auto" /><button className="btn btn-grey" onClick={onClose}>Close</button><button className="btn btn-primary" onClick={() => apply(o)}>Apply</button></>}>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${door ? 2 : 4}, 1fr)`, gap: 10 }}>
        {opts.map(x => <button key={x.id} className={`opt ${o === x.id ? 'on' : ''}`} style={{ flexDirection: 'column', height: 104, gap: 8 }} onClick={() => setO(x.id)}><OpenerIcon o={x.id} /><span className="small">{x.label}</span></button>)}
      </div>
      {!door && (
        <>
          <span className="hstack small" style={{ gap: 8 }}><Switch on={noSpecial} onChange={setNoSpecial} />No Special Openers</span>
          {!noSpecial && <Choice options={['Fire escape hinges', 'Easy clean hinges', 'Restricted opening']} value={special} onChange={setSpecial} cols={3} />}
        </>
      )}
      {o === 'fixed' && <span className="small muted">Pane {L} is fixed (no opener).</span>}
    </Modal>
  );
}

/* ---------------- PROFILE ---------------- */
function ProfileModal({ it, up, onClose }: { it: Item; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const [t, setT] = useState<'frame' | 'sash' | 'mullion' | 'bead' | 'cill'>('frame');
  const [v, setV] = useState({ frame: it.frame, sash: it.sash, mullion: it.mullion, joint: it.joint, bead: it.bead, cill: it.cill, same: it.sameAllSides });
  const s = (p: Partial<typeof v>) => setV(x => ({ ...x, ...p }));
  const label = { frame: 'Frame', sash: 'Sash', mullion: 'Mullion', bead: 'Bead', cill: 'Cill' }[t];
  return (
    <Modal title="Manage Profile" onClose={onClose} width={600}
      footer={<><button className="btn btn-grey" onClick={onClose}>Close</button><button className="btn btn-primary" onClick={() => { up({ frame: v.frame, sash: v.sash, mullion: v.mullion, joint: v.joint, bead: v.bead, cill: v.cill, sameAllSides: v.same }); onClose(); }}>Apply {label} Profile</button></>}>
      <MTabs value={t} onChange={setT} items={[{ id: 'frame', label: 'Frame' }, { id: 'sash', label: 'Sash' }, { id: 'mullion', label: 'Mullion' }, { id: 'bead', label: 'Bead' }, { id: 'cill', label: 'Cill' }]} />
      {t === 'frame' && <><span className="hstack small" style={{ gap: 8 }}><Switch on={v.same} onChange={x => s({ same: x })} />Same frame on all sides</span><Choice options={FRAMES} value={v.frame} onChange={x => s({ frame: x })} /></>}
      {t === 'sash' && <><span className="hstack small" style={{ gap: 8 }}><Switch on={v.same} onChange={x => s({ same: x })} />Same sash on all sides</span><Choice options={SASHES} value={v.sash} onChange={x => s({ sash: x })} /></>}
      {t === 'mullion' && <><Choice options={MULLIONS} value={v.mullion} onChange={x => s({ mullion: x })} cols={3} /><Field label="Transom/Mullion joint type"><Choice options={JOINTS} value={v.joint} onChange={x => s({ joint: x })} /></Field></>}
      {t === 'bead' && <Choice options={BEADS} value={v.bead} onChange={x => s({ bead: x })} />}
      {t === 'cill' && <Choice options={CILLS} value={v.cill} onChange={x => s({ cill: x })} cols={4} />}
    </Modal>
  );
}

/* ---------------- FINISH ---------------- */
const shade2 = (hex: string) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, v - 14)); return `rgb(${f((n >> 16) & 255)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const sw = (name: string) => { const c = colourByName(name); return c.grain ? `repeating-linear-gradient(100deg, ${c.hex} 0 6px, ${shade2(c.hex)} 6px 8px)` : c.hex; };
function Swatch({ out, inn, label, on, onClick }: { out: string; inn: string; label: string; on: boolean; onClick: () => void }) {
  return (
    <button className={`swatch ${on ? 'on' : ''}`} onClick={onClick} title={label}>
      <span className="chipc" style={{ background: out === inn ? sw(out) : `linear-gradient(135deg, transparent 50%, ${colourByName(inn).hex} 50%), ${sw(out)}` }} />
      <span className="tiny">{label}</span>
    </button>
  );
}
function FinishModal({ it, up, onClose }: { it: Item; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const [parts, setParts] = useState({ frame: true, sash: true, cill: true });
  const fam = famOf(it);
  const [type, setType] = useState<string>(fam?.colours ? 'supplier' : colourByName(it.finish.frame.out).kind === 'Foil' ? 'foils' : colourByName(it.finish.frame.out).kind === 'Paint' ? 'paints' : 'white');
  const [sel, setSel] = useState({ out: it.finish.frame.out, in: it.finish.frame.in });
  const [base, setBase] = useState(PAINT_BASES[0]);
  const [same, setSame] = useState(it.finish.frame.out === it.finish.frame.in);
  const [find, setFind] = useState(''), [ran, setRan] = useState('');
  const apply = (which: { frame: boolean; sash: boolean; cill: boolean }) => {
    const f = JSON.parse(JSON.stringify(it.finish));
    if (which.frame) f.frame = { ...sel }; if (which.sash) f.sash = { ...sel }; if (which.cill) f.cill = sel.out;
    up({ finish: f }); onClose();
  };
  const results = ran ? COLOURS.filter(c => c.name.toLowerCase().includes(ran.toLowerCase()) || (/ral\s*7016/i.test(ran) && /anthracite/i.test(c.name)) || (/ral\s*9005/i.test(ran) && /black/i.test(c.name)) || (/ral\s*9016/i.test(ran) && /white/i.test(c.name))) : [];
  return (
    <Modal title="Manage Frame Finish" onClose={onClose} width={820}
      footer={<><button className="btn btn-grey" onClick={onClose}>Close</button><span className="ml-auto" /><button className="btn btn-outline" disabled={!parts.frame && !parts.sash && !parts.cill} onClick={() => apply(parts)}>Apply to Frame</button><button className="btn btn-primary" onClick={() => apply({ frame: true, sash: true, cill: true })}>Apply to Item</button></>}>
      <div className="hstack" style={{ gap: 22 }}>
        {(['frame', 'sash', 'cill'] as const).map(k => <Check key={k} on={parts[k]} onChange={v => setParts(x => ({ ...x, [k]: v }))} label={<b className="small" style={{ letterSpacing: '.5px' }}>{k.toUpperCase()}</b>} />)}
        <span className="hstack small ml-auto" style={{ gap: 8 }}><span className="chipc" style={{ width: 26, height: 26, borderRadius: 6, background: sw(sel.out), border: '1px solid var(--border)' }} /><b>{sel.out}</b>{sel.in !== sel.out && <span className="muted">outside · {sel.in} inside</span>}</span>
      </div>
      <MTabs value={type} onChange={setType} items={[...(fam?.colours ? [{ id: 'supplier', label: fam.id === 'compdoor' ? 'Door Colours' : `${fam.supplier} Colours` }] : []), ...(fam?.frameColours ? [{ id: 'supframe', label: 'Frame Colours' }] : []), { id: 'white', label: 'Smooth White' }, { id: 'foils', label: 'Foils' }, { id: 'paints', label: 'Paints' }, { id: 'search', label: 'Search more paints' }]} />
      <div style={{ maxHeight: 380, overflowY: 'auto' }}>
        {(type === 'supplier' || type === 'supframe') && fam && (
          <div className="vstack" style={{ gap: 10 }}>
            <div className="sup-head"><span className="tag">{fam.supplier}</span><b>{type === 'supframe' ? 'Outer frame colours' : 'Colours from the brochure'}</b>{/on white/i.test(sel.out) && <span className="muted">· colour outside, white inside</span>}</div>
            <div className="sw-grid">{(type === 'supframe' ? fam.frameColours! : fam.colours!).map(c => { const inn = /on white/i.test(c.name) || /outside only/i.test(c.name) ? 'Smooth White' : c.name; return <Swatch key={c.id} out={c.name} inn={inn} label={c.note ? `${c.name} · ${c.note}` : c.name} on={sel.out === c.name} onClick={() => { setSel({ out: c.name, in: inn }); if (type === 'supframe') setParts({ frame: true, sash: false, cill: true }); else if (fam.frameColours) setParts({ frame: false, sash: true, cill: false }); }} />; })}</div>
          </div>
        )}
        {type === 'white' && <div className="sw-grid"><Swatch out="Smooth White" inn="Smooth White" label="Smooth White" on={sel.out === 'Smooth White' && sel.in === 'Smooth White'} onClick={() => setSel({ out: 'Smooth White', in: 'Smooth White' })} /></div>}
        {type === 'foils' && (
          <div className="sw-grid">
            {FOIL_NAMES.flatMap(f => [[f, f, f], [f, 'Smooth White', `${f} & Smooth White`], [f, 'White Grain', `${f} & White Grain`]]).filter(([o, i]) => !(o === i && o === 'White Grain') && !(o === 'White Grain' && i === 'White Grain')).map(([o, i, l]) => <Swatch key={l} out={o} inn={i} label={l} on={sel.out === o && sel.in === i} onClick={() => setSel({ out: o, in: i })} />)}
          </div>
        )}
        {type === 'paints' && (
          <div className="vstack" style={{ gap: 12 }}>
            <Field label="Base"><Choice options={PAINT_BASES} value={base} onChange={setBase} cols={3} /></Field>
            <span className="hstack small" style={{ gap: 8 }}><Switch on={same} onChange={v => { setSame(v); setSel(x => ({ out: x.out, in: v ? x.out : 'Smooth White' })); }} />Same finish on both sides</span>
            <div className="sw-grid">{PAINT_NAMES.map(n => <Swatch key={n} out={n} inn={same ? n : 'Smooth White'} label={n} on={sel.out === n} onClick={() => setSel({ out: n, in: same ? n : 'Smooth White' })} />)}</div>
          </div>
        )}
        {type === 'search' && (
          <div className="vstack" style={{ gap: 12 }}>
            <div className="hstack" style={{ gap: 8 }}><div className="input-icon" style={{ flex: 1 }}><IconSearch size={16} /><input className="input" placeholder="Search by name or RAL number" value={find} onChange={e => setFind(e.target.value)} onKeyDown={e => e.key === 'Enter' && setRan(find)} /></div><button className="btn btn-primary" disabled={!find.trim()} onClick={() => setRan(find)}>Search now</button></div>
            {ran && (results.length ? <div className="sw-grid">{results.map(c => <Swatch key={c.name} out={c.name} inn={c.name} label={c.name} on={sel.out === c.name} onClick={() => setSel({ out: c.name, in: c.name })} />)}</div> : <div className="alert info small"><IconInfoCircle size={16} />No paints found for “{ran}”. Ask the manufacturer for a price and add it as a custom extra.</div>)}
          </div>
        )}
      </div>
    </Modal>
  );
}

/* ---------------- GLASS ---------------- */
function GlassModal({ it, ci, ri, up, onClose }: { it: Item; ci: number; ri: number; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const pane = it.cols[ci]?.panes[ri] || it.cols[0].panes[0];
  const L = paneLetter(it, ci, ri);
  const fam = famOf(it);
  const [t, setT] = useState<string>('panes');
  const [ds, setDs] = useState({ doorStyle: it.doorStyle, doorGlass: it.doorGlass, backing: it.backing });
  const [kind, setKind] = useState<'dg' | 'tg' | 'panel'>(pane.unit === PANEL ? 'panel' : pane.unit.startsWith('TG') ? 'tg' : 'dg');
  const [unit, setUnit] = useState(pane.unit);
  const [more, setMore] = useState(false);
  const [tex, setTex] = useState(pane.texture);
  const [v, setV] = useState({ spacer: it.spacer, solar: it.solar, selfClean: it.selfClean });
  const [selKeys, setSelKeys] = useState<string[]>([`${ci}-${ri}`]);
  const rects = paneRects(it);
  const prod = productById(it.productId);
  const texList = [...TEXTURES, ...(prod.range === 'Aluminium' && prod.kind === 'patio' ? ALI_SLIDING : [])];
  const doorPane = isDoorKind(prod.kind) && pane.opener !== 'fixed';
  const list = kind === 'tg' ? MORE_UNITS.filter(u => u.startsWith('TG')) : more ? [...UNITS, ...MORE_UNITS.filter(u => !u.startsWith('TG'))] : UNITS;
  const apply = (keys: string[]) => { up({ ...setPanes(it, keys, { unit: kind === 'panel' ? PANEL : unit, texture: tex }), ...v, ...(doorPane && fam?.styles ? ds : {}) }); onClose(); };
  const styleGlass = fam?.doorGlass ? (ds.doorStyle && CD_STYLE_GLASS[ds.doorStyle] ? fam.doorGlass.filter(g => CD_STYLE_GLASS[ds.doorStyle!].includes(g.name)) : fam.doorGlass) : [];
  const doorTabs = doorPane && fam?.styles ? [{ id: 'style', label: fam.stylesTitle === 'Select Panel' ? 'Door Panel' : 'Door Style' }, ...(fam.doorGlass ? [{ id: 'dglass', label: 'Door Glass' }, { id: 'backing', label: 'Backing Glass' }] : [])] : [];
  const pk = PILKINGTON.map(x => x.name);
  return (
    <Modal title={doorPane ? 'Glass at Door Pane Master' : `Glass at Pane ${L}`} onClose={onClose} width={760}
      footer={rects.length > 1 ? <><button className="btn btn-grey" onClick={onClose}>Done</button><span className="ml-auto" /><button className="btn btn-outline" onClick={() => apply([`${ci}-${ri}`])}>Apply to Pane</button><button className="btn btn-outline" disabled={!selKeys.length} onClick={() => apply(selKeys)}>Apply to Selected ({selKeys.length})</button><button className="btn btn-primary" onClick={() => apply(allKeys(it))}>Apply to All</button></> : <><span className="ml-auto" /><button className="btn btn-grey" onClick={onClose}>Done</button><button className="btn btn-primary" onClick={() => apply([`${ci}-${ri}`])}>Apply to Pane</button><span className="mr-auto" /></>}>
      <MTabs value={t} onChange={setT} items={[{ id: 'panes', label: 'Panes' }, ...doorTabs, { id: 'textures', label: 'Textures' }, { id: 'spacers', label: 'Spacer Bars' }, { id: 'solar', label: 'Solar Control' }, { id: 'self', label: 'Self Clean' }]} />
      {t === 'style' && fam?.styles && <div style={{ maxHeight: 400, minHeight: 250, flexShrink: 0, overflowY: 'auto' }}><OptCards tall options={fam.styles} value={ds.doorStyle} onChange={x => setDs(d => ({ ...d, doorStyle: x as string, doorGlass: d.doorGlass && CD_STYLE_GLASS[x as string] && !CD_STYLE_GLASS[x as string].includes(d.doorGlass) ? undefined : d.doorGlass }))} /></div>}
      {t === 'dglass' && <><div className="sup-head"><span className="tag">{fam!.supplier}</span><b>Decorative glass{ds.doorStyle ? ` for ${ds.doorStyle}` : ''}</b><span className="muted">· {styleGlass.length} options</span></div>
        {ds.doorStyle && !CD_STYLE_GLASS[ds.doorStyle] ? <div className="alert info small"><IconInfoCircle size={16} />{ds.doorStyle} is a solid door, so it has no decorative glass.</div> : <div style={{ maxHeight: 380, overflowY: 'auto' }}><OptCards options={styleGlass} value={ds.doorGlass} onChange={x => setDs(d => ({ ...d, doorGlass: x as string }))} /></div>}</>}
      {t === 'backing' && fam?.backingGlass && <><span className="small t2">The obscure glass behind the decorative glass.</span><div className="tex-grid">{fam.backingGlass.map(x => <button key={x} className={`tex-card ${ds.backing === x ? 'on' : ''}`} onClick={() => setDs(d => ({ ...d, backing: x }))}><TextureSample name={x} /><span className="small">{x}</span></button>)}</div></>}
      {t === 'panes' && (
        <>
          <div className="seg" style={{ alignSelf: 'flex-start' }}>{([['dg', 'Double glazed'], ['tg', 'Triple glazed'], ['panel', 'Panel']] as const).map(([k, l]) => <button key={k} className={kind === k ? 'on' : ''} onClick={() => { setKind(k); if (k === 'tg') setUnit('TG Annealed'); if (k === 'dg') setUnit(UNITS[0]); }}>{l}</button>)}</div>
          {kind !== 'panel' ? <>
            <span className="small t2">Choose a standard sealed unit from {list.length} available</span>
            <Choice options={list} value={unit} onChange={setUnit} cols={3} />
            {kind === 'dg' && <button className="link" style={{ alignSelf: 'flex-start' }} onClick={() => setMore(!more)}>{more ? 'View fewer units' : 'View more units'}</button>}
          </> : <span className="small muted">A solid panel instead of glass.</span>}
        </>
      )}
      {t === 'textures' && <div style={{ maxHeight: 420, overflowY: 'auto' }} className="vstack">
        {(['Any Room', 'Eternal', 'Icon'] as const).map(col => <div key={col} className="vstack" style={{ gap: 8 }}><div className="sup-head"><span className="tag">Texture by Pilkington</span><b>{col} collection</b><span className="muted">· dots show the privacy level (1 to 5)</span></div><div className="tex-grid">{PILKINGTON.filter(x => x.collection === col).map(x => <button key={x.name} className={`tex-card ${tex === x.name ? 'on' : ''}`} onClick={() => setTex(x.name)}><TextureSample name={x.name} /><span className="small">{x.name}</span></button>)}</div></div>)}
        <div className="sup-head"><b>Other textures</b></div>
        <div className="tex-grid">{texList.filter(x => !pk.includes(x)).map(x => <button key={x} className={`tex-card ${tex === x ? 'on' : ''}`} onClick={() => setTex(x)}><TextureSample name={x} /><span className="small">{x}</span></button>)}</div>
      </div>}
      {t === 'spacers' && <Choice options={SPACERS} value={v.spacer} onChange={x => setV(s => ({ ...s, spacer: x }))} cols={3} render={o => <span className="vstack" style={{ alignItems: 'center', gap: 8, padding: '6px 0' }}><svg width="90" height="40" viewBox="0 0 90 40"><rect x="0" y="0" width="90" height="40" fill="#cfe0f3" /><rect x="0" y="16" width="90" height="8" fill={/Black/.test(o) ? '#1e1e1e' : /Grey/.test(o) ? '#7d8487' : '#f4f4f2'} stroke="#9aa3a6" /><rect x="0" y="0" width="90" height="4" fill="#9fb9d6" /><rect x="0" y="36" width="90" height="4" fill="#9fb9d6" /></svg><span>{o}</span></span>} />}
      {t === 'solar' && <Choice options={SOLAR} value={v.solar} onChange={x => setV(s => ({ ...s, solar: x }))} />}
      {t === 'self' && <Choice options={SELF_CLEAN} value={v.selfClean} onChange={x => setV(s => ({ ...s, selfClean: x }))} />}
      {rects.length > 1 && (
        <div className="hstack" style={{ gap: 6, flexWrap: 'wrap' }}><span className="tiny muted">Selected panes:</span>
          {rects.map(r => { const k = `${r.ci}-${r.ri}`; return <button key={k} className={`chip ${selKeys.includes(k) ? 'on' : ''}`} onClick={() => setSelKeys(x => (x.includes(k) ? x.filter(y => y !== k) : [...x, k]))}>{r.letter}</button>; })}
        </div>
      )}
    </Modal>
  );
}

/* ---------------- GLAZING ---------------- */
function GlazingModal({ it, ci, ri, up, onClose }: { it: Item; ci: number; ri: number; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const pane = it.cols[ci]?.panes[ri] || it.cols[0].panes[0];
  const L = paneLetter(it, ci, ri);
  const [type, setType] = useState<BarType>(pane.bars === 'none' ? 'georgian' : pane.bars);
  const [style, setStyle] = useState(pane.barStyle || BAR_STYLES.georgian[0]);
  const [grid, setGrid] = useState<[number, number]>(pane.barGrid);
  const [b2b, setB2b] = useState(false);
  const [joint, setJoint] = useState('Soldered');
  const [all, setAll] = useState(false);
  const styles = BAR_STYLES[type];
  const keys = all ? allKeys(it) : [`${ci}-${ri}`];
  return (
    <Modal title={`Change Glazing · Pane ${L}`} onClose={onClose} width={680}
      footer={<><button className="btn btn-grey" onClick={() => { up(setPanes(it, keys, { bars: 'none', barStyle: '' })); onClose(); }}>Remove Glazing</button><span className="ml-auto" /><button className="btn btn-grey" onClick={onClose}>Close</button><button className="btn btn-primary" onClick={() => { up(setPanes(it, keys, { bars: type, barStyle: `${style}${type === 'astragal' && b2b ? ' · back-to-back spacer bars' : ''}${type === 'leaded' && joint === 'Overlay' ? ' · overlay' : ''}`, barGrid: grid })); onClose(); }}>Apply</button></>}>
      <MTabs value={type} onChange={v => { setType(v); setStyle(BAR_STYLES[v][0]); }} items={BAR_TYPES.map(b => ({ id: b.id, label: b.label }))} />
      {type === 'astragal' && <span className="hstack small" style={{ gap: 8 }}><Switch on={b2b} onChange={setB2b} />Back-to-back spacer bars</span>}
      {type === 'leaded' && <Field label="Joint type"><Choice options={['Soldered', 'Overlay']} value={joint} onChange={setJoint} /></Field>}
      <div style={{ maxHeight: 260, overflowY: 'auto' }}><Choice options={styles.includes(style) ? styles : [style.split(' · ')[0], ...styles].filter((x, i, a) => a.indexOf(x) === i)} value={style.split(' · ')[0]} onChange={setStyle} cols={3} render={o => <span className="vstack" style={{ alignItems: 'center', gap: 6, padding: '4px 0' }}><BarSample type={type} style={o} /><span>{o}</span></span>} /></div>
      {type !== 'diamonds' && <div className="hstack" style={{ gap: 10 }}><Field label="Bars layout"><div className="hstack" style={{ gap: 8 }}><NumberInput value={grid[0]} min={1} max={8} onChange={v => setGrid([v, grid[1]])} suffix="across" width={130} /><NumberInput value={grid[1]} min={1} max={8} onChange={v => setGrid([grid[0], v])} suffix="down" width={130} /></div></Field></div>}
      <Check on={all} onChange={setAll} label="Apply to all panes" />
    </Modal>
  );
}

function BarSample({ type, style }: { type: BarType; style: string }) {
  const col = /Black/i.test(style) ? '#26282a' : /Cherry|Mahogany/i.test(style) ? '#5c2a1d' : /Irish Oak/i.test(style) ? '#8b5a34' : /Rosewood/i.test(style) ? '#5a2a22' : /Cream/i.test(style) ? '#efe6cc' : /Antique/i.test(style) ? '#55585b' : /Silver/i.test(style) ? '#9aa0a5' : '#f4f5f4';
  const w = type === 'astragal' ? 6 : type === 'georgian' ? (/Wide/.test(style) ? 5 : 3) : /Wide/.test(style) ? 2.4 : /Standard/.test(style) ? 1.8 : 1.3;
  return (
    <svg width="72" height="56" viewBox="0 0 72 56"><rect x="0" y="0" width="72" height="56" fill="#f4f5f4" stroke="#c9d1cf" /><rect x="5" y="5" width="62" height="46" fill="#a9c8ea" />
      {type === 'diamonds' ? [-46, -23, 0, 23, 46, 69].map(d => <g key={d}><line x1={5 + d} y1={5} x2={51 + d} y2={51} stroke={col} strokeWidth={w} /><line x1={5 + d} y1={51} x2={51 + d} y2={5} stroke={col} strokeWidth={w} /></g>)
        : <>{[25.6, 46.3].map(x => <rect key={x} x={x - w / 2} y={5} width={w} height={46} fill={type === 'astragal' ? '#f4f5f4' : col} stroke="#9aa3a6" strokeWidth={0.4} />)}<rect x={5} y={28 - w / 2} width={62} height={w} fill={type === 'astragal' ? '#f4f5f4' : col} stroke="#9aa3a6" strokeWidth={0.4} /></>}
      <rect x="5" y="5" width="62" height="46" fill="none" stroke="#7e8a90" /></svg>
  );
}

/* ---------------- HARDWARE ---------------- */
const dot = (o: string) => <span className="chipc" style={{ width: 14, height: 14, borderRadius: 7, background: /gold/i.test(o) ? '#c9a54a' : /antique black|black/i.test(o) ? '#222' : /graphite/i.test(o) ? '#4a4d52' : /bronze/i.test(o) ? '#7a5a3a' : /brown/i.test(o) ? '#5a3d2b' : /chrome|satin|smokey/i.test(o) ? '#b9bec4' : '#f4f4f2', border: '1px solid #ccc' }} />;
function HardwareModal({ it, kind, up, onClose }: { it: Item; kind: string; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const door = kind === 'door' || kind === 'bifold' || kind === 'patio';
  const entrance = kind === 'door' && !/french/i.test(productById(it.productId).name);
  type T = string;
  const fam = famOf(it);
  const hwGroups = (fam?.groups || []).filter(g => g.tab === 'hardware');
  const [sup, setSup] = useState<SupVal>({ ...(it.sup || {}) });
  const setS = (k: string, x: string | string[]) => setSup(o => ({ ...o, [k]: x }));
  const [t, setT] = useState<T>(hwGroups.length ? `sup:${hwGroups[0].id}` : 'handles');
  const [v, setV] = useState({ handle: it.handle, stay: it.stay, vent: it.vent, hinge: it.hinge, letterbox: it.letterbox, knocker: it.knocker, number: it.number });
  const [htype, setHtype] = useState(DOOR_HANDLE_TYPES[0]);
  const s = (p: Partial<typeof v>) => setV(x => ({ ...x, ...p }));
  const supTabs = hwGroups.map(g => ({ id: `sup:${g.id}`, label: g.title }));
  const baseTabs: { id: T; label: string }[] = door ? [{ id: 'handles', label: 'Handles' }, { id: 'hinges', label: 'Hinges' }, { id: 'letter', label: 'Letter Box' }, { id: 'knock', label: 'Knockers' }, { id: 'number', label: 'Number' }, { id: 'vent', label: 'Ventilation' }] : [{ id: 'handles', label: 'Handles' }, { id: 'stays', label: 'Peg Stays' }, { id: 'vent', label: 'Ventilation' }];
  // Supplier products show the supplier's own hardware first; Framepoint's standard tabs stay (minus ones the supplier replaces).
  const tabs = [...supTabs, ...baseTabs.filter(b => !(supTabs.length && (b.id === 'handles' || (b.id === 'letter' && hwGroups.some(g => g.id === 'cd-letter')) || (b.id === 'knock' && hwGroups.some(g => g.id === 'cd-knocker')) || (b.id === 'hinges' && hwGroups.some(g => g.id === 'cd-hinge')))))];
  const done = () => {
    const hg = hwGroups.find(g => /handle|furniture|hardware/.test(g.id));
    const hv = hg ? sup[hg.id] : undefined, hc = hg ? (sup[`${hg.id}:colour`] as string) : '';
    const handle = hv ? `${Array.isArray(hv) ? hv[0] : hv}${hc ? ' ' + hc : ''}` : v.handle;
    up({ ...v, handle, sup }); onClose();
  };
  const opens = it.cols.some(c => c.panes.some(p => p.opener !== 'fixed'));
  return (
    <Modal title="Manage Hardware" onClose={onClose} width={820} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={done}>Done</button></>}>
      <MTabs value={t} onChange={setT} items={tabs} />
      <div style={{ maxHeight: 420, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {hwGroups.map(g => t === `sup:${g.id}` && <GroupPicker key={g.id} g={g} supplier={fam!.supplier} val={sup} set={setS} />)}
        {t === 'handles' && (!opens ? <NA what="A handle (no opener yet)" /> : door ? <>
          <Field label="Type"><Choice options={DOOR_HANDLE_TYPES} value={htype} onChange={setHtype} /></Field>
          <Choice options={DOOR_HANDLES} value={v.handle} onChange={x => s({ handle: x })} render={o => <span className="hstack" style={{ gap: 8 }}>{dot(o)}{o}</span>} />
        </> : <Choice options={WIN_HANDLES} value={v.handle} onChange={x => s({ handle: x })} render={o => <span className="hstack" style={{ gap: 8 }}>{dot(o)}{o}</span>} />)}
        {t === 'stays' && <Choice options={STAYS} value={v.stay} onChange={x => s({ stay: x })} cols={3} />}
        {t === 'vent' && <Choice options={VENTS} value={v.vent} onChange={x => s({ vent: x })} />}
        {t === 'hinges' && <Choice options={HINGES} value={v.hinge} onChange={x => s({ hinge: x })} render={o => <span className="hstack" style={{ gap: 8 }}>{dot(o)}{o}</span>} />}
        {t === 'letter' && (entrance ? <Choice options={LETTERBOXES} value={v.letterbox} onChange={x => s({ letterbox: x })} /> : <NA what="Letter box" />)}
        {t === 'knock' && (entrance ? <Choice options={KNOCKERS} value={v.knocker} onChange={x => s({ knocker: x })} /> : <NA what="Knocker" />)}
        {t === 'number' && (entrance ? <Field label="House number" hint="Leave empty for no number."><input className="input" style={{ width: 160 }} maxLength={4} value={v.number} onChange={e => s({ number: e.target.value })} /></Field> : <NA what="Number" />)}
      </div>
    </Modal>
  );
}

/* ---------------- EXTRAS ---------------- */
function ExtrasModal({ it, door, up, onClose }: { it: Item; door: boolean; up: (p: Partial<Item>) => void; onClose: () => void }) {
  const list = EXTRAS.filter(e => (door ? e.door : e.window));
  const [on, setOn] = useState<string[]>(it.extras);
  const [custom, setCustom] = useState<CustomExtra[]>(it.custom);
  const [showCustom, setShowCustom] = useState(it.custom.length > 0);
  const blank = (): CustomExtra => ({ id: uid('ce'), name: '', qty: 1, price: 0, supplier: '', ref: '', note: '', onDocs: true, onDrawing: false });
  const set = (id: string, p: Partial<CustomExtra>) => setCustom(c => c.map(x => (x.id === id ? { ...x, ...p } : x)));
  const fam = famOf(it);
  const exGroups = (fam?.groups || []).filter(g => g.tab === 'extras');
  const [sup, setSup] = useState<SupVal>({ ...(it.sup || {}) });
  const [xt, setXt] = useState(exGroups.length ? exGroups[0].id : 'framepoint');
  const cillOf = (x: string | string[] | undefined) => { const n = Array.isArray(x) ? x[0] : x; return n ? (/Flush/.test(n) ? 'None' : /180/.test(n) ? '180mm' : /210|225/.test(n) ? '180mm' : it.cill) : it.cill; };
  return (
    <Modal title="Manage Item Extras" onClose={onClose} width={820} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => { up({ extras: on, custom: custom.filter(c => c.name.trim()), sup, ...(sup.cill ? { cill: cillOf(sup.cill) } : {}) }); onClose(); }}>Apply</button></>}>
      {exGroups.length > 0 && <MTabs value={xt} onChange={setXt} items={[...exGroups.map(g => ({ id: g.id, label: g.title })), { id: 'framepoint', label: 'Item Extras' }]} />}
      {exGroups.map(g => xt === g.id && <div key={g.id} style={{ maxHeight: 440, overflowY: 'auto' }}><GroupPicker g={g} supplier={fam!.supplier} val={sup} set={(k, x) => setSup(o => ({ ...o, [k]: x }))} /></div>)}
      {(xt === 'framepoint' || !exGroups.length) && <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 10, maxHeight: 440, overflowY: 'auto' }}>
        <div style={{ padding: '10px 12px' }}>
          <span className="hstack" style={{ gap: 10 }}><Switch on={showCustom} onChange={v => { setShowCustom(v); if (v && !custom.length) setCustom([blank()]); if (!v) setCustom([]); }} /><b className="small">Custom Extras</b></span>
          {showCustom && (
            <div className="vstack" style={{ gap: 12, marginTop: 12 }}>
              {custom.map((c, i) => (
                <div key={c.id} className="vstack" style={{ gap: 10, padding: 12, border: '1px solid var(--border)', borderRadius: 10 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
                    <Field label="Component"><input className="input" value={c.name} onChange={e => set(c.id, { name: e.target.value })} /></Field>
                    <Field label="Quantity"><NumberInput value={c.qty} min={1} onChange={v => set(c.id, { qty: v })} width={120} /></Field>
                    <Field label="Price"><NumberInput value={c.price} onChange={v => set(c.id, { price: v })} prefix="£" width={130} /></Field>
                  </div>
                  <div className="grid-2"><Field label="Supplier name"><input className="input" value={c.supplier} onChange={e => set(c.id, { supplier: e.target.value })} /></Field><Field label="Supplier quote ref"><input className="input" value={c.ref} onChange={e => set(c.id, { ref: e.target.value })} /></Field></div>
                  <Field label="Add note"><input className="input" value={c.note} onChange={e => set(c.id, { note: e.target.value })} /></Field>
                  <div className="hstack" style={{ gap: 18 }}><Check on={c.onDocs} onChange={v => set(c.id, { onDocs: v })} label="Show on all documents" /><Check on={c.onDrawing} onChange={v => set(c.id, { onDrawing: v })} label="Show on item image" /><button className="btn btn-ghost btn-xs ml-auto" style={{ color: 'var(--err)' }} onClick={() => setCustom(x => x.filter(y => y.id !== c.id))}><IconTrash size={14} />Delete extra</button></div>
                </div>
              ))}
              <button className="link" style={{ alignSelf: 'flex-start' }} onClick={() => setCustom(x => [...x, blank()])}>+ Add another custom extra</button>
            </div>
          )}
        </div>
        {list.map(e => (
          <div key={e.id} className="between" style={{ padding: '10px 12px' }}>
            <span className="hstack" style={{ gap: 10 }}><Switch on={on.includes(e.id)} onChange={v => setOn(x => (v ? [...x, e.id] : x.filter(y => y !== e.id)))} /><span className="small">{e.name}</span></span>
          </div>
        ))}
      </div>}
    </Modal>
  );
}

/* ---------------- sizes and global changes ---------------- */
function DimModal({ it, e, onClose, onSave }: { it: Item; e: { kind: 'w' | 'h' | 'col' | 'row'; ci?: number; ri?: number }; onClose: () => void; onSave: (n: Item) => void }) {
  const [w, setW] = useState(it.w), [h, setH] = useState(it.h);
  const [v, setV] = useState(e.kind === 'col' ? it.cols[e.ci!].w : e.kind === 'row' ? it.cols[e.ci!].panes[e.ri!].h : 0);
  const overall = e.kind === 'w' || e.kind === 'h';
  return (
    <Modal title={overall ? 'Change Overall Dimensions in mm' : e.kind === 'col' ? 'Change Pane Width in mm' : 'Change Pane Height in mm'} onClose={onClose} width={460}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={overall ? w < MIN || h < MIN : v < MIN} onClick={() => onSave(overall ? setSize(it, w, h) : e.kind === 'col' ? setColW(it, e.ci!, v) : setRowH(it, e.ci!, e.ri!, v))}>Apply</button></>}>
      {overall ? <div className="grid-2"><Field label="Width"><NumberInput value={w} onChange={setW} suffix="mm" width={180} /></Field><Field label="Height"><NumberInput value={h} onChange={setH} suffix="mm" width={180} /></Field></div>
        : <Field label={e.kind === 'col' ? 'Width' : 'Height'} hint="The pane next to it changes to keep the overall size the same."><NumberInput value={v} onChange={setV} suffix="mm" width={180} /></Field>}
    </Modal>
  );
}
function BrushModal({ it, others, onClose, onApply }: { it: Item; others: Item[]; onClose: () => void; onApply: (ids: string[], what: 'finish' | 'handles') => void }) {
  const [what, setWhat] = useState<'finish' | 'handles'>('finish');
  const [ids, setIds] = useState(others.map(o => o.id));
  return (
    <Modal title="Apply item finishes to other items in quote" onClose={onClose} width={600}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!ids.length} onClick={() => onApply(ids, what)}><IconBrush size={16} />Apply {what === 'finish' ? 'finish' : 'handles'} to {ids.length} item{ids.length === 1 ? '' : 's'} in quote</button></>}>
      <MTabs value={what} onChange={setWhat} items={[{ id: 'finish', label: 'Finish' }, { id: 'handles', label: 'Handles' }]} />
      <span className="small muted">{what === 'finish' ? `${it.finish.frame.out}${it.finish.frame.in !== it.finish.frame.out ? ` outside · ${it.finish.frame.in} inside` : ''}` : it.handle}</span>
      <div className="list" style={{ border: '1px solid var(--border)', borderRadius: 10 }}>
        {others.map(o => <div key={o.id} className="hstack" style={{ padding: '10px 12px', gap: 12 }}><span style={{ width: 46, height: 40 }}><WindowDrawing item={o} /></span><div className="vstack" style={{ gap: 1, flex: 1 }}><b>{o.location}</b><span className="tiny muted">{productById(o.productId).name} · {what === 'finish' ? o.finish.frame.out : o.handle}</span></div><Switch on={ids.includes(o.id)} onChange={v => setIds(x => (v ? [...x, o.id] : x.filter(y => y !== o.id)))} /></div>)}
      </div>
    </Modal>
  );
}

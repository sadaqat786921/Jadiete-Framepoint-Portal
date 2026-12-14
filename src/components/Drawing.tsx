// The to-scale drawing of one window or door, drawn in millimetres as SVG (looks like the Framepoint design view).
// Used in the designer (with sizes and clickable panes), on quote rows, the quote PDF and the visualiser.
import React, { useId } from 'react';
import { Item, Pane, colourByName, productById, isDoorKind, isSash } from '../data/qb';

export const FW = 70, MW = 80, SW = 60, CILL = 50;
export const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c).map(v => v.toString(16).padStart(2, '0')).join('')}`;
};
const handleHex = (name: string) => (/gold/i.test(name) ? '#c9a54a' : /antique black|black/i.test(name) ? '#222' : /graphite/i.test(name) ? '#4a4d52' : /chrome|satin/i.test(name) ? '#b9bec4' : /bronze/i.test(name) ? '#6e4a2e' : '#f4f4f2');
const barHex = (style: string, frame: string) => (/black/i.test(style) ? '#26282a' : /cherry|mahogany/i.test(style) ? '#5c2a1d' : /irish oak/i.test(style) ? '#8b5a34' : /rosewood/i.test(style) ? '#5a2a22' : /cream/i.test(style) ? '#efe6cc' : /antique/i.test(style) ? '#55585b' : /silver/i.test(style) ? '#9aa0a5' : /georgian|white/i.test(style) ? '#f4f5f4' : frame);

// Frame widths: sash windows have a deeper box head and sill like a real box sash.
const frameOf = (it: Item) => (it.productId && isSash(productById(it.productId)) ? { l: 95, r: 95, t: 130, b: 100, mid: 30 } : { l: FW, r: FW, t: FW, b: FW, mid: MW / 2 });

export type PaneRect = { ci: number; ri: number; x: number; y: number; w: number; h: number; p: Pane; letter: string };
export function paneRects(it: Item): PaneRect[] {
  const out: PaneRect[] = [];
  const f = frameOf(it);
  const coupled = !!it.coupled;
  let x = 0, n = 0;
  it.cols.forEach((c, ci) => {
    let y = 0;
    c.panes.forEach((p, ri) => {
      const l = x + (ci === 0 || coupled ? f.l : f.mid), r = x + c.w - (ci === it.cols.length - 1 || coupled ? f.r : f.mid);
      const t = y + (ri === 0 ? f.t : f.mid), b = y + p.h - (ri === c.panes.length - 1 ? f.b : f.mid);
      out.push({ ci, ri, x: l, y: t, w: Math.max(10, r - l), h: Math.max(10, b - t), p, letter: String.fromCharCode(65 + n++) });
      y += p.h;
    });
    x += c.w;
  });
  return out;
}

type Props = {
  item: Item; view?: 'out' | 'in'; dims?: boolean; letters?: boolean; selected?: string | null;
  onPane?: (ci: number, ri: number) => void; onDim?: (kind: 'w' | 'h' | 'col' | 'row', ci?: number, ri?: number) => void;
  height?: number | string; width?: number | string; pad?: number; bg?: boolean; style?: React.CSSProperties;
};

export function WindowDrawing({ item: it, view = 'out', dims, letters, selected, onPane, onDim, height = '100%', width = '100%', pad, bg, style }: Props) {
  const uidp = useId().replace(/:/g, '');
  if (!it.drawn || !it.w) return <svg viewBox="0 0 100 100" style={{ width, height, ...style }}><rect x="10" y="10" width="80" height="80" rx="6" fill="#f3f6f5" stroke="#d1d9d6" strokeDasharray="4 3" /><text x="50" y="54" textAnchor="middle" fontSize="9" fill="#6b7a78">Not drawn yet</text></svg>;
  const prod = productById(it.productId);
  const door = isDoorKind(prod.kind);
  const sash = isSash(prod);
  const fin = view === 'out' ? { frame: it.finish.frame.out, sash: it.finish.sash.out } : { frame: it.finish.frame.in, sash: it.finish.sash.in };
  const fc = colourByName(fin.frame).hex, sc = colourByName(fin.sash).hex, cc = colourByName(it.finish.cill).hex;
  const rects = paneRects(it);
  const P = pad ?? (dims ? Math.max(it.w, it.h) * 0.17 : Math.max(it.w, it.h) * 0.04);
  const cill = it.cill !== 'None' ? CILL : 0;
  const fs = Math.max(it.w, it.h) / 28;
  const vb = `${-P} ${-P} ${it.w + 2 * P} ${it.h + cill + 2 * P}`;
  const g = { glass: `gl${uidp}`, tex: `tx${uidp}`, sh: `sh${uidp}`, fr: `fr${uidp}`, sa: `sa${uidp}`, sky: `sk${uidp}` };
  const mirror = view === 'in';
  const edge = shade(fc, -0.25);
  const handleC = handleHex(it.handle);
  const f = frameOf(it);

  // A bevelled bar (frame, sash or bead) – a light top/left edge and a darker bottom/right edge, like Framepoint.
  const bevel = (x: number, y: number, w: number, h: number, col: string, key: string, depth = 10) => (
    <g key={key}>
      <rect x={x} y={y} width={w} height={h} fill={col} stroke={shade(col, -0.22)} strokeWidth={3} />
      <path d={`M${x + 3},${y + h - 3} L${x + 3},${y + 3} L${x + w - 3},${y + 3}`} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={depth / 2.5} />
      <path d={`M${x + 3},${y + h - 3} L${x + w - 3},${y + h - 3} L${x + w - 3},${y + 3}`} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={depth / 2.5} />
    </g>
  );
  // A sash or casement: four bevelled rails round the glass.
  const sashFrame = (x: number, y: number, w: number, h: number, col: string, key: string, rail = SW, bottomRail = rail, topRail = rail) => (
    <g key={key}>
      {bevel(x, y, w, topRail, col, `${key}t`)}
      {bevel(x, y + h - bottomRail, w, bottomRail, col, `${key}b`)}
      {bevel(x, y + topRail, rail, h - topRail - bottomRail, col, `${key}l`)}
      {bevel(x + w - rail, y + topRail, rail, h - topRail - bottomRail, col, `${key}r`)}
    </g>
  );

  const paneEl = (r: PaneRect) => {
    const { p } = r;
    const opens = p.opener !== 'fixed';
    const key = `${r.ci}-${r.ri}`;
    const colPanes = it.cols[r.ci].panes.length;
    const isTop = r.ri === 0, isBottom = r.ri === colPanes - 1;
    // Sash windows: every pane is a sliding sash with a meeting rail.
    const asSash = sash && colPanes > 1;
    const rail = asSash ? 50 : SW;
    const sashBox = asSash ? { x: r.x - 6, y: r.y - (isTop ? 0 : 18), w: r.w + 12, h: r.h + (isTop ? 18 : 18) - (isBottom ? 0 : 0) } : { x: r.x, y: r.y, w: r.w, h: r.h };
    const hasSash = opens || asSash;
    const bottomRail = asSash && isBottom ? 80 : rail;
    const topRail = asSash && !isTop ? 45 : rail;
    const glass = hasSash
      ? { x: sashBox.x + rail, y: sashBox.y + topRail, w: sashBox.w - 2 * rail, h: sashBox.h - topRail - bottomRail }
      : { x: r.x + 18, y: r.y + 18, w: r.w - 36, h: r.h - 36 };
    const solid = p.unit === 'Panel';
    const lines: React.ReactNode[] = [];
    if (dims && opens && !asSash && p.opener !== 'dummy' && p.opener !== 'leaf') {
      const dash = p.opener.startsWith('in-') ? '30 22' : undefined;
      const side = p.opener === 'left' || p.opener.endsWith('-left') ? 'l' : p.opener === 'right' || p.opener.endsWith('-right') ? 'r' : 't';
      const { x, y, w, h } = glass;
      const pts = side === 'l' ? `${x + w},${y} ${x},${y + h / 2} ${x + w},${y + h}` : side === 'r' ? `${x},${y} ${x + w},${y + h / 2} ${x},${y + h}` : `${x},${y + h} ${x + w / 2},${y} ${x + w},${y + h}`;
      lines.push(<polyline key="ol" points={pts} fill="none" stroke="#0b6e5c" strokeOpacity={0.55} strokeWidth={Math.max(5, fs / 9)} strokeDasharray={dash} />);
    }
    // Hardware: handles for casements and doors; fasteners and lifts for sash windows.
    const hw: React.ReactNode[] = [];
    const hs = shade(handleC, -0.35);
    if (asSash) {
      const brass = /white/i.test(it.handle) ? '#6e4a2e' : handleC;
      if (isBottom && r.ri > 0) [0.3, 0.7].forEach((k, i) => { const cx = sashBox.x + sashBox.w * k; hw.push(<g key={`fc${i}`}><rect x={cx - 34} y={sashBox.y + 6} width={68} height={16} rx={4} fill={shade(brass, 0.15)} stroke={shade(brass, -0.3)} strokeWidth={3} /><path d={`M${cx - 14},${sashBox.y + 6} q14,-30 28,0`} fill={brass} stroke={shade(brass, -0.3)} strokeWidth={3} /><circle cx={cx - 22} cy={sashBox.y - 10} r={9} fill="#f6f6f6" stroke="#333" strokeWidth={3} /></g>); });
      if (isBottom) [0.3, 0.7].forEach((k, i) => { const cx = sashBox.x + sashBox.w * k; hw.push(<g key={`sl${i}`}><rect x={cx - 18} y={sashBox.y + sashBox.h - 60} width={36} height={22} rx={4} fill={brass} stroke={shade(brass, -0.3)} strokeWidth={3} /><rect x={cx - 24} y={sashBox.y + sashBox.h - 40} width={48} height={14} rx={3} fill={shade(brass, 0.1)} stroke={shade(brass, -0.3)} strokeWidth={3} /></g>); });
    } else if (opens && p.opener !== 'dummy' && p.opener !== 'leaf') {
      const side = p.opener === 'left' || p.opener.endsWith('-left') ? 'l' : p.opener === 'right' || p.opener.endsWith('-right') ? 'r' : 't';
      const hw2 = door ? 34 : 26, hh = door ? 260 : 150;
      if (side === 't') hw.push(<rect key="h" x={r.x + r.w / 2 - hh / 2} y={r.y + r.h - SW / 2 - hw2 / 2} width={hh} height={hw2} rx={hw2 / 2} fill={handleC} stroke={hs} strokeWidth={4} />);
      else {
        const hx = side === 'l' ? r.x + r.w - SW / 2 - hw2 / 2 : r.x + SW / 2 - hw2 / 2;
        const hy = door ? Math.min(r.y + r.h - 300, r.y + r.h * 0.52) : r.y + r.h / 2 - hh / 2;
        hw.push(<g key="h"><rect x={hx - 6} y={hy - 30} width={hw2 + 12} height={hh + 60} rx={(hw2 + 12) / 2} fill={handleC} opacity={0.9} stroke={hs} strokeWidth={3} /><rect x={hx} y={hy} width={hw2} height={hh} rx={hw2 / 2} fill={shade(handleC, 0.06)} stroke={hs} strokeWidth={4} />{door && <rect x={side === 'l' ? hx - 110 : hx + hw2} y={hy + 20} width={110} height={26} rx={12} fill={handleC} stroke={hs} strokeWidth={4} />}</g>);
      }
    }
    // Glazing bars
    const bars: React.ReactNode[] = [];
    if (!solid && p.bars !== 'none') {
      const [nc, nr] = p.barGrid; const { x, y, w, h } = glass;
      const bw = p.bars === 'astragal' ? 32 : p.bars === 'georgian' ? (/Wide/.test(p.barStyle) ? 28 : 18) : /Wide/.test(p.barStyle) ? 11 : 7;
      const col = p.bars === 'astragal' ? sc : barHex(p.barStyle, sc);
      if (p.bars === 'diamonds') {
        const step = Math.min(w, h) / 3;
        for (let d = -h; d < w + h; d += step) {
          bars.push(<line key={`a${d}`} x1={x + d} y1={y} x2={x + d + h} y2={y + h} stroke={col} strokeWidth={bw} />);
          bars.push(<line key={`b${d}`} x1={x + d} y1={y + h} x2={x + d + h} y2={y} stroke={col} strokeWidth={bw} />);
        }
      } else {
        for (let i = 1; i < nc; i++) bars.push(<g key={`c${i}`}><rect x={x + (w * i) / nc - bw / 2} y={y} width={bw} height={h} fill={col} stroke={shade(col, -0.2)} strokeWidth={2} />{p.bars === 'astragal' && <line x1={x + (w * i) / nc - bw / 2 + 5} y1={y} x2={x + (w * i) / nc - bw / 2 + 5} y2={y + h} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} />}</g>);
        for (let i = 1; i < nr; i++) bars.push(<g key={`r${i}`}><rect x={x} y={y + (h * i) / nr - bw / 2} width={w} height={bw} fill={col} stroke={shade(col, -0.2)} strokeWidth={2} />{p.bars === 'astragal' && <line x1={x} y1={y + (h * i) / nr - bw / 2 + 5} x2={x + w} y2={y + (h * i) / nr - bw / 2 + 5} stroke="#fff" strokeOpacity={0.6} strokeWidth={4} />}</g>);
      }
    }
    const isSel = selected === key;
    const door1 = door && opens && p.opener !== 'leaf' ? r : null;
    return (
      <g key={key} onClick={onPane ? e => { e.stopPropagation(); onPane(r.ci, r.ri); } : undefined} style={{ cursor: onPane ? 'pointer' : undefined }}>
        {solid ? (
          <g><rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={sc} stroke={shade(sc, -0.2)} strokeWidth={5} />{bevel(glass.x + 40, glass.y + 40, glass.w - 80, glass.h - 80, sc, 'panel', 14)}</g>
        ) : (
          <g>
            <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={`url(#${g.glass})`} />
            <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={`url(#${g.sky})`} />
            {p.texture !== 'Clear' && <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={`url(#${g.tex})`} />}
            <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill="none" stroke="#5c7d9e" strokeOpacity={0.5} strokeWidth={5} />
          </g>
        )}
        {bars}
        {hasSash ? sashFrame(sashBox.x, sashBox.y, sashBox.w, sashBox.h, sc, `s${key}`, rail, bottomRail, topRail) : bevel(r.x, r.y, r.w, 18, fc, `bd${key}t`, 6)}
        {!hasSash && <>{bevel(r.x, r.y + r.h - 18, r.w, 18, fc, `bd${key}b`, 6)}{bevel(r.x, r.y + 18, 18, r.h - 36, fc, `bd${key}l`, 6)}{bevel(r.x + r.w - 18, r.y + 18, 18, r.h - 36, fc, `bd${key}r`, 6)}</>}
        {door1 && it.letterbox !== 'None' && <rect x={r.x + r.w / 2 - 160} y={r.y + r.h * 0.66} width={320} height={70} rx={10} fill={handleHex(it.letterbox)} stroke={shade(handleHex(it.letterbox), -0.3)} strokeWidth={4} />}
        {door1 && it.knocker !== 'None' && <circle cx={r.x + r.w / 2} cy={r.y + r.h * 0.4} r={55} fill="none" stroke={handleHex(it.knocker)} strokeWidth={18} />}
        {door1 && it.number && <text x={r.x + r.w / 2} y={r.y + r.h * 0.28} textAnchor="middle" fontSize={120} fontWeight={700} fill={handleHex('chrome')}>{it.number}</text>}
        {hw}
        {lines}
        {letters && <text x={glass.x + 24} y={glass.y + fs * 1.05} fontSize={fs * 0.8} fontWeight={700} fill="#1c3550" opacity={0.55}>{r.letter}</text>}
        {isSel && <rect x={r.x + 6} y={r.y + 6} width={r.w - 12} height={r.h - 12} fill="none" stroke="#00c7a1" strokeWidth={Math.max(10, fs / 4)} strokeDasharray={`${fs / 1.5} ${fs / 3}`} />}
      </g>
    );
  };

  // Size labels like Framepoint: grey for the width, red for the height, green for each pane.
  const TONES = { grey: { line: '#8a9391', box: '#fff', boxLine: '#8a9391', text: '#1b1f1f' }, red: { line: '#e04848', box: '#fff', boxLine: '#8a9391', text: '#1b1f1f' }, green: { line: '#2fa84f', box: '#9be59b', boxLine: '#2fa84f', text: '#1b3a1b' } };
  const label = (x: number, y: number, text: string, tone: keyof typeof TONES, onClick?: () => void) => {
    const t = TONES[tone];
    const w = fs * (text.length * 0.66 + 1), h = fs * 1.45;
    return (
      <g onClick={onClick} style={{ cursor: onClick ? 'pointer' : undefined }}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={fs / 8} fill={t.box} stroke={t.boxLine} strokeWidth={fs / 14} />
        <text x={x} y={y + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={500} fill={t.text}>{text}</text>
      </g>
    );
  };
  const colsShown = mirror ? [...it.cols.map((c, i) => ({ c, i }))].reverse() : it.cols.map((c, i) => ({ c, i }));
  const dimEls: React.ReactNode[] = [];
  if (dims) {
    const ln = (x1: number, y1: number, x2: number, y2: number, k: string, col: string) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={fs / 12} />;
    const ty = -P * 0.55, tk = fs / 2;
    dimEls.push(ln(0, ty, it.w, ty, 'tw', TONES.grey.line), ln(0, ty - tk, 0, ty + tk, 'tw1', TONES.grey.line), ln(it.w, ty - tk, it.w, ty + tk, 'tw2', TONES.grey.line));
    dimEls.push(<g key="twl">{label(it.w / 2, ty, `${it.w}`, 'grey', onDim ? () => onDim('w') : undefined)}</g>);
    const rx = it.w + P * 0.5;
    dimEls.push(ln(rx, 0, rx, it.h, 'rh', TONES.red.line), ln(rx - tk, 0, rx + tk, 0, 'rh1', TONES.red.line), ln(rx - tk, it.h, rx + tk, it.h, 'rh2', TONES.red.line));
    dimEls.push(<g key="rhl">{label(rx, it.h / 2, `${it.h}`, 'red', onDim ? () => onDim('h') : undefined)}</g>);
    if (it.cols.length > 1) {
      const by = it.h + cill + P * 0.45;
      let x = 0;
      colsShown.forEach(({ c, i }) => {
        dimEls.push(ln(x, by - tk, x, by + tk, `bt${i}`, TONES.green.line), ln(x, by, x + c.w, by, `bl${i}`, TONES.green.line));
        dimEls.push(<g key={`bl-l${i}`}>{label(x + c.w / 2, by, `${c.w}`, 'green', onDim ? () => onDim('col', i) : undefined)}</g>);
        x += c.w;
      });
      dimEls.push(ln(it.w, by - tk, it.w, by + tk, 'btend', TONES.green.line));
    }
    const multi = it.cols.findIndex(c => c.panes.length > 1);
    if (multi >= 0) {
      const lx = -P * 0.5; let y = 0;
      it.cols[multi].panes.forEach((p, ri) => {
        dimEls.push(ln(lx, y, lx, y + p.h, `ll${ri}`, TONES.green.line), ln(lx - tk, y, lx + tk, y, `lt${ri}`, TONES.green.line));
        dimEls.push(<g key={`ll-l${ri}`}>{label(lx, y + p.h / 2, `${p.h}`, 'green', onDim ? () => onDim('row', multi, ri) : undefined)}</g>);
        y += p.h;
      });
      dimEls.push(ln(lx - tk, it.h, lx + tk, it.h, 'ltend', TONES.green.line));
    }
  }

  // Outer frame: one frame, or one per facet for coupled items (joined with a coupler or bay pole).
  const frames: React.ReactNode[] = [];
  const frameBox = (x: number, w: number, k: string) => (
    <g key={k}>
      <rect x={x} y={0} width={w} height={it.h} fill={`url(#${g.fr})`} stroke={edge} strokeWidth={5} filter={`url(#${g.sh})`} />
      <path d={`M${x + 4},${it.h - 4} L${x + 4},4 L${x + w - 4},4`} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={6} />
      <rect x={x + f.l - 8} y={f.t - 8} width={w - f.l - f.r + 16} height={it.h - f.t - f.b + 16} fill="none" stroke={shade(fc, -0.18)} strokeWidth={5} />
      {sash && <line x1={x} y1={f.t * 0.75} x2={x + w} y2={f.t * 0.75} stroke={shade(fc, -0.12)} strokeWidth={4} />}
    </g>
  );
  if (it.coupled) {
    let x = 0;
    it.cols.forEach((c, i) => { frames.push(frameBox(x, c.w, `f${i}`)); x += c.w; });
    let jx = 0;
    it.cols.slice(0, -1).forEach((c, i) => {
      jx += c.w;
      const bay = /bay|bow|corner/i.test(it.coupled!.type);
      frames.push(<g key={`j${i}`}><rect x={jx - 14} y={-10} width={28} height={it.h + 20} rx={6} fill={bay ? '#cfd6d4' : shade(fc, -0.08)} stroke={shade(fc, -0.3)} strokeWidth={4} />{bay && dims && <text x={jx} y={-fs * 0.5} textAnchor="middle" fontSize={fs * 0.8} fill="#6b7a78">{/90/.test(it.coupled!.type) ? '90°' : /bow/i.test(it.coupled!.type) ? '160°' : '135°'}</text>}</g>);
    });
  } else frames.push(frameBox(0, it.w, 'f0'));
  // Mullions and transoms (inside one frame)
  const bars2: React.ReactNode[] = [];
  if (!it.coupled) {
    let x = 0;
    it.cols.forEach((c, ci) => {
      if (ci > 0) bars2.push(bevel(x - f.mid, f.t - 8, f.mid * 2, it.h - f.t - f.b + 16, fc, `m${ci}`));
      let y = 0;
      c.panes.forEach((p, ri) => { if (ri > 0 && !sash) bars2.push(bevel(x + (ci === 0 ? f.l : f.mid) - 8, y - f.mid, c.w - (ci === 0 ? f.l : f.mid) - (ci === it.cols.length - 1 ? f.r : f.mid) + 16, f.mid * 2, fc, `t${ci}-${ri}`)); y += p.h; });
      x += c.w;
    });
  }

  return (
    <svg viewBox={vb} style={{ width, height, display: 'block', ...style }} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={g.glass} x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor={view === 'out' ? '#7fa9d8' : '#9cc3ea'} /><stop offset="0.55" stopColor={view === 'out' ? '#a9c8ea' : '#c4dcf3'} /><stop offset="1" stopColor={view === 'out' ? '#cfe0f3' : '#e4eef9'} /></linearGradient>
        <radialGradient id={g.sky} cx="0.3" cy="0.25" r="0.7"><stop offset="0" stopColor="#fff" stopOpacity="0.35" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.08" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <pattern id={g.tex} width="90" height="90" patternUnits="userSpaceOnUse">
          <path d="M5 20 q20 -18 40 0 t40 0 M0 55 q22 -16 44 0 t44 0 M10 85 q18 -14 36 0 t36 0" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="3" />
          <path d="M25 5 q-10 20 0 40 M70 40 q-10 20 0 40" fill="none" stroke="#3f6f9e" strokeOpacity=".18" strokeWidth="3" />
        </pattern>
        <linearGradient id={g.fr} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={shade(fc, 0.04)} /><stop offset="1" stopColor={shade(fc, -0.06)} /></linearGradient>
        <filter id={g.sh} x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx={fs / 5} dy={fs / 3} stdDeviation={fs / 2.2} floodOpacity=".28" /></filter>
      </defs>
      {bg && <rect x={-P} y={-P} width={it.w + 2 * P} height={it.h + cill + 2 * P} fill="#f6f8f7" />}
      <g transform={mirror ? `translate(${it.w} 0) scale(-1 1)` : undefined}>
        {cill > 0 && <g><rect x={-35} y={it.h - 10} width={it.w + 70} height={cill + 10} rx={4} fill={cc} stroke={shade(cc, -0.25)} strokeWidth={5} /><line x1={-30} y1={it.h + 2} x2={it.w + 30} y2={it.h + 2} stroke="#fff" strokeOpacity={0.7} strokeWidth={5} /></g>}
        {frames}
        {rects.map(paneEl)}
        {bars2}
        {it.custom.filter(c => c.onDrawing && c.name).slice(0, 1).map(c => <text key="ce" x={it.w / 2} y={it.h + cill + fs * 1.4} textAnchor="middle" fontSize={fs * 0.8} fill="#6b7a78" transform={mirror ? `translate(${it.w} 0) scale(-1 1) translate(${-it.w} 0)` : undefined}>+ {c.name}</text>)}
      </g>
      {dimEls}
    </svg>
  );
}

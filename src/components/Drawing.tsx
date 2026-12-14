// The to-scale drawing of one window or door, drawn in millimetres as SVG.
// Used in the designer (with sizes and clickable panes), on quote rows, the quote PDF and the visualiser.
import React, { useId } from 'react';
import { Item, Pane, colourByName, productById, isDoorKind } from '../data/qb';

export const FW = 70, MW = 80, SW = 60, CILL = 50;
export const shade = (hex: string, amt: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map(c).map(v => v.toString(16).padStart(2, '0')).join('')}`;
};
const handleHex = (name: string) => (/gold/i.test(name) ? '#c9a54a' : /black/i.test(name) ? '#222' : /graphite/i.test(name) ? '#4a4d52' : /chrome|satin/i.test(name) ? '#b9bec4' : /bronze/i.test(name) ? '#7a5a3a' : '#f4f4f2');
const barHex = (style: string, frame: string) => (/black/i.test(style) ? '#26282a' : /cherry|mahogany/i.test(style) ? '#5c2a1d' : /irish oak/i.test(style) ? '#8b5a34' : /rosewood/i.test(style) ? '#5a2a22' : /cream/i.test(style) ? '#efe6cc' : /antique/i.test(style) ? '#55585b' : /silver/i.test(style) ? '#9aa0a5' : /georgian|white/i.test(style) ? '#f4f5f4' : frame);

export type PaneRect = { ci: number; ri: number; x: number; y: number; w: number; h: number; p: Pane; letter: string };
export function paneRects(it: Item): PaneRect[] {
  const out: PaneRect[] = [];
  let x = 0, n = 0;
  it.cols.forEach((c, ci) => {
    let y = 0;
    c.panes.forEach((p, ri) => {
      const l = x + (ci === 0 ? FW : MW / 2), r = x + c.w - (ci === it.cols.length - 1 ? FW : MW / 2);
      const t = y + (ri === 0 ? FW : MW / 2), b = y + p.h - (ri === c.panes.length - 1 ? FW : MW / 2);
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
  const fin = view === 'out' ? { frame: it.finish.frame.out, sash: it.finish.sash.out } : { frame: it.finish.frame.in, sash: it.finish.sash.in };
  const fc = colourByName(fin.frame).hex, sc = colourByName(fin.sash).hex, cc = colourByName(it.finish.cill).hex;
  const rects = paneRects(it);
  const P = pad ?? (dims ? Math.max(it.w, it.h) * 0.16 : Math.max(it.w, it.h) * 0.04);
  const cill = it.cill !== 'None' ? CILL : 0;
  const fs = Math.max(it.w, it.h) / 26;
  const vb = `${-P} ${-P} ${it.w + 2 * P} ${it.h + cill + 2 * P}`;
  const g = { out: `go${uidp}`, in: `gi${uidp}`, tex: `tx${uidp}`, sh: `sh${uidp}` };
  const mirror = view === 'in';
  const stroke = shade(fc, -0.22);
  const handleC = handleHex(it.handle);

  const paneEl = (r: PaneRect) => {
    const { p } = r;
    const opens = p.opener !== 'fixed';
    const glass = opens ? { x: r.x + SW, y: r.y + SW, w: r.w - 2 * SW, h: r.h - 2 * SW } : { x: r.x + 14, y: r.y + 14, w: r.w - 28, h: r.h - 28 };
    const key = `${r.ci}-${r.ri}`;
    const solid = p.unit === 'Panel';
    const lines: React.ReactNode[] = [];
    if (dims && opens && p.opener !== 'dummy' && p.opener !== 'leaf') {
      const dash = p.opener.startsWith('in-') ? '30 22' : undefined;
      const side = p.opener === 'left' || p.opener.endsWith('-left') ? 'l' : p.opener === 'right' || p.opener.endsWith('-right') ? 'r' : 't';
      const { x, y, w, h } = glass;
      const pts = side === 'l' ? `${x + w},${y} ${x},${y + h / 2} ${x + w},${y + h}` : side === 'r' ? `${x},${y} ${x + w},${y + h / 2} ${x},${y + h}` : `${x},${y + h} ${x + w / 2},${y} ${x + w},${y + h}`;
      lines.push(<polyline key="ol" points={pts} fill="none" stroke="#00c7a1" strokeWidth={Math.max(6, fs / 7)} strokeDasharray={dash} />);
    }
    // handle on the side away from the hinges
    let handle: React.ReactNode = null;
    if (opens && p.opener !== 'dummy' && p.opener !== 'leaf') {
      const side = p.opener === 'left' || p.opener.endsWith('-left') ? 'l' : p.opener === 'right' || p.opener.endsWith('-right') ? 'r' : 't';
      const hw = door ? 34 : 26, hh = door ? 260 : 150;
      if (side === 't') handle = <rect x={r.x + r.w / 2 - hh / 2} y={r.y + r.h - SW / 2 - hw / 2} width={hh} height={hw} rx={hw / 2} fill={handleC} stroke={shade(handleC, -0.3)} strokeWidth={4} />;
      else {
        const hx = side === 'l' ? r.x + r.w - SW / 2 - hw / 2 : r.x + SW / 2 - hw / 2;
        const hy = door ? Math.min(r.y + r.h - 300, r.y + r.h * 0.52) : r.y + r.h / 2 - hh / 2;
        handle = <g><rect x={hx} y={hy} width={hw} height={hh} rx={hw / 2} fill={handleC} stroke={shade(handleC, -0.3)} strokeWidth={4} />{door && <rect x={side === 'l' ? hx - 110 : hx + hw} y={hy + 20} width={110} height={26} rx={12} fill={handleC} stroke={shade(handleC, -0.3)} strokeWidth={4} />}</g>;
      }
    }
    // glazing bars
    const bars: React.ReactNode[] = [];
    if (!solid && p.bars !== 'none') {
      const [nc, nr] = p.barGrid; const { x, y, w, h } = glass;
      const bw = p.bars === 'astragal' ? 30 : p.bars === 'georgian' ? (/Wide/.test(p.barStyle) ? 28 : 18) : /Wide/.test(p.barStyle) ? 11 : 7;
      const col = p.bars === 'astragal' ? sc : barHex(p.barStyle, sc);
      if (p.bars === 'diamonds') {
        const step = Math.min(w, h) / 3;
        for (let d = -h; d < w + h; d += step) {
          bars.push(<line key={`a${d}`} x1={x + d} y1={y} x2={x + d + h} y2={y + h} stroke={col} strokeWidth={bw} />);
          bars.push(<line key={`b${d}`} x1={x + d} y1={y + h} x2={x + d + h} y2={y} stroke={col} strokeWidth={bw} />);
        }
      } else {
        for (let i = 1; i < nc; i++) bars.push(<rect key={`c${i}`} x={x + (w * i) / nc - bw / 2} y={y} width={bw} height={h} fill={col} />);
        for (let i = 1; i < nr; i++) bars.push(<rect key={`r${i}`} x={x} y={y + (h * i) / nr - bw / 2} width={w} height={bw} fill={col} />);
      }
    }
    const isSel = selected === key;
    const door1 = door && opens && p.opener !== 'leaf' ? r : null;
    return (
      <g key={key} onClick={onPane ? e => { e.stopPropagation(); onPane(r.ci, r.ri); } : undefined} style={{ cursor: onPane ? 'pointer' : undefined }}>
        {opens && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={sc} stroke={shade(sc, -0.22)} strokeWidth={5} />}
        {solid ? (
          <g><rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={sc} stroke={shade(sc, -0.2)} strokeWidth={5} /><rect x={glass.x + 40} y={glass.y + 40} width={glass.w - 80} height={glass.h - 80} fill="none" stroke={shade(sc, -0.12)} strokeWidth={5} /></g>
        ) : (
          <g>
            <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={`url(#${view === 'out' ? g.out : g.in})`} />
            {p.texture !== 'Clear' && <rect x={glass.x} y={glass.y} width={glass.w} height={glass.h} fill={`url(#${g.tex})`} />}
            <polygon points={`${glass.x},${glass.y + glass.h * 0.35} ${glass.x + glass.w * 0.35},${glass.y} ${glass.x + glass.w * 0.5},${glass.y} ${glass.x},${glass.y + glass.h * 0.5}`} fill="#fff" opacity={view === 'out' ? 0.06 : 0.12} />
          </g>
        )}
        {bars}
        {door1 && it.letterbox !== 'None' && <rect x={r.x + r.w / 2 - 160} y={r.y + r.h * 0.66} width={320} height={70} rx={10} fill={handleHex(it.letterbox)} stroke={shade(handleHex(it.letterbox), -0.3)} strokeWidth={4} />}
        {door1 && it.knocker !== 'None' && <circle cx={r.x + r.w / 2} cy={r.y + r.h * 0.4} r={55} fill="none" stroke={handleHex(it.knocker)} strokeWidth={18} />}
        {door1 && it.number && <text x={r.x + r.w / 2} y={r.y + r.h * 0.28} textAnchor="middle" fontSize={120} fontWeight={700} fill={handleHex('chrome')}>{it.number}</text>}
        {handle}
        {lines}
        {letters && <text x={glass.x + 30} y={glass.y + fs * 1.1} fontSize={fs} fontWeight={700} fill="#fff" opacity={0.85}>{r.letter}</text>}
        {isSel && <rect x={r.x + 6} y={r.y + 6} width={r.w - 12} height={r.h - 12} fill="none" stroke="#00c7a1" strokeWidth={Math.max(10, fs / 4)} strokeDasharray={`${fs / 1.5} ${fs / 3}`} />}
      </g>
    );
  };

  const label = (x: number, y: number, text: string, onClick?: () => void, vertical?: boolean, tone: 'dim' | 'col' = 'dim') => {
    const w = fs * (text.length * 0.62 + 0.9), h = fs * 1.5;
    return (
      <g onClick={onClick} style={{ cursor: onClick ? 'pointer' : undefined }} transform={vertical ? `rotate(-90 ${x} ${y})` : undefined}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={tone === 'dim' ? '#ebf7f3' : '#fff'} stroke="#0b6e5c" strokeWidth={fs / 12} />
        <text x={x} y={y + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={600} fill="#0b6e5c">{text}</text>
      </g>
    );
  };
  const colsShown = mirror ? [...it.cols.map((c, i) => ({ c, i }))].reverse() : it.cols.map((c, i) => ({ c, i }));
  const dimEls: React.ReactNode[] = [];
  if (dims) {
    const ln = (x1: number, y1: number, x2: number, y2: number, k: string) => <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0b6e5c" strokeWidth={fs / 10} />;
    const ty = -P * 0.55;
    dimEls.push(ln(0, ty, it.w, ty, 'tw'), ln(0, ty - fs / 2, 0, ty + fs / 2, 'tw1'), ln(it.w, ty - fs / 2, it.w, ty + fs / 2, 'tw2'));
    dimEls.push(<g key="twl">{label(it.w / 2, ty, `${it.w}`, onDim ? () => onDim('w') : undefined)}</g>);
    const rx = it.w + P * 0.55;
    dimEls.push(ln(rx, 0, rx, it.h, 'rh'), ln(rx - fs / 2, 0, rx + fs / 2, 0, 'rh1'), ln(rx - fs / 2, it.h, rx + fs / 2, it.h, 'rh2'));
    dimEls.push(<g key="rhl">{label(rx, it.h / 2, `${it.h}`, onDim ? () => onDim('h') : undefined)}</g>);
    const by = it.h + cill + P * 0.45;
    let x = 0;
    colsShown.forEach(({ c, i }) => {
      dimEls.push(ln(x, by - fs / 2, x, by + fs / 2, `bt${i}`), ln(x, by, x + c.w, by, `bl${i}`));
      if (it.cols.length > 1) dimEls.push(<g key={`bl-l${i}`}>{label(x + c.w / 2, by, `${c.w}`, onDim ? () => onDim('col', i) : undefined, false, 'col')}</g>);
      x += c.w;
    });
    dimEls.push(ln(it.w, by - fs / 2, it.w, by + fs / 2, 'btend'));
    const multi = it.cols.findIndex(c => c.panes.length > 1);
    if (multi >= 0) {
      const lx = -P * 0.5; let y = 0;
      it.cols[multi].panes.forEach((p, ri) => {
        dimEls.push(ln(lx, y, lx, y + p.h, `ll${ri}`), ln(lx - fs / 2, y, lx + fs / 2, y, `lt${ri}`));
        dimEls.push(<g key={`ll-l${ri}`}>{label(lx, y + p.h / 2, `${p.h}`, onDim ? () => onDim('row', multi, ri) : undefined, false, 'col')}</g>);
        y += p.h;
      });
      dimEls.push(ln(lx - fs / 2, it.h, lx + fs / 2, it.h, 'ltend'));
    }
  }

  return (
    <svg viewBox={vb} style={{ width, height, display: 'block', ...style }} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={g.out} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3b465c" /><stop offset="1" stopColor="#1c2433" /></linearGradient>
        <linearGradient id={g.in} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d9ad3" /><stop offset="0.7" stopColor="#b9d8f1" /><stop offset="1" stopColor="#e3f0fa" /></linearGradient>
        <pattern id={g.tex} width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="7" fill="#fff" opacity=".22" /><circle cx="30" cy="28" r="9" fill="#fff" opacity=".16" /></pattern>
        <filter id={g.sh} x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy={fs / 3} stdDeviation={fs / 2.5} floodOpacity=".22" /></filter>
      </defs>
      {bg && <rect x={-P} y={-P} width={it.w + 2 * P} height={it.h + cill + 2 * P} fill="#f6f8f7" />}
      <g transform={mirror ? `translate(${it.w} 0) scale(-1 1)` : undefined}>
        {cill > 0 && <rect x={-35} y={it.h - 10} width={it.w + 70} height={cill + 10} rx={6} fill={cc} stroke={shade(cc, -0.25)} strokeWidth={5} />}
        <rect x={0} y={0} width={it.w} height={it.h} fill={fc} stroke={stroke} strokeWidth={6} filter={`url(#${g.sh})`} />
        {rects.map(paneEl)}
        {it.custom.filter(c => c.onDrawing && c.name).slice(0, 1).map(c => <text key="ce" x={it.w / 2} y={it.h + cill + fs * 1.4} textAnchor="middle" fontSize={fs * 0.8} fill="#6b7a78" transform={mirror ? `translate(${it.w} 0) scale(-1 1) translate(${-it.w} 0)` : undefined}>+ {c.name}</text>)}
      </g>
      {dimEls}
    </svg>
  );
}

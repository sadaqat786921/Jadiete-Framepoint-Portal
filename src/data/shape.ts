// Changing the shape of a drawn item: sizes, splits and joins. Every function returns a new item.
import { Item, Col, Pane, pane } from './qb';

const clone = (it: Item): Item => JSON.parse(JSON.stringify(it));
const r5 = (v: number) => Math.round(v / 5) * 5;
export const MIN = 200;

function spread(parts: number[], total: number) {
  const sum = parts.reduce((a, b) => a + b, 0) || 1;
  const out = parts.map(p => Math.max(MIN, r5((p / sum) * total)));
  out[out.length - 1] = total - out.slice(0, -1).reduce((a, b) => a + b, 0);
  return out;
}
export function setSize(it: Item, w: number, h: number): Item {
  const n = clone(it);
  n.w = Math.max(MIN * n.cols.length, Math.round(w)); n.h = Math.max(MIN, Math.round(h));
  const ws = spread(n.cols.map(c => c.w), n.w);
  n.cols.forEach((c, i) => { c.w = ws[i]; const hs = spread(c.panes.map(p => p.h), n.h); c.panes.forEach((p, j) => { p.h = hs[j]; }); });
  return n;
}
export function setColW(it: Item, ci: number, v: number): Item {
  const n = clone(it);
  if (n.cols.length < 2) return setSize(n, v, n.h);
  const nb = ci < n.cols.length - 1 ? ci + 1 : ci - 1;
  const both = n.cols[ci].w + n.cols[nb].w;
  const w = Math.min(both - MIN, Math.max(MIN, Math.round(v)));
  n.cols[ci].w = w; n.cols[nb].w = both - w;
  return n;
}
export function setRowH(it: Item, ci: number, ri: number, v: number): Item {
  const n = clone(it);
  const same = n.cols.filter(c => c.panes.length === n.cols[ci].panes.length);
  for (const c of same) {
    if (c.panes.length < 2) { continue; }
    const nb = ri < c.panes.length - 1 ? ri + 1 : ri - 1;
    const both = c.panes[ri].h + c.panes[nb].h;
    const h = Math.min(both - MIN, Math.max(MIN, Math.round(v)));
    c.panes[ri].h = h; c.panes[nb].h = both - h;
  }
  return n;
}
export function splitV(it: Item, ci: number, at?: number): Item {
  const n = clone(it);
  const c = n.cols[ci];
  if (c.w < MIN * 2) return n;
  const left = at !== undefined ? Math.min(c.w - MIN, Math.max(MIN, r5(at))) : r5(c.w / 2);
  const a: Col = { w: left, panes: c.panes.map(p => ({ ...p })) };
  const b: Col = { w: c.w - left, panes: c.panes.map(p => ({ ...p, opener: 'fixed' as const })) };
  n.cols.splice(ci, 1, a, b);
  return n;
}
export function splitH(it: Item, ci: number, ri: number, at?: number, allCols = false): Item {
  const n = clone(it);
  const cols = allCols ? n.cols.map((_, i) => i) : [ci];
  for (const k of cols) {
    const c = n.cols[k];
    // find the pane that contains the line (top offset `at` measured from the top of the frame)
    let idx = ri, top = 0;
    if (at !== undefined) { let y = 0; idx = c.panes.findIndex(p => { const hit = at > y && at < y + p.h; if (!hit) y += p.h; return hit; }); top = y; if (idx < 0) continue; }
    else top = c.panes.slice(0, idx).reduce((a, p) => a + p.h, 0);
    const p = c.panes[idx];
    if (p.h < MIN * 2) continue;
    const upper = at !== undefined ? Math.min(p.h - MIN, Math.max(MIN, r5(at - top))) : r5(p.h / 2);
    const A: Pane = { ...p, h: upper, opener: p.opener === 'fixed' ? 'fixed' : 'top' };
    const B: Pane = { ...p, h: p.h - upper, opener: 'fixed' };
    c.panes.splice(idx, 1, A, B);
  }
  return n;
}
export function joinV(it: Item, ci: number): Item {
  const n = clone(it);
  if (n.cols.length < 2) return n;
  const nb = ci < n.cols.length - 1 ? ci + 1 : ci - 1;
  const lo = Math.min(ci, nb);
  const merged: Col = { w: n.cols[ci].w + n.cols[nb].w, panes: n.cols[ci].panes };
  n.cols.splice(lo, 2, merged);
  return n;
}
export function joinH(it: Item, ci: number, ri: number): Item {
  const n = clone(it);
  const c = n.cols[ci];
  if (c.panes.length < 2) return n;
  const nb = ri < c.panes.length - 1 ? ri + 1 : ri - 1;
  const lo = Math.min(ri, nb);
  c.panes.splice(lo, 2, { ...c.panes[ri], h: c.panes[ri].h + c.panes[nb].h });
  return n;
}
export const blankFrame = (w: number, h: number, unit?: string): Col[] => [{ w, panes: [pane(h, 'fixed', unit)] }];

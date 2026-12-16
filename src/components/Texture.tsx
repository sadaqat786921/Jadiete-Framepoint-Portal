// Patterned (obscure) glass samples, drawn in SVG so every texture has its own look, like the photo samples in Framepoint.
import React from 'react';
import { textureImg, texturePrivacy } from '../data/catalog';

// Small seeded random so each texture always looks the same.
const rnd = (seed: string) => { let h = 2166136261; for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };
const base = (n: string) => n.replace(/^Ali Sliding Door - /, '');

// The marks for one 100 × 100 tile of the texture.
export function textureMarks(name: string, light = '#ffffff', dark = '#3b4a57'): React.ReactNode[] {
  const r = rnd(name);
  const t = base(name);
  const out: React.ReactNode[] = [];
  const sw = (o: number) => ({ fill: 'none', stroke: light, strokeOpacity: o, strokeLinecap: 'round' as const });
  const sd = (o: number) => ({ fill: 'none', stroke: dark, strokeOpacity: o, strokeLinecap: 'round' as const });
  if (t === 'Clear') return out;
  if (t === 'Arctic' || t === 'Florielle') { // crackled cells
    for (let i = 0; i < 26; i++) { const x = r() * 100, y = r() * 100, s = 6 + r() * 8; out.push(<path key={i} d={`M${x - s},${y} q${s / 2},${-s} ${s},${-s / 3} t${s},${s / 2} q${-s / 3},${s} ${-s},${s / 2} z`} {...sd(0.35)} strokeWidth={1.4} />, <path key={`h${i}`} d={`M${x - s + 2},${y - 1} q${s / 2},${-s + 2} ${s},${-s / 3}`} {...sw(0.7)} strokeWidth={1.2} />); }
    if (t === 'Florielle') for (let i = 0; i < 8; i++) { const x = r() * 100, y = r() * 100; out.push(<circle key={`f${i}`} cx={x} cy={y} r={4} {...sw(0.8)} strokeWidth={1.5} />); }
  } else if (t === 'Sycamore' || t === 'Autumn') { // leaves
    for (let i = 0; i < (t === 'Autumn' ? 9 : 6); i++) { const x = r() * 100, y = r() * 100, s = 10 + r() * 10, a = r() * 360; out.push(<g key={i} transform={`rotate(${a} ${x} ${y})`}>{[0, 72, 144, 216, 288].map(k => <path key={k} d={`M${x},${y} q${s / 3},${-s / 2} 0,${-s} q${-s / 3},${s / 2} 0,${s}`} transform={`rotate(${k} ${x} ${y})`} fill={light} fillOpacity={0.25} {...sd(0.3)} strokeWidth={1} />)}</g>); }
  } else if (t === 'Flemish' || t === 'Contora' || t === 'Cotswold') { // big ripples
    const vert = t === 'Flemish';
    for (let i = 0; i < 9; i++) { const o = i * 12 + r() * 4; out.push(<path key={i} d={vert ? `M${o},0 q8,12 0,25 t0,25 t0,25 t0,25` : `M0,${o} q12,${t === 'Cotswold' ? 4 : 8} 25,0 t25,0 t25,0 t25,0`} {...sw(0.75)} strokeWidth={3} />, <path key={`d${i}`} d={vert ? `M${o + 4},0 q8,12 0,25 t0,25 t0,25 t0,25` : `M0,${o + 4} q12,8 25,0 t25,0 t25,0 t25,0`} {...sd(0.3)} strokeWidth={2} />); }
  } else if (t === 'Taffeta' || t === 'Everglade') { // swirls
    for (let i = 0; i < 12; i++) { const x = r() * 100, y = r() * 100, s = 6 + r() * 10; out.push(<path key={i} d={`M${x},${y} c${s},${-s} ${s * 2},${s} ${s * 3},0 s${s},${-s} ${s * 2},${s / 2}`} {...sw(0.75)} strokeWidth={2} />, <path key={`d${i}`} d={`M${x},${y + 3} c${s},${-s} ${s * 2},${s} ${s * 3},0`} {...sd(0.25)} strokeWidth={1.4} />); }
  } else if (t === 'Warwick' || t === 'Reeded' || t === 'Charcoal Sticks') { // streaks
    const n = t === 'Reeded' ? 14 : 18;
    for (let i = 0; i < n; i++) { const x = (i * 100) / n + r() * 3, tilt = t === 'Warwick' ? 14 : t === 'Charcoal Sticks' ? (r() - 0.5) * 30 : 0; const y1 = t === 'Charcoal Sticks' ? r() * 60 : 0, y2 = t === 'Charcoal Sticks' ? y1 + 20 + r() * 30 : 100; out.push(<line key={i} x1={x} y1={y1} x2={x + tilt} y2={y2} {...sw(0.8)} strokeWidth={t === 'Reeded' ? 3 : 1.6} />, <line key={`d${i}`} x1={x + 2} y1={y1} x2={x + 2 + tilt} y2={y2} {...sd(0.3)} strokeWidth={1.2} />); }
  } else if (t === 'Mayflower') { // star flowers
    for (let i = 0; i < 12; i++) { const x = r() * 100, y = r() * 100, s = 5 + r() * 4; out.push(<g key={i}>{[0, 45, 90, 135].map(k => <line key={k} x1={x - s} y1={y} x2={x + s} y2={y} transform={`rotate(${k} ${x} ${y})`} {...sw(0.85)} strokeWidth={1.6} />)}<circle cx={x} cy={y} r={1.8} fill={dark} fillOpacity={0.4} /></g>); }
  } else if (t === 'Digital' || t === 'Minster') { // squares and diamonds
    for (let x = 0; x < 100; x += 12) for (let y = 0; y < 100; y += 12) out.push(<rect key={`${x}-${y}`} x={x + 2} y={y + 2} width={8} height={8} transform={t === 'Minster' ? `rotate(45 ${x + 6} ${y + 6})` : undefined} {...sw(0.6)} strokeWidth={1.4} />);
  } else if (t === 'Oak') { // wood grain
    for (let i = 0; i < 12; i++) { const y = i * 9 + r() * 3; out.push(<path key={i} d={`M0,${y} q25,${(r() - 0.5) * 10} 50,0 t50,0`} {...sw(0.7)} strokeWidth={2} />, <ellipse key={`k${i}`} cx={r() * 100} cy={y} rx={6} ry={2.5} {...sd(0.25)} strokeWidth={1} />); }
  } else if (t === 'Pelerine' || t === 'Stippolyte' || t === 'Canterbury') { // dots and rings
    const n = t === 'Stippolyte' ? 160 : 40;
    for (let i = 0; i < n; i++) { const x = r() * 100, y = r() * 100; out.push(t === 'Canterbury' ? <circle key={i} cx={x} cy={y} r={3 + r() * 4} {...sw(0.7)} strokeWidth={1.4} /> : <circle key={i} cx={x} cy={y} r={t === 'Stippolyte' ? 0.9 + r() : 2 + r() * 2} fill={light} fillOpacity={0.75} stroke={dark} strokeOpacity={0.2} />); }
  } else if (t === 'Satin' || t === 'Opal acid etched') { // frosted
    for (let i = 0; i < 220; i++) out.push(<circle key={i} cx={r() * 100} cy={r() * 100} r={0.6} fill={light} fillOpacity={0.9} />);
  } else { // Chantilly and anything else: lace swirls
    for (let i = 0; i < 16; i++) { const x = r() * 100, y = r() * 100, s = 4 + r() * 6; out.push(<circle key={i} cx={x} cy={y} r={s} {...sw(0.7)} strokeWidth={1.4} />, <circle key={`i${i}`} cx={x} cy={y} r={s / 2} {...sd(0.25)} strokeWidth={1} />); }
  }
  return out;
}

// One sample tile, like the photo samples in Framepoint's TEXTURES tab.
export function TextureSample({ name, size = 104 }: { name: string; size?: number }) {
  const photo = textureImg(name), priv = texturePrivacy(name);
  if (photo) return (
    <span style={{ position: 'relative', display: 'block', width: size, height: size * 0.9 }}>
      <img src={photo} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      {priv && <span title={`Privacy level ${priv} of 5`} style={{ position: 'absolute', right: 3, bottom: 3, display: 'flex', gap: 2, background: 'rgba(255,255,255,.88)', borderRadius: 6, padding: '2px 4px' }}>{[1, 2, 3, 4, 5].map(k => <i key={k} style={{ width: 5, height: 5, borderRadius: 3, background: k <= priv ? '#0b6e5c' : '#cfd8d5' }} />)}</span>}
    </span>
  );
  const id = `ts-${name.replace(/\W/g, '')}`;
  const frosted = /Satin|Opal/.test(name);
  return (
    <svg viewBox="0 0 100 90" width={size} height={size * 0.9} style={{ display: 'block' }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={name === 'Clear' ? '#ffffff' : frosted ? '#e9ecee' : '#c9ced2'} /><stop offset="0.55" stopColor={name === 'Clear' ? '#e6e3e0' : frosted ? '#dfe3e6' : '#9aa1a8'} /><stop offset="1" stopColor={name === 'Clear' ? '#8e8a86' : frosted ? '#cfd5d9' : '#6f777f'} /></linearGradient></defs>
      <rect width="100" height="90" fill={`url(#${id})`} />
      <g>{textureMarks(name)}</g>
    </svg>
  );
}

// Texture names offered for a product (aluminium sliding doors have their own set, like Framepoint).
export const ALI_SLIDING = ['Flemish', 'Florielle', 'Mayflower'].map(n => `Ali Sliding Door - ${n}`);

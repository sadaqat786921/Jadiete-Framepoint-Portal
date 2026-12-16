// Supplier option pickers for the designer: picture cards straight from the supplier brochures.
import React from 'react';
import { IconCheck, IconInfoCircle } from '@tabler/icons-react';
import { Group, Opt } from '../data/catalog';

export type SupVal = Record<string, string | string[]>;

export function OptCards({ options, value, multi, onChange, tall, cover }: { options: Opt[]; value: string | string[] | undefined; multi?: boolean; onChange: (v: string | string[]) => void; tall?: boolean; cover?: boolean }) {
  const has = (n: string) => (Array.isArray(value) ? value.includes(n) : value === n);
  const pick = (n: string) => {
    if (!multi) return onChange(n);
    const arr = Array.isArray(value) ? value : value ? [value] : [];
    onChange(arr.includes(n) ? arr.filter(x => x !== n) : [...arr, n]);
  };
  return (
    <div className={`sup-grid ${tall ? 'tall' : ''}`}>
      {options.map(o => (
        <button key={o.id} type="button" className={`sup-card ${has(o.name) ? 'on' : ''}`} onClick={() => pick(o.name)}>
          {has(o.name) && <span className="tick"><IconCheck size={13} /></span>}
          <span className={`ph ${cover ? 'cover' : ''}`}>{o.img ? <img src={o.img} alt={o.name} loading="lazy" /> : o.hex ? <span style={{ width: '70%', height: '70%', borderRadius: 8, background: o.hex, border: '1px solid rgba(0,0,0,.12)' }} /> : <span className="tiny muted">{multi ? 'Option' : 'Choice'}</span>}</span>
          <b style={{ fontWeight: 600 }}>{o.name}</b>
          {o.note && <span className="note">{o.note}</span>}
        </button>
      ))}
    </div>
  );
}

export function ColourChips({ options, value, onChange }: { options: Opt[]; value?: string; onChange: (v: string) => void }) {
  return <div className="sup-cols">{options.map(o => <button key={o.id} type="button" className={`sup-col ${value === o.name ? 'on' : ''}`} onClick={() => onChange(o.name)}><i style={{ background: o.hex }} />{o.name}</button>)}</div>;
}

// One option group (for example Roseview "Sash Horns" or Comp Door "Knockers"), with its colour choice when the brochure has one.
export function GroupPicker({ g, supplier, val, set }: { g: Group; supplier: string; val: SupVal; set: (k: string, v: string | string[]) => void }) {
  const v = val[g.id];
  return (
    <div className="vstack" style={{ gap: 10 }}>
      <div className="sup-head"><span className="tag">{supplier}</span><b>{g.title}</b>{g.multi && <span className="muted">· choose any</span>}</div>
      {g.note && <div className="alert info small"><IconInfoCircle size={16} />{g.note}</div>}
      <OptCards options={g.options} value={v} multi={g.multi} onChange={x => set(g.id, x)} />
      {g.colours && <><span className="small b">Colour</span><ColourChips options={g.colours} value={val[`${g.id}:colour`] as string} onChange={x => set(`${g.id}:colour`, x)} /></>}
    </div>
  );
}

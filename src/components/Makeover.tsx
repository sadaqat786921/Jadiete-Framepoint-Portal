import React from 'react';
import { Item, Makeover, QB } from '../data/qb';
import { WindowDrawing } from './Drawing';

// A photo of the home with the quote's windows placed on it.
export function MakeoverView({ m, q, onPick, selected, onDragStart }: { m: Makeover; q: QB; onPick?: (id: string) => void; selected?: string | null; onDragStart?: (id: string, e: React.PointerEvent) => void }) {
  return (
    <div className="makeover" style={{ filter: m.real ? 'saturate(1.08) contrast(1.04)' : undefined }}>
      <img src={m.photo} alt="" draggable={false} />
      {m.placed.map(p => {
        const it = q.lines.find(l => l.id === p.itemId) as Item | undefined;
        if (!it || it.type !== 'design' || !it.drawn) return null;
        return (
          <div key={p.id} className={`mk-item ${selected === p.id ? 'on' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.w}%`, aspectRatio: `${it.w} / ${it.h + (it.cill !== 'None' ? 50 : 0)}`, filter: m.real ? 'drop-shadow(0 3px 4px rgba(0,0,0,.35)) brightness(.96)' : 'drop-shadow(0 2px 3px rgba(0,0,0,.25))' }}
            onClick={onDragStart ? e => e.stopPropagation() : undefined}
            onPointerDown={onDragStart ? e => { e.stopPropagation(); onPick?.(p.id); onDragStart(p.id, e); } : undefined}>
            <WindowDrawing item={it} pad={0} />
          </div>
        );
      })}
      {m.real && <div className="mk-light" />}
    </div>
  );
}

import React, { useState } from 'react';
import { IconAlertTriangle, IconCheck, IconLock } from '@tabler/icons-react';
import { Modal, Tag, Field } from './ui';
import { QB, QStatus, STATUS_TONE } from '../data/qb';

export const IMG = { house: 'images/house.jpg', door: 'images/door.jpg', bifold: 'images/bifold.jpg', orangery: 'images/orangery.jpg', window: 'images/window.jpg', roof: 'images/roof.jpg' };

export function StatusTag({ q }: { q: Pick<QB, 'status' | 'archived'> }) {
  if (q.archived) return <Tag tone="grey">Archived</Tag>;
  return <Tag tone={STATUS_TONE[q.status]} icon={q.status === 'Locked' ? <IconLock size={12} /> : q.status === 'Signed' ? <IconCheck size={12} /> : undefined}>{q.status === 'Locked' ? 'Finished' : q.status}</Tag>;
}

export function Confirm({ title, body, cta, danger, onClose, onYes, reason }: { title: string; body: React.ReactNode; cta: string; danger?: boolean; onClose: () => void; onYes: (reason: string) => void; reason?: string }) {
  const [r, setR] = useState('');
  return (
    <Modal title={title} onClose={onClose} width={520} footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} disabled={!!reason && !r.trim()} onClick={() => { onYes(r); onClose(); }}>{cta}</button></>}>
      <div className="hstack" style={{ gap: 12, alignItems: 'flex-start' }}>
        {danger && <span className="tile" style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--err-bg)', color: 'var(--err)', flex: '0 0 40px' }}><IconAlertTriangle size={20} /></span>}
        <div className="t2" style={{ lineHeight: 1.55, fontSize: 13.5 }}>{body}</div>
      </div>
      {reason && <Field label={reason}><textarea className="input" rows={3} value={r} onChange={e => setR(e.target.value)} /></Field>}
    </Modal>
  );
}

export const STEPS: QStatus[] = ['Draft', 'Locked', 'Sent', 'Signed', 'Ordered'];
export const STEP_LABEL: Record<QStatus, string> = { Draft: 'Designing', Locked: 'Finished', Sent: 'Sent', Signed: 'Signed', Ordered: 'Ordered' };
export function QuoteSteps({ status }: { status: QStatus }) {
  const at = STEPS.indexOf(status);
  return (
    <div className="hstack" style={{ gap: 6 }}>
      {STEPS.map((s, i) => (
        <div key={s} className="vstack" style={{ flex: 1, gap: 6, minWidth: 70 }}>
          <div style={{ height: 6, borderRadius: 3, background: i <= at ? 'var(--primary)' : 'var(--border)' }} />
          <span className="tiny" style={{ color: i <= at ? 'var(--primary-dark)' : 'var(--muted)', fontWeight: i === at ? 700 : 400 }}>{STEP_LABEL[s]}</span>
        </div>
      ))}
    </div>
  );
}

export function NumberInput({ value, onChange, min = 0, max, step = 1, suffix, prefix, width = 110, disabled }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; suffix?: string; prefix?: string; width?: number; disabled?: boolean }) {
  return (
    <div className="hstack" style={{ border: '1px solid var(--border-input)', borderRadius: 8, height: 36, width, background: disabled ? 'var(--bg)' : '#fff', overflow: 'hidden' }}>
      {prefix && <span className="small muted" style={{ padding: '0 0 0 10px' }}>{prefix}</span>}
      <input type="number" disabled={disabled} value={Number.isFinite(value) ? value : 0} min={min} max={max} step={step} onChange={e => { let v = parseFloat(e.target.value); if (!Number.isFinite(v)) v = 0; if (max !== undefined) v = Math.min(max, v); onChange(Math.max(min, v)); }} style={{ border: 0, outline: 0, height: '100%', flex: 1, minWidth: 0, padding: '0 8px', fontSize: 13, background: 'transparent', textAlign: 'right' }} />
      {suffix && <span className="small muted" style={{ padding: '0 10px 0 0' }}>{suffix}</span>}
    </div>
  );
}

export function OptionGrid<T extends string>({ options, value, onChange, cols = 2, render }: { options: readonly T[] | T[]; value: T; onChange: (v: T) => void; cols?: number; render?: (o: T) => React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))`, gap: 8 }}>
      {options.map(o => (
        <button key={o} className={`opt ${o === value ? 'on' : ''}`} onClick={() => onChange(o)}>{render ? render(o) : o}{o === value && <IconCheck size={14} className="opt-tick" />}</button>
      ))}
    </div>
  );
}

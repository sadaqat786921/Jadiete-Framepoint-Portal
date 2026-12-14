// Shared demo state for the Quote Builder (saved in sessionStorage; "Reset demo data" clears it).
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  QB, Line, Customer, Lead, Order, Settings, User, DEFAULT_SETTINGS, DEFAULT_USERS, SEED_CUSTOMERS, SEED_QUOTES, SEED_LEADS, SEED_ORDERS, uid,
} from './qb';

const KEY = 'jadeite-quote-builder-v1';
export const TODAY = '2026-10-16';
export const nowLabel = () => `16 Oct, ${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`;
export const fmtDate = (iso: string) => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : '—');
export const gbp = (n: number) => `£${Math.round(n).toLocaleString('en-GB')}`;
export const gbp2 = (n: number) => `£${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export type Note = { id: string; icon: 'sign' | 'lead' | 'order' | 'quote'; title: string; sub: string; to: string; when: string; read: boolean };
type State = { layout: 'top' | 'side'; me: string; users: User[]; settings: Settings; customers: Customer[]; quotes: QB[]; leads: Lead[]; orders: Order[]; notes: Note[]; apiKey: string };

const fresh = (): State => {
  const quotes = SEED_QUOTES();
  return {
    layout: 'top', me: 'mh', users: DEFAULT_USERS.map(u => ({ ...u })), settings: DEFAULT_SETTINGS(), customers: SEED_CUSTOMERS.map(c => ({ ...c })), quotes, leads: SEED_LEADS.map(l => ({ ...l })), orders: SEED_ORDERS(quotes), apiKey: '',
    notes: [
      { id: 'n1', icon: 'lead', title: 'New design from the website', sub: 'Priya Desai designed 2 windows · Harrogate', to: '/leads', when: '08:52', read: false },
      { id: 'n2', icon: 'sign', title: 'Ashby Farm signed quote 401-1-v2', sub: 'Signed online by Helen Ashby · ready to order', to: '/quotes/q-ashby', when: 'Tue', read: false },
      { id: 'n3', icon: 'quote', title: 'Mrs Noble opened her quote', sub: 'Quote 398-1-v2 · opened 10 Oct', to: '/quotes/q-noble', when: 'Sat', read: true },
      { id: 'n4', icon: 'order', title: 'Emplas accepted order SO-48213', sub: 'Sarah and David Smith · windows', to: '/orders/o-smith', when: '02 Oct', read: true },
    ],
  };
};

type Ctx = State & {
  meUser: User; isAdmin: boolean; isManager: boolean;
  set: <K extends keyof State>(k: K, fn: (v: State[K]) => State[K]) => void;
  setQuote: (id: string, patch: Partial<QB> | ((q: QB) => Partial<QB>), what?: string) => void;
  setLine: (qid: string, lineId: string, patch: Partial<Line> | ((l: Line) => Partial<Line>)) => void;
  addLine: (qid: string, l: Line, what?: string) => void;
  removeLine: (qid: string, lineId: string) => void;
  newQuote: (customerId: string, name?: string, cust?: Customer) => QB;
  copyQuote: (qid: string) => QB;
  addCustomer: (c: Omit<Customer, 'id' | 'created' | 'archived' | 'owner'> & { owner?: string }) => Customer;
  notify: (n: Omit<Note, 'id' | 'when' | 'read'>) => void;
  visibleQuotes: QB[]; visibleCustomers: Customer[];
  reset: () => void;
};
const C = createContext<Ctx>(null as any);
export const useStore = () => useContext(C);
let refNo = 421;

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(() => {
    try { const raw = sessionStorage.getItem(KEY); if (raw) return { ...fresh(), ...JSON.parse(raw) }; } catch {}
    return fresh();
  });
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);
  const set: Ctx['set'] = (k, fn) => setS(p => ({ ...p, [k]: fn(p[k]) }));
  const meUser = s.users.find(u => u.id === s.me) || s.users[2];
  const who = meUser.name;
  const touch = (q: QB, what?: string): QB => ({ ...q, edited: nowLabel(), history: what ? [{ when: nowLabel(), who, what }, ...q.history] : q.history });
  const setQuote: Ctx['setQuote'] = (id, patch, what) => set('quotes', qs => qs.map(q => (q.id === id ? touch({ ...q, ...(typeof patch === 'function' ? patch(q) : patch) }, what) : q)));
  const setLine: Ctx['setLine'] = (qid, lineId, patch) => set('quotes', qs => qs.map(q => (q.id !== qid ? q : touch({ ...q, lines: q.lines.map(l => (l.id === lineId ? ({ ...l, ...(typeof patch === 'function' ? patch(l) : patch), ...(l.type === 'design' ? { edited: 'Just now' } : {}) } as Line) : l)) }))));
  const addLine: Ctx['addLine'] = (qid, l, what) => set('quotes', qs => qs.map(q => (q.id === qid ? touch({ ...q, lines: [...q.lines, l] }, what) : q)));
  const removeLine: Ctx['removeLine'] = (qid, lineId) => set('quotes', qs => qs.map(q => (q.id === qid ? touch({ ...q, lines: q.lines.filter(l => l.id !== lineId) }, 'Item removed') : q)));
  const newQuote: Ctx['newQuote'] = (customerId, name = 'New quote', cust) => {
    const c = cust || s.customers.find(x => x.id === customerId)!;
    const q: QB = {
      id: uid('q'), ref: `${refNo++}-1`, version: 1, name, customer: customerId, owner: c.owner || s.me, status: 'Draft', archived: false, created: nowLabel(), edited: nowLabel(), lines: [],
      notes: '', privateNotes: '', terms: c.terms, stages: c.stages.map(x => ({ ...x })), site: { address: c.address, postcode: c.postcode }, vatPct: s.settings.vatPct,
      adjust: 0, adjustShow: false, discount: 0, discountShow: true, totalOnly: !s.settings.itemised, attach: s.settings.docs.filter(d => d.attach).map(d => d.id),
      photos: [], makeovers: [], requests: [], history: [{ when: nowLabel(), who, what: 'Quote started' }],
    };
    set('quotes', qs => [q, ...qs]);
    return q;
  };
  const copyQuote: Ctx['copyQuote'] = qid => {
    const src = s.quotes.find(q => q.id === qid)!;
    const v = Math.max(...s.quotes.filter(q => q.ref === src.ref).map(q => q.version)) + 1;
    const q: QB = { ...JSON.parse(JSON.stringify(src)), id: uid('q'), version: v, status: 'Draft', archived: false, signing: undefined, order: undefined, validUntil: undefined, created: nowLabel(), edited: nowLabel(), history: [{ when: nowLabel(), who, what: `New version made from v${src.version}` }] };
    set('quotes', qs => [q, ...qs]);
    return q;
  };
  const addCustomer: Ctx['addCustomer'] = c => {
    const n: Customer = { ...c, id: uid('c'), owner: c.owner || s.me, archived: false, created: '16 Oct' } as Customer;
    set('customers', cs => [n, ...cs]);
    return n;
  };
  const notify: Ctx['notify'] = n => set('notes', ns => [{ ...n, id: uid('n'), when: 'Just now', read: false }, ...ns]);
  const isAdmin = meUser.role === 'Admin';
  const isManager = meUser.role === 'Manager' || isAdmin;
  const visibleQuotes = useMemo(() => (isManager || !s.settings.segmentation ? s.quotes : s.quotes.filter(q => q.owner === s.me)), [s.quotes, s.me, isManager, s.settings.segmentation]);
  const visibleCustomers = useMemo(() => (isManager || !s.settings.segmentation ? s.customers : s.customers.filter(c => c.owner === s.me)), [s.customers, s.me, isManager, s.settings.segmentation]);
  const reset = () => { try { sessionStorage.removeItem(KEY); } catch {} setS(fresh()); };
  return <C.Provider value={{ ...s, meUser, isAdmin, isManager, set, setQuote, setLine, addLine, removeLine, newQuote, copyQuote, addCustomer, notify, visibleQuotes, visibleCustomers, reset }}>{children}</C.Provider>;
}

export const useCustomer = (id?: string) => useStore().customers.find(c => c.id === id);
export const userName = (users: User[], id: string) => users.find(u => u.id === id)?.name || '—';

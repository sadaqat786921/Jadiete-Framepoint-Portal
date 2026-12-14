// My profile, Help and guides, and Settings (Admin only).
import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  IconUser, IconLock, IconKey, IconCopy, IconEye, IconEyeOff, IconChevronDown, IconChevronUp, IconHelpCircle, IconBook, IconSend, IconPhone, IconPlus, IconTrash, IconUpload,
  IconBuilding, IconUsers, IconBox, IconCurrencyPound, IconTool, IconFileText, IconReceipt, IconAlertTriangle, IconCheck, IconRefresh, IconPencil, IconShieldCheck,
} from '@tabler/icons-react';
import { useStore, gbp } from '../data/store';
import { PRODUCTS, RANGES, Range, Role, User, uid, itemCost, makeWindow, roundUp, nameOf, Part, JobType } from '../data/qb';
import { PageHead, Tabs, Field, Switch, Check, Modal, Tag, Avatar, Tile, useToast, Seg } from '../components/ui';
import { NumberInput, Confirm } from '../components/bits';
import { PaymentFields } from '../components/Modals';

export function Profile() {
  const st = useStore();
  const toast = useToast();
  const me = st.meUser;
  const [tab, setTab] = useState('me');
  const [d, setD] = useState({ name: me.name, title: me.title, phone: me.phone, email: me.email });
  const [pw, setPw] = useState({ cur: '', a: '', b: '' });
  const [show, setShow] = useState(false);
  const [key, setKey] = useState<string | null>(null);
  const [regen, setRegen] = useState(false);
  const strong = pw.a.length >= 10 && /\d/.test(pw.a) && /[A-Za-z]/.test(pw.a);
  const make = () => { const k = `jgl_live_${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`; setKey(k); st.set('apiKey', () => k.slice(-4)); toast('New key made · copy it now'); };
  return (
    <>
      <PageHead title="My profile" crumbs={[{ label: 'Home', to: '/' }, { label: 'My profile' }]} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'me', label: 'My details' }, { id: 'security', label: 'Password and sign-in' }, { id: 'api', label: 'Connections' }]} />
      {tab === 'me' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="hstack" style={{ gap: 12 }}><Avatar i={me.initials} size={52} bg="#00c7a1" fg="#0b1f1b" /><div className="vstack" style={{ gap: 2 }}><b style={{ fontSize: 16 }}>{me.name}</b><span className="small muted">{me.title}</span></div></div>
            <div className="grid-2">
              <Field label="Name"><input className="input" value={d.name} onChange={e => setD({ ...d, name: e.target.value })} /></Field>
              <Field label="Job title"><input className="input" value={d.title} onChange={e => setD({ ...d, title: e.target.value })} /></Field>
              <Field label="Phone (optional)"><input className="input" value={d.phone} onChange={e => setD({ ...d, phone: e.target.value })} /></Field>
              <Field label="Email" hint="You sign in with this. Quotes you email come from this address."><input className="input" value={d.email} onChange={e => setD({ ...d, email: e.target.value })} /></Field>
            </div>
            <button className="btn btn-primary" style={{ alignSelf: 'flex-end' }} disabled={!d.name.trim() || !/\S+@\S+/.test(d.email)} onClick={() => { st.set('users', us => us.map(u => (u.id === me.id ? { ...u, ...d, initials: d.name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase() } : u))); toast('Your details are saved'); }}>Save changes</button>
          </div>
          <div className="card">
            <b>What you can do</b>
            <div className="spec">{[['Role', me.role], ['Most discount you can give', `${me.maxDiscount}%`], ['You see', me.role === 'User' && st.settings.segmentation ? 'Only your own customers and quotes' : "Everyone's customers and quotes"], ['Settings', me.role === 'Admin' ? 'Yes' : 'No']].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
            <span className="tiny muted">Only an Admin can change your role or discount.</span>
          </div>
        </div>
      )}
      {tab === 'security' && (
        <div className="grid-2">
          <div className="card">
            <b>Change your password</b>
            {(['cur', 'a', 'b'] as const).map(k => <Field key={k} label={k === 'cur' ? 'Current password' : k === 'a' ? 'New password' : 'New password again'}><div className="hstack" style={{ gap: 6 }}><input className="input" type={show ? 'text' : 'password'} value={pw[k]} onChange={e => setPw({ ...pw, [k]: e.target.value })} /><button className="icon-btn" onClick={() => setShow(!show)}>{show ? <IconEyeOff size={16} /> : <IconEye size={16} />}</button></div></Field>)}
            <span className="tiny" style={{ color: pw.a && !strong ? 'var(--err)' : 'var(--muted)' }}>At least 10 characters, with letters and numbers.</span>
            {pw.b && pw.a !== pw.b && <span className="tiny" style={{ color: 'var(--err)' }}>The new passwords are not the same.</span>}
            <button className="btn btn-primary" style={{ alignSelf: 'flex-end' }} disabled={!pw.cur || !strong || pw.a !== pw.b} onClick={() => { setPw({ cur: '', a: '', b: '' }); toast('Password changed'); }}>Change password</button>
          </div>
          <div className="card">
            <b>Signing in</b>
            <div className="hstack" style={{ gap: 12 }}><Tile icon={<IconShieldCheck size={20} />} size={42} color="#1f9d5b" /><div className="vstack" style={{ gap: 2 }}><b>Sign-in code is on</b><span className="small muted">We text a 6-digit code to {me.phone.slice(0, 5)} ••• {me.phone.slice(-3)} each time you sign in on a new device.</span></div></div>
            <button className="btn btn-grey btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => toast('Signed out of all other devices')}><IconRefresh size={15} />Sign out of my other devices</button>
          </div>
        </div>
      )}
      {tab === 'api' && (
        <div className="card" style={{ maxWidth: 760 }}>
          <b>Connect other systems</b>
          <span className="small muted">Used to link the Quote Builder to the Jadeite platform, for example to send signed quotes to the office.</span>
          <Field label="Your user number"><div className="hstack" style={{ gap: 8 }}><input className="input" readOnly value={`usr_${me.id}_2026`} /><button className="btn btn-grey" onClick={() => { navigator.clipboard?.writeText(`usr_${me.id}_2026`).catch(() => {}); toast('Copied'); }}><IconCopy size={16} />Copy</button></div></Field>
          {key ? (
            <div className="vstack" style={{ gap: 8 }}>
              <div className="alert warn small"><IconAlertTriangle size={16} />Copy this key now. You will not see it again.</div>
              <div className="hstack" style={{ gap: 8 }}><input className="input" readOnly value={key} /><button className="btn btn-dark" onClick={() => { navigator.clipboard?.writeText(key).catch(() => {}); toast('Key copied'); }}><IconCopy size={16} />Copy</button></div>
              <button className="btn btn-grey btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setKey(null)}>I have copied it</button>
            </div>
          ) : (
            <div className="hstack" style={{ gap: 10 }}>
              <span className="small">{st.apiKey ? <>A key ending <b>…{st.apiKey}</b> is in use.</> : 'No key yet.'}</span>
              <button className="btn btn-primary btn-sm ml-auto" onClick={() => (st.apiKey ? setRegen(true) : make())}><IconKey size={15} />{st.apiKey ? 'Make a new key' : 'Make a key'}</button>
            </div>
          )}
          {regen && <Confirm title="Make a new key?" danger cta="Make a new key" body="The old key stops working straight away. Anything using it must be given the new one." onClose={() => setRegen(false)} onYes={make} />}
        </div>
      )}
    </>
  );
}

const FAQ: [string, [string, string][]][] = [
  ['Getting started', [['Do I need to install anything?', 'No. The Quote Builder runs in the web browser on a computer or tablet. On an iPad, add it to the home screen for one-tap access.'], ['Can I use it without internet?', 'Yes, while designing. Your changes are kept on the device and saved when you are back online. Sending quotes needs internet.'], ['What screen size works best?', 'Any tablet or computer. A 12-inch tablet is ideal in a customer\'s home.']]],
  ['Quotes', [['Why can\'t I change a quote?', 'Once a quote is downloaded, printed, emailed or a link is made, it is finished so the customer always sees what they agreed to. Press “New version” to make a copy you can change.'], ['Can one quote have products from different suppliers?', 'Yes. When the quote is signed, each supplier gets its own order.'], ['How do I see my cost price?', 'Tap the price at the top of the designer, or switch on Show prices on the quote.'], ['Can I add our terms to the quote?', 'Yes. Up to 3 PDFs from the document store go with each quote. Choose them on the Documents tab.']]],
  ['Privacy', [['Who can see my quotes?', 'You, managers and admins. If the admin switches it on, salespeople only see their own customers.'], ['Do suppliers see our prices?', 'No. Suppliers only see their own order with cost prices.']]],
];
const GUIDES: [string, string, string[]][] = [
  ['Draw a window', 'Designing', ['Press New item and pick the product.', 'Choose the job and type where it goes.', 'Press and drag a box on the grid to draw the frame.', 'Draw a line up and down to split it into two panes, or across for a top light.', 'Press Confirm.']],
  ['Choose which panes open', 'Designing', ['Open the “Which panes open” step.', 'Tap a pane on the drawing.', 'Pick left hung, right hung, top hung or fixed.']],
  ['Two colours (dual colour)', 'Designing', ['Open Colours.', 'Choose Outside and pick a colour.', 'Switch off “Same colour inside and outside”, choose Inside and pick white.']],
  ['Copy colours to every item', 'Designing', ['In the designer, press “Copy colours to other items”.', 'Tick the items to change.', 'Press Copy.']],
  ['Add a bay or coupled windows', 'Designing', ['Pick “Bay or coupled windows”.', 'Draw the whole width, then draw lines to split each frame.', 'Add a bay pole from Extras if needed.']],
  ['Add a cill, handles and extras', 'Designing', ['Frame step: choose the cill depth.', 'Handles step: choose the handle and vents.', 'Extras step: switch on what you need, or add your own.']],
  ['Add an extra like scaffolding', 'Quotes', ['Press New item, then the Extras tab.', 'Pick the extra, set how many and the price.', 'Press Add to quote.']],
  ['Give a discount', 'Pricing', ['On the Items tab, switch on Show prices.', 'Type the discount %. You can give up to your own limit.', 'Tick “Show on the quote” if the customer should see it.']],
  ['One total for the job', 'Pricing', ['Switch on Show prices.', 'Tick “One total for the job”. Item prices are hidden on the quote.']],
  ['Send a quote and get it signed', 'Quotes', ['Press Finish and send.', 'Check the preview, then press Email to the customer.', 'Leave “Add a link to sign online” ticked. You get a notification when they sign.']],
  ['Make a picture of the home', 'Quotes', ['Open the Visualiser tab and upload a photo.', 'Press Start a makeover.', 'Place each item and drag it over the opening.', 'Press Make it look real, then Save picture.']],
  ['Order from the suppliers', 'Orders', ['Open the signed quote and press Start the supplier orders.', 'Check each order and press Checked · ready to send.', 'Press Send. When they confirm, add their order number.']],
];
export function Help() {
  const st = useStore();
  const toast = useToast();
  const [open, setOpen] = useState<string | null>(FAQ[0][1][0][0]);
  const [guide, setGuide] = useState<(typeof GUIDES)[number] | null>(null);
  const [g, setG] = useState('All');
  const [msg, setMsg] = useState('');
  const admin = st.users.find(u => u.role === 'Admin');
  return (
    <>
      <PageHead title="Help and guides" crumbs={[{ label: 'Home', to: '/' }, { label: 'Help and guides' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20, alignItems: 'flex-start' }}>
        <div className="vstack" style={{ gap: 20 }}>
          <div className="card">
            <div className="between"><b style={{ fontSize: 15 }}>Step-by-step guides</b><span className="hstack" style={{ gap: 6 }}>{['All', 'Designing', 'Quotes', 'Pricing', 'Orders'].map(x => <button key={x} className={`chip ${g === x ? 'on' : ''}`} onClick={() => setG(x)}>{x}</button>)}</span></div>
            <div className="grid-2">{GUIDES.filter(x => g === 'All' || x[1] === g).map(x => <button key={x[0]} className="card hstack" style={{ flexDirection: 'row', gap: 12, padding: 12, textAlign: 'left', cursor: 'pointer' }} onClick={() => setGuide(x)}><Tile icon={<IconBook size={18} />} size={38} /><span className="vstack" style={{ gap: 2 }}><b className="small">{x[0]}</b><span className="tiny muted">{x[1]} · {x[2].length} steps</span></span></button>)}</div>
          </div>
          <div className="card">
            <b style={{ fontSize: 15 }}>Questions people ask</b>
            {FAQ.map(([sec, qs]) => <div key={sec} className="vstack" style={{ gap: 6 }}><span className="tiny b muted">{sec}</span>{qs.map(([q, a]) => <div key={q} style={{ border: '1px solid var(--border)', borderRadius: 10 }}><button className="between" style={{ width: '100%', border: 0, background: 'none', padding: '12px 14px', textAlign: 'left' }} onClick={() => setOpen(open === q ? null : q)}><b className="small">{q}</b>{open === q ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}</button>{open === q && <div className="small t2" style={{ padding: '0 14px 12px', lineHeight: 1.55 }}>{a}</div>}</div>)}</div>)}
          </div>
        </div>
        <div className="card">
          <b style={{ fontSize: 15 }}>Ask for help</b>
          <span className="small muted">Your message goes to {admin?.name} ({admin?.title}).</span>
          <textarea className="input" rows={5} value={msg} onChange={e => setMsg(e.target.value)} placeholder="What do you need help with?" />
          <button className="btn btn-primary" disabled={!msg.trim()} onClick={() => { setMsg(''); toast(`Sent to ${admin?.name}`); }}><IconSend size={16} />Send</button>
          <span className="hstack small t2" style={{ gap: 8 }}><IconPhone size={15} />Or call the office on {st.settings.company.phone}</span>
        </div>
      </div>
      {guide && <Modal title={guide[0]} sub={guide[1]} onClose={() => setGuide(null)} width={540} footer={<button className="btn btn-primary" onClick={() => setGuide(null)}>Got it</button>}>{guide[2].map((s, i) => <div key={i} className="hstack" style={{ gap: 12, alignItems: 'flex-start' }}><span className="tile" style={{ width: 28, height: 28, borderRadius: 14, background: 'var(--primary)', color: 'var(--deep)', fontWeight: 700, flex: '0 0 28px' }}>{i + 1}</span><span style={{ paddingTop: 4 }}>{s}</span></div>)}</Modal>}
    </>
  );
}

/* ---------------- Settings (Admin) ---------------- */
export function Settings() {
  const st = useStore();
  const [tab, setTab] = useState('company');
  if (!st.isAdmin) return <Navigate to="/" replace />;
  return (
    <>
      <PageHead title="Settings" crumbs={[{ label: 'Home', to: '/' }, { label: 'Settings' }]} />
      <span className="t2" style={{ marginTop: -10 }}>Only admins see this page. Changes apply to everyone straight away.</span>
      <Tabs value={tab} onChange={setTab} items={[{ id: 'company', label: 'Company and quote' }, { id: 'team', label: 'Team', n: st.users.length }, { id: 'products', label: 'Products and suppliers' }, { id: 'prices', label: 'Prices and markup' }, { id: 'jobs', label: 'Job types', n: st.settings.jobTypes.length }, { id: 'extras', label: 'Extras shop', n: st.settings.parts.length }, { id: 'terms', label: 'Payment terms' }, { id: 'docs', label: 'Documents', n: st.settings.docs.length }]} />
      {tab === 'company' && <CompanyTab />}
      {tab === 'team' && <TeamTab />}
      {tab === 'products' && <ProductsTab />}
      {tab === 'prices' && <PricesTab />}
      {tab === 'jobs' && <JobsTab />}
      {tab === 'extras' && <ExtrasTab />}
      {tab === 'terms' && <TermsTab />}
      {tab === 'docs' && <DocsTab />}
    </>
  );
}
function CompanyTab() {
  const st = useStore();
  const toast = useToast();
  const [c, setC] = useState(st.settings.company);
  const [valid, setValid] = useState(st.settings.validDays);
  const s = (p: Partial<typeof c>) => setC(x => ({ ...x, ...p }));
  return (
    <div className="card" style={{ maxWidth: 900 }}>
      <b style={{ fontSize: 15 }}>What goes on every quote</b>
      <div className="grid-2">
        <Field label="Company name"><input className="input" value={c.name} onChange={e => s({ name: e.target.value })} /></Field>
        <Field label="VAT number"><input className="input" value={c.vatNo} onChange={e => s({ vatNo: e.target.value })} /></Field>
        <Field label="Address"><input className="input" value={c.address} onChange={e => s({ address: e.target.value })} /></Field>
        <Field label="Phone"><input className="input" value={c.phone} onChange={e => s({ phone: e.target.value })} /></Field>
        <Field label="Email"><input className="input" value={c.email} onChange={e => s({ email: e.target.value })} /></Field>
        <Field label="Quotes are valid for"><NumberInput value={valid} min={1} max={180} onChange={setValid} suffix="days" width={160} /></Field>
        <Field label="Lead time"><input className="input" value={c.leadTime} onChange={e => s({ leadTime: e.target.value })} /></Field>
        <Field label="Guarantee"><input className="input" value={c.guarantee} onChange={e => s({ guarantee: e.target.value })} /></Field>
      </div>
      <Field label="Small print at the bottom of each page"><textarea className="input" rows={2} value={c.footer} onChange={e => s({ footer: e.target.value })} /></Field>
      <div className="hstack" style={{ gap: 24 }}><span className="hstack small" style={{ gap: 8 }}><Switch on={c.coverPage} onChange={v => s({ coverPage: v })} />Start each quote with a cover page</span><span className="hstack small" style={{ gap: 8 }}><Switch on={st.settings.itemised} onChange={v => st.set('settings', x => ({ ...x, itemised: v }))} />Show a price for each item on new quotes</span></div>
      <button className="btn btn-primary" style={{ alignSelf: 'flex-end' }} onClick={() => { st.set('settings', x => ({ ...x, company: c, validDays: valid })); toast('Company details saved'); }}>Save</button>
    </div>
  );
}
function TeamTab() {
  const st = useStore();
  const toast = useToast();
  const [edit, setEdit] = useState<User | null | 'new'>(null);
  const admins = st.users.filter(u => u.role === 'Admin' && u.active).length;
  return (
    <>
      <div className="card" style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Switch on={st.settings.segmentation} onChange={v => { st.set('settings', x => ({ ...x, segmentation: v })); toast(v ? 'Salespeople now only see their own customers' : 'Everyone can now see every customer'); }} /><div className="vstack" style={{ gap: 2 }}><b>Salespeople only see their own customers and quotes</b><span className="small muted">Managers and admins always see everything.</span></div></div>
      <div className="card flush">
        <div className="toolbar"><b>People who use the Quote Builder</b><button className="btn btn-primary btn-sm ml-auto" onClick={() => setEdit('new')}><IconPlus size={15} />Add a person</button></div>
        <table className="tbl"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Most discount</th><th>Active</th><th></th></tr></thead><tbody>
          {st.users.map(u => <tr key={u.id}><td><div className="hstack" style={{ gap: 10 }}><Avatar i={u.initials} size={32} /><div className="vstack" style={{ gap: 1 }}><b>{u.name}</b><span className="tiny muted">{u.title}</span></div></div></td><td className="t2">{u.email}</td><td><Tag tone={u.role === 'Admin' ? 'solid-info' : u.role === 'Manager' ? 'jade' : 'grey'}>{u.role}</Tag></td><td>{u.maxDiscount}%</td>
            <td><Switch on={u.active} onChange={v => { if (!v && (u.id === st.me || (u.role === 'Admin' && admins < 2))) return toast(u.id === st.me ? "You can't switch yourself off" : 'There must always be one admin'); st.set('users', us => us.map(x => (x.id === u.id ? { ...x, active: v } : x))); toast(v ? `${u.name} can sign in` : `${u.name} can no longer sign in`); }} /></td>
            <td><button className="btn btn-ghost btn-xs" onClick={() => setEdit(u)}><IconPencil size={14} />Change</button></td></tr>)}
        </tbody></table>
      </div>
      <div className="grid-3">{[['Admin', 'Everything, including Settings, users, prices and suppliers.'], ['Manager', "Sees everyone's quotes, archives customers, reports for the whole team."], ['User', 'Designs and sends their own quotes. No Settings.']].map(([r, d]) => <div key={r} className="card"><Tag tone={r === 'Admin' ? 'solid-info' : r === 'Manager' ? 'jade' : 'grey'}>{r}</Tag><span className="small t2">{d}</span></div>)}</div>
      {edit && <UserModal value={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </>
  );
}
function UserModal({ value, onClose }: { value?: User; onClose: () => void }) {
  const st = useStore();
  const toast = useToast();
  const [u, setU] = useState<User>(value || { id: uid('u'), name: '', initials: '', title: 'Salesperson', email: '', phone: '', role: 'User', maxDiscount: 10, active: true });
  const s = (p: Partial<User>) => setU(x => ({ ...x, ...p }));
  const lastAdmin = value?.role === 'Admin' && st.users.filter(x => x.role === 'Admin' && x.active).length < 2;
  const save = () => {
    const n = { ...u, initials: u.name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase() };
    st.set('users', us => (value ? us.map(x => (x.id === u.id ? n : x)) : [...us, n]));
    toast(value ? 'Saved' : `Invite sent to ${u.email}`); onClose();
  };
  return (
    <Modal title={value ? `Change ${value.name}` : 'Add a person'} sub={value ? undefined : 'They get an email to set their password. The link works for 7 days.'} onClose={onClose} width={560}
      footer={<><button className="btn btn-grey" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!u.name.trim() || !/\S+@\S+/.test(u.email)} onClick={save}>{value ? 'Save' : 'Send invite'}</button></>}>
      <div className="grid-2">
        <Field label="Name"><input className="input" value={u.name} onChange={e => s({ name: e.target.value })} /></Field>
        <Field label="Job title"><input className="input" value={u.title} onChange={e => s({ title: e.target.value })} /></Field>
        <Field label="Email"><input className="input" value={u.email} onChange={e => s({ email: e.target.value })} /></Field>
        <Field label="Phone"><input className="input" value={u.phone} onChange={e => s({ phone: e.target.value })} /></Field>
      </div>
      <Field label="Role" hint={lastAdmin ? 'This is the only admin, so the role cannot change.' : undefined}><Seg value={u.role} onChange={v => !lastAdmin && s({ role: v as Role })} items={['User', 'Manager', 'Admin'].map(r => ({ id: r, label: r }))} /></Field>
      <Field label="Most discount they can give"><NumberInput value={u.maxDiscount} max={50} onChange={v => s({ maxDiscount: v })} suffix="%" width={140} /></Field>
    </Modal>
  );
}
function ProductsTab() {
  const st = useStore();
  const toast = useToast();
  const [ren, setRen] = useState<{ id: string; name: string } | null>(null);
  const setSup = (name: string, p: any) => st.set('settings', x => ({ ...x, suppliers: x.suppliers.map(s => (s.name === name ? { ...s, ...p } : s)) }));
  return (
    <div className="vstack" style={{ gap: 20 }}>
      <div className="card flush">
        <div className="toolbar"><b>Suppliers</b><span className="small muted">Products from connected suppliers can be quoted and ordered.</span></div>
        <table className="tbl"><thead><tr><th>Supplier</th><th>Code</th><th>Orders go to</th><th>Usual lead time</th><th>Connected</th></tr></thead><tbody>
          {st.settings.suppliers.map(s => <tr key={s.name}><td><b>{s.name}</b></td><td className="t2">{s.code}</td><td><input className="input" style={{ height: 34 }} value={s.email} onChange={e => setSup(s.name, { email: e.target.value })} /></td><td><NumberInput value={s.leadWeeks} min={1} max={20} onChange={v => setSup(s.name, { leadWeeks: v })} suffix="weeks" width={130} /></td>
            <td>{s.connected ? <Tag tone="ok">Connected</Tag> : <button className="btn btn-dark btn-xs" onClick={() => { setSup(s.name, { connected: true }); toast(`${s.name} accepted the invite · their products are ready`); }}>Ask to connect</button>}</td></tr>)}
        </tbody></table>
      </div>
      {RANGES.filter(r => r !== 'Extras').map(r => (
        <div key={r} className="card flush">
          <div className="toolbar"><b>{r}</b><span className="hstack small ml-auto" style={{ gap: 8 }}><Switch on={st.settings.rangeOn[r]} onChange={v => st.set('settings', x => ({ ...x, rangeOn: { ...x.rangeOn, [r]: v } }))} />Show this range</span></div>
          <table className="tbl"><tbody>
            {PRODUCTS.filter(p => p.range === r).map(p => { const sup = st.settings.suppliers.find(s => s.name === p.supplier); return (
              <tr key={p.id}><td style={{ width: 50 }}><Switch on={st.settings.productOn[p.id] !== false} onChange={v => st.set('settings', x => ({ ...x, productOn: { ...x.productOn, [p.id]: v } }))} /></td>
                <td><b>{nameOf(st.settings, p)}</b>{st.settings.productName[p.id] && <div className="tiny muted">Supplier's name: {p.name}</div>}</td><td className="t2">{p.supplier}{sup && !sup.connected && <Tag tone="warn">Not connected</Tag>}</td>
                <td style={{ textAlign: 'right' }}><button className="btn btn-ghost btn-xs" onClick={() => setRen({ id: p.id, name: nameOf(st.settings, p) })}><IconPencil size={14} />Our name for it</button></td></tr>); })}
          </tbody></table>
        </div>
      ))}
      {ren && <Modal title="Our name for this product" sub="Shown to customers on quotes. Suppliers still see their own name." onClose={() => setRen(null)} width={480} footer={<><button className="btn btn-grey" onClick={() => { st.set('settings', x => { const n = { ...x.productName }; delete n[ren.id]; return { ...x, productName: n }; }); setRen(null); }}>Use the supplier's name</button><button className="btn btn-primary" disabled={!ren.name.trim()} onClick={() => { st.set('settings', x => ({ ...x, productName: { ...x.productName, [ren.id]: ren.name.trim() } })); setRen(null); toast('Name saved'); }}>Save</button></>}><Field label="Name"><input className="input" value={ren.name} onChange={e => setRen({ ...ren, name: e.target.value })} /></Field></Modal>}
    </div>
  );
}
function PricesTab() {
  const st = useStore();
  const s = st.settings;
  const set = (p: Partial<typeof s>) => st.set('settings', x => ({ ...x, ...p }));
  const ex = makeWindow('Example', 'two', 'pv-cas');
  const cost = itemCost(ex, s);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 20, alignItems: 'flex-start' }}>
      <div className="card">
        <b style={{ fontSize: 15 }}>How selling prices are worked out</b>
        <span className="small muted">Selling price = supplier cost + fitting, plus the markup. Changes apply to draft quotes straight away. Finished quotes keep their prices.</span>
        <Field label="Usual markup"><NumberInput value={s.markup} max={300} onChange={v => set({ markup: v })} suffix="%" width={140} /></Field>
        <span className="small b t2">A different markup for a range (leave empty to use the usual one)</span>
        <div className="grid-2">{RANGES.filter(r => r !== 'Extras').map(r => <div key={r} className="hstack" style={{ gap: 8 }}><span className="small" style={{ width: 130 }}>{r}</span><input className="input" style={{ width: 100 }} type="number" placeholder={`${s.markup}`} value={s.rangeMarkup[r] ?? ''} onChange={e => set({ rangeMarkup: { ...s.rangeMarkup, [r]: e.target.value === '' ? undefined : +e.target.value } })} /><span className="small muted">%</span></div>)}</div>
        <div className="grid-2"><Field label="Round selling prices up to"><Seg value={String(s.roundTo)} onChange={v => set({ roundTo: +v })} items={[{ id: '1', label: '£1' }, { id: '5', label: '£5' }, { id: '10', label: '£10' }]} /></Field><Field label="VAT on new quotes"><NumberInput value={s.vatPct} max={30} onChange={v => set({ vatPct: v })} suffix="%" width={120} /></Field></div>
      </div>
      <div className="card"><b>Example</b><span className="small muted">A 1200 × 1200 white casement with one opener, taken out and replaced.</span>
        <div className="spec">{[['Cost (supplier + fitting)', gbp(cost)], ['Markup', `${s.rangeMarkup.PVCu ?? s.markup}%`], ['Selling price (ex VAT)', gbp(roundUp(cost * (1 + (s.rangeMarkup.PVCu ?? s.markup) / 100), s.roundTo))], ['With VAT', gbp(roundUp(cost * (1 + (s.rangeMarkup.PVCu ?? s.markup) / 100), s.roundTo) * (1 + s.vatPct / 100))]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div>
      </div>
    </div>
  );
}
function JobsTab() {
  const st = useStore();
  const toast = useToast();
  const [del, setDel] = useState<JobType | null>(null);
  const upd = (id: string, p: Partial<JobType>) => st.set('settings', x => ({ ...x, jobTypes: x.jobTypes.map(j => (j.id === id ? { ...j, ...p } : j)) }));
  return (
    <div className="card flush">
      <div className="toolbar"><b>Job types</b><span className="small muted">The fitting price is added to the cost of each window or door with this job.</span><button className="btn btn-primary btn-sm ml-auto" onClick={() => st.set('settings', x => ({ ...x, jobTypes: [...x.jobTypes, { id: uid('jt'), name: 'New job type', window: 0, door: 0, note: '' }] }))}><IconPlus size={15} />Add a job type</button></div>
      <table className="tbl"><thead><tr><th>Name</th><th>Fitting a window</th><th>Fitting a door</th><th>Note</th><th></th></tr></thead><tbody>
        {st.settings.jobTypes.map(j => <tr key={j.id}><td><input className="input" style={{ height: 34 }} value={j.name} onChange={e => upd(j.id, { name: e.target.value })} /></td><td><NumberInput value={j.window} onChange={v => upd(j.id, { window: v })} prefix="£" width={110} /></td><td><NumberInput value={j.door} onChange={v => upd(j.id, { door: v })} prefix="£" width={110} /></td><td><input className="input" style={{ height: 34 }} value={j.note} onChange={e => upd(j.id, { note: e.target.value })} /></td><td><button className="icon-btn" style={{ color: 'var(--err)' }} disabled={st.settings.jobTypes.length < 2} onClick={() => setDel(j)}><IconTrash size={15} /></button></td></tr>)}
      </tbody></table>
      {del && <Confirm title="Remove this job type?" danger cta="Remove" body={`“${del.name}” will no longer be offered. Items already using it keep the name but no fitting price.`} onClose={() => setDel(null)} onYes={() => { st.set('settings', x => ({ ...x, jobTypes: x.jobTypes.filter(y => y.id !== del.id) })); toast('Job type removed'); }} />}
    </div>
  );
}
function ExtrasTab() {
  const st = useStore();
  const toast = useToast();
  const [del, setDel] = useState<Part | null>(null);
  const upd = (id: string, p: Partial<Part>) => st.set('settings', x => ({ ...x, parts: x.parts.map(j => (j.id === id ? { ...j, ...p } : j)) }));
  return (
    <div className="card flush">
      <div className="toolbar"><b>Extras shop</b><span className="small muted">Things that are not a window or door, like scaffolding or waste.</span><button className="btn btn-primary btn-sm ml-auto" onClick={() => st.set('settings', x => ({ ...x, parts: [...x.parts, { id: uid('p'), group: 'Services', name: 'New extra', unit: 'Each', price: 0, cost: 0 }] }))}><IconPlus size={15} />Add an extra</button></div>
      <table className="tbl"><thead><tr><th>Group</th><th>Name</th><th>Priced</th><th>Cost</th><th>Selling price</th><th></th></tr></thead><tbody>
        {st.settings.parts.map(p => <tr key={p.id}><td><input className="input" style={{ height: 34, width: 140 }} value={p.group} onChange={e => upd(p.id, { group: e.target.value })} /></td><td><input className="input" style={{ height: 34 }} value={p.name} onChange={e => upd(p.id, { name: e.target.value })} /></td><td><select className="input" style={{ height: 34 }} value={p.unit} onChange={e => upd(p.id, { unit: e.target.value })}>{['Each', 'Per job', 'Per day', 'Per opening', 'Per pane', 'Per metre'].map(u => <option key={u}>{u}</option>)}</select></td><td><NumberInput value={p.cost} onChange={v => upd(p.id, { cost: v })} prefix="£" width={100} /></td><td><NumberInput value={p.price} onChange={v => upd(p.id, { price: v })} prefix="£" width={100} /></td><td><button className="icon-btn" style={{ color: 'var(--err)' }} onClick={() => setDel(p)}><IconTrash size={15} /></button></td></tr>)}
      </tbody></table>
      {del && <Confirm title="Remove this extra?" danger cta="Remove" body={`“${del.name}” will no longer be in the extras shop.`} onClose={() => setDel(null)} onYes={() => { st.set('settings', x => ({ ...x, parts: x.parts.filter(y => y.id !== del.id) })); toast('Extra removed'); }} />}
    </div>
  );
}
function TermsTab() {
  const st = useStore();
  const toast = useToast();
  const [terms, setTerms] = useState(st.settings.terms), [stages, setStages] = useState(st.settings.stages);
  const [apply, setApply] = useState(false);
  const ok = stages.reduce((a, x) => a + x.pct, 0) === 100;
  return (
    <div className="card" style={{ maxWidth: 760 }}>
      <b style={{ fontSize: 15 }}>Usual payment terms</b>
      <span className="small muted">New customers and quotes start with these. Each customer or quote can be changed.</span>
      <PaymentFields terms={terms} stages={stages} onChange={(a, b) => { setTerms(a); setStages(b); }} />
      <div className="hstack" style={{ gap: 8 }}>
        <button className="btn btn-grey" disabled={!ok} onClick={() => setApply(true)}><IconRefresh size={16} />Use on existing customers and drafts</button>
        <button className="btn btn-primary ml-auto" disabled={!ok} onClick={() => { st.set('settings', x => ({ ...x, terms, stages })); toast('Payment terms saved'); }}>Save</button>
      </div>
      {apply && <Confirm title="Change existing customers and drafts?" body="Every customer, and every quote still being designed, gets these terms. Finished and signed quotes keep theirs." cta="Change them" onClose={() => setApply(false)} onYes={() => { st.set('settings', x => ({ ...x, terms, stages })); st.set('customers', cs => cs.map(c => ({ ...c, terms, stages: stages.map(s => ({ ...s })) }))); st.set('quotes', qs => qs.map(q => (q.status === 'Draft' ? { ...q, terms, stages: stages.map(s => ({ ...s })) } : q))); toast('Terms changed on customers and drafts'); }} />}
    </div>
  );
}
function DocsTab() {
  const st = useStore();
  const toast = useToast();
  const [del, setDel] = useState<string | null>(null);
  return (
    <div className="card flush">
      <div className="toolbar"><b>Document store</b><span className="small muted">PDFs that can go with quotes. Up to 3 per quote.</span><label className="btn btn-primary btn-sm ml-auto" style={{ cursor: 'pointer' }}><IconUpload size={15} />Upload a PDF<input type="file" accept="application/pdf" hidden onChange={e => { const f = e.target.files?.[0]; if (!f) return; st.set('settings', x => ({ ...x, docs: [...x.docs, { id: uid('d'), name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB`, added: '16 Oct', attach: false }] })); toast(`${f.name} added`); }} /></label></div>
      <table className="tbl"><thead><tr><th>Document</th><th>Size</th><th>Added</th><th>Goes with every new quote</th><th></th></tr></thead><tbody>
        {st.settings.docs.map(d => <tr key={d.id}><td><span className="hstack" style={{ gap: 8 }}><IconFileText size={16} /><b>{d.name}</b></span></td><td className="t2">{d.size}</td><td className="t2">{d.added}</td><td><Switch on={d.attach} onChange={v => { if (v && st.settings.docs.filter(x => x.attach).length >= 3) return toast('Up to 3 documents can go with a quote'); st.set('settings', x => ({ ...x, docs: x.docs.map(y => (y.id === d.id ? { ...y, attach: v } : y)) })); }} /></td><td><button className="icon-btn" style={{ color: 'var(--err)' }} onClick={() => setDel(d.id)}><IconTrash size={15} /></button></td></tr>)}
      </tbody></table>
      {del && <Confirm title="Delete this document?" danger cta="Delete" body="It will no longer go with quotes. Quotes already sent are not changed." onClose={() => setDel(null)} onYes={() => { st.set('settings', x => ({ ...x, docs: x.docs.filter(y => y.id !== del) })); st.set('quotes', qs => qs.map(q => ({ ...q, attach: q.attach.filter(a => a !== del) }))); toast('Document deleted'); }} />}
    </div>
  );
}
export { IconUser, IconLock, IconHelpCircle, IconBuilding, IconUsers, IconBox, IconCurrencyPound, IconTool, IconReceipt, IconCheck, Check };

// My profile, Help and guides, and Settings (Admin only).
import React, { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  IconUser, IconLock, IconKey, IconCopy, IconEye, IconEyeOff, IconChevronDown, IconChevronUp, IconHelpCircle, IconBook, IconSend, IconPhone, IconPlus, IconTrash, IconUpload,
  IconBuilding, IconUsers, IconPlayerPlay, IconBox, IconCurrencyPound, IconTool, IconFileText, IconReceipt, IconAlertTriangle, IconCheck, IconRefresh, IconPencil, IconShieldCheck,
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
      <PageHead title="My Profile" />
      <div className="fp-tabs">{[['me', 'My profile'], ['security', 'Security'], ['api', 'AdminBase']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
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
          <b>AdminBase</b>
          <span className="small muted">Used to link the Quote Builder to the Jadeite platform, for example to send signed quotes to the office.</span>
          <Field label="User ID"><div className="hstack" style={{ gap: 8 }}><input className="input" readOnly value={`usr_${me.id}_2026`} /><button className="btn btn-grey" onClick={() => { navigator.clipboard?.writeText(`usr_${me.id}_2026`).catch(() => {}); toast('Copied'); }}><IconCopy size={16} />Copy</button></div></Field>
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

const FAQ: [string, string][] = [
  ['What do I need to use the Quote Builder?', 'A web browser. Google Chrome works best. It runs on a computer or a tablet; no installing.'],
  ['Can I use it offline?', 'Yes, in the showroom and designer. Tap the wifi button in the designer. Your changes are saved when you are back online. Sending quotes needs internet.'],
  ['Does it work on a tablet?', 'Yes, on any tablet 768 pixels wide or more, such as an iPad. Add it to your home screen for one-tap access.'],
  ['What are the user roles?', 'User: designs and sends their own quotes. Manager: also sees everyone’s customers and quotes, and can archive customers. Admin: everything, including Settings.'],
  ['Can salespeople only see their own customers?', 'Yes. An Admin can switch this on in Settings → Team members.'],
  ['Can I use more than one manufacturer in a quote?', 'Yes. When the quote is accepted, Start Order makes one part order for each manufacturer, and you can send them all in one click.'],
  ['Why is my quote locked?', 'A quote is locked (orange padlock) once it has been downloaded, emailed or printed, so the customer always sees what they were sent. Copy the quote to make a new draft version.'],
  ['What do the quote icons mean?', 'Camera: Makeover (visualiser). Eye: preview the quote PDF without locking it. Copy: copy quote. Box: archive quote.'],
  ['How do I see my cost price?', 'In the designer, tap the £ price at the bottom left. On the quote, switch on Pricing to see cost and sell prices.'],
  ['How many PDFs can I attach to a quote?', 'Up to 3, from the Document Store, on the quote’s Documents tab.'],
  ['Are the drawings to scale?', 'Yes. Every drawing is drawn to scale from the sizes you enter.'],
];
const VIDEOS: [string, [string, string[]][]][] = [
  ['Designing', [
    ['Dual colour', ['Open FINISH.', 'Choose Foils.', 'Pick a colour with “& Smooth White” or “& White Grain” for a white inside.', 'Apply to Item.']],
    ['Angled bay & flat coupled', ['Add a Coupled Item from the range.', 'Draw the full width, then draw lines to split each frame.', 'Add a load bearing bay pole from the Parts Shop if needed.']],
    ['Custom item', ['On the quote, press New Custom Item.', 'Enter the name, prices, supplier and image.', 'Press Add to quote.']],
    ['Dummy transom', ['Open GLAZING and choose Astragal.', 'Pick Chamfered dummy transom.', 'Apply.']],
    ['Magic paintbrush', ['In the designer, tap the yellow paintbrush.', 'Choose FINISH or HANDLES.', 'Switch on the items to change, then apply.']],
    ['Cill', ['Open PROFILE, then the CILL tab.', 'Choose the cill depth and apply.']],
    ['Add-ons', ['Open EXTRAS.', 'Switch on what you need, or add a custom extra.', 'Apply.']],
    ['Handles global', ['Set the handle on one item in HARDWARE.', 'Tap the paintbrush, choose HANDLES and apply to the other items.']],
    ['Low threshold', ['On a door, open EXTRAS.', 'Switch on Low Threshold and apply.']],
  ]],
  ['Settings', [
    ['Team member', ['Account → Settings → Team members.', 'Press Add team member, enter their details and role.']],
    ['Payment terms', ['Settings → Payment terms.', 'Change the text and stage payments.', 'Choose whether to reset existing customers.']],
    ['iPad shortcut', ['Open the Quote Builder in Safari.', 'Tap Share → Add to Home Screen.']],
    ['One-off documents', ['On a quote, open DOCUMENTS.', 'Press Add one-off document and choose a PDF.']],
    ['Document store', ['Settings → Document Store.', 'Upload PDFs you send with quotes.']],
    ['Job types', ['Settings → Job types.', 'Add a job type with its pricing for windows and doors.']],
    ['Archive/restore customers', ['My customers → archive button on a customer (Admin and Manager).', 'Switch to Archived to restore one.']],
  ]],
  ['Quotes', [
    ['e-Sign Off', ['On DOCUMENTS, press Send for e-Sign Off.', 'The customer signs online and the quote becomes Accepted.']],
    ['Quote link', ['On DOCUMENTS, press Quote link and copy it.', 'Send it by text or WhatsApp.']],
    ['Copy quote', ['Press the copy icon on the quote.', 'A new draft version is made.']],
    ['Copy item', ['On ITEMS, press the copy icon on the item.']],
    ['Cover page', ['Settings → Company: switch on the cover page.', 'It is added to the front of every quote PDF.']],
    ['Makeover visualiser', ['On VISUALISER, upload a photo of the house.', 'Start makeover, place each item and save.']],
    ['Bring it to life', ['In a makeover, press Bring it to life.', 'The picture is made to look real.']],
    ['Quote preview', ['Press the eye icon. The preview won’t lock or send the quote.']],
  ]],
  ['Pricing', [
    ['Markup on cost', ['Settings → Pricing & markup.', 'Set the markup for each range.']],
    ['Total figure for job', ['On ITEMS, switch on Pricing.', 'Tick Add total figure for job.']],
    ['Itemised pricing', ['On ITEMS, switch on Pricing and untick Add total figure for job.', 'Each item shows its own price on the quote.']],
  ]],
];

export function Help() {
  const { section = 'faq' } = useParams();
  const nav = useNavigate();
  const [open, setOpen] = useState<string | null>(FAQ[0][0]);
  const [video, setVideo] = useState<[string, string[]] | null>(null);
  return (
    <>
      <PageHead title={section === 'videos' ? 'How To Videos' : 'FAQ'} />
      <div className="fp-tabs"><button className={section !== 'videos' ? 'on' : ''} onClick={() => nav('/help/faq')}>FAQ</button><button className={section === 'videos' ? 'on' : ''} onClick={() => nav('/help/videos')}>How To Videos</button></div>
      {section !== 'videos' ? (
        <div className="vstack" style={{ gap: 8, maxWidth: 900 }}>
          {FAQ.map(([q, a]) => <div key={q} className="card" style={{ padding: 0, gap: 0 }}><button className="between" style={{ width: '100%', border: 0, background: 'none', padding: '14px 16px', textAlign: 'left' }} onClick={() => setOpen(open === q ? null : q)}><b>{q}</b>{open === q ? <IconChevronUp size={16} /> : <IconChevronDown size={16} />}</button>{open === q && <div className="t2" style={{ padding: '0 16px 14px', lineHeight: 1.6, fontSize: 13.5 }}>{a}</div>}</div>)}
        </div>
      ) : (
        <div className="vstack" style={{ gap: 22 }}>
          {VIDEOS.map(([g, list]) => (
            <div key={g} className="vstack" style={{ gap: 10 }}>
              <b style={{ fontSize: 13, letterSpacing: '.6px', textTransform: 'uppercase', color: 'var(--muted)' }}>{g}</b>
              <div className="sr-grid">{list.map(v => <button key={v[0]} className="card" style={{ flexDirection: 'row', gap: 12, padding: 14, textAlign: 'left', cursor: 'pointer', alignItems: 'center' }} onClick={() => setVideo(v)}><span className="tile" style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--deep)', color: '#fff', flex: '0 0 44px' }}><IconPlayerPlay size={18} /></span><b className="small">{v[0]}</b></button>)}</div>
            </div>
          ))}
        </div>
      )}
      {video && <Modal title={video[0]} sub="How to video" onClose={() => setVideo(null)} width={640} footer={<button className="btn btn-primary" onClick={() => setVideo(null)}>Close</button>}>
        <div style={{ height: 260, borderRadius: 12, background: 'var(--deep)', display: 'grid', placeItems: 'center', color: '#fff' }}><span className="vstack" style={{ alignItems: 'center', gap: 8 }}><IconPlayerPlay size={42} /><span className="small">Video · {video[0]}</span></span></div>
        {video[1].map((s, i) => <div key={i} className="hstack" style={{ gap: 12, alignItems: 'flex-start' }}><span className="tile" style={{ width: 26, height: 26, borderRadius: 13, background: 'var(--primary)', color: 'var(--deep)', fontWeight: 700, flex: '0 0 26px' }}>{i + 1}</span><span style={{ paddingTop: 3 }}>{s}</span></div>)}
      </Modal>}
    </>
  );
}

/* ---------------- Settings (Admin) ---------------- */
export function Settings() {
  const st = useStore();
  const [tab, setTab] = useState('company');
  if (!st.isAdmin) return <Navigate to="/customers" replace />;
  return (
    <>
      <PageHead title="Settings" />
      <span className="t2" style={{ marginTop: -10 }}>Only admins see this page. Changes apply to everyone straight away.</span>
      <Tabs value={tab} onChange={setTab} items={[{ id: 'company', label: 'Company' }, { id: 'team', label: 'Team members', n: st.users.length }, { id: 'products', label: 'Products & manufacturers' }, { id: 'prices', label: 'Pricing & markup' }, { id: 'jobs', label: 'Job types', n: st.settings.jobTypes.length }, { id: 'extras', label: 'Parts Shop', n: st.settings.parts.length }, { id: 'terms', label: 'Payment terms' }, { id: 'docs', label: 'Document Store', n: st.settings.docs.length }]} />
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
        <div className="toolbar"><b>People who use the Quote Builder</b><button className="btn btn-primary btn-sm ml-auto" onClick={() => setEdit('new')}><IconPlus size={15} />Add team member</button></div>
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
      {RANGES.map(r => (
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
        <div className="grid-2">{RANGES.map(r => <div key={r} className="hstack" style={{ gap: 8 }}><span className="small" style={{ width: 130 }}>{r}</span><input className="input" style={{ width: 100 }} type="number" placeholder={`${s.markup}`} value={s.rangeMarkup[r] ?? ''} onChange={e => set({ rangeMarkup: { ...s.rangeMarkup, [r]: e.target.value === '' ? undefined : +e.target.value } })} /><span className="small muted">%</span></div>)}</div>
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
      <div className="toolbar"><b>Parts Shop</b><span className="small muted">Things that are not a window or door, like scaffolding or waste.</span><button className="btn btn-primary btn-sm ml-auto" onClick={() => st.set('settings', x => ({ ...x, parts: [...x.parts, { id: uid('p'), group: 'Services', name: 'New extra', unit: 'Each', price: 0, cost: 0 }] }))}><IconPlus size={15} />Add an extra</button></div>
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
      <div className="toolbar"><b>Document Store</b><span className="small muted">PDFs that can go with quotes. Up to 3 per quote.</span><label className="btn btn-primary btn-sm ml-auto" style={{ cursor: 'pointer' }}><IconUpload size={15} />Upload a PDF<input type="file" accept="application/pdf" hidden onChange={e => { const f = e.target.files?.[0]; if (!f) return; st.set('settings', x => ({ ...x, docs: [...x.docs, { id: uid('d'), name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB`, added: '16 Oct', attach: false }] })); toast(`${f.name} added`); }} /></label></div>
      <table className="tbl"><thead><tr><th>Document</th><th>Size</th><th>Added</th><th>Goes with every new quote</th><th></th></tr></thead><tbody>
        {st.settings.docs.map(d => <tr key={d.id}><td><span className="hstack" style={{ gap: 8 }}><IconFileText size={16} /><b>{d.name}</b></span></td><td className="t2">{d.size}</td><td className="t2">{d.added}</td><td><Switch on={d.attach} onChange={v => { if (v && st.settings.docs.filter(x => x.attach).length >= 3) return toast('Up to 3 documents can go with a quote'); st.set('settings', x => ({ ...x, docs: x.docs.map(y => (y.id === d.id ? { ...y, attach: v } : y)) })); }} /></td><td><button className="icon-btn" style={{ color: 'var(--err)' }} onClick={() => setDel(d.id)}><IconTrash size={15} /></button></td></tr>)}
      </tbody></table>
      {del && <Confirm title="Delete this document?" danger cta="Delete" body="It will no longer go with quotes. Quotes already sent are not changed." onClose={() => setDel(null)} onYes={() => { st.set('settings', x => ({ ...x, docs: x.docs.filter(y => y.id !== del) })); st.set('quotes', qs => qs.map(q => ({ ...q, attach: q.attach.filter(a => a !== del) }))); toast('Document deleted'); }} />}
    </div>
  );
}
export { IconUser, IconLock, IconHelpCircle, IconBuilding, IconUsers, IconPlayerPlay, IconBox, IconCurrencyPound, IconTool, IconReceipt, IconCheck, Check };

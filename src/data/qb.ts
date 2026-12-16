import { FAMILIES } from './catalog';
// Quote builder: Jadeite's own design-and-price tool (replaces Framepoint).
// The salesperson draws each window or door once, sets every part, and the price updates as they go.

export type Range = 'PVCu' | 'Aluminium' | 'Timber' | 'Bereco' | 'Roseview' | 'Timberlook' | 'Decorio';
export const RANGES: Range[] = ['PVCu', 'Aluminium', 'Timber', 'Bereco', 'Roseview', 'Timberlook', 'Decorio'];
export type Kind = 'window' | 'door' | 'bifold' | 'patio' | 'coupled';
export type Product = { id: string; range: Range; name: string; kind: Kind; photo: 'window' | 'door' | 'bifold' | 'house' | 'orangery' | 'roof'; supplier: string; perM2: number; base: number; blurb: string; img?: string };

// Same ranges and product names as Framepoint, so the team finds everything where they expect it.
const kindOf = (n: string): Kind => (/coupled|bay/i.test(n) ? 'coupled' : /bi-?fold/i.test(n) ? 'bifold' : /patio|sliding door|OS\d/i.test(n) ? 'patio' : /door|screen door/i.test(n) ? 'door' : 'window');
const photoOf = (k: Kind, n: string): Product['photo'] => (k === 'door' ? (/french/i.test(n) ? 'bifold' : 'door') : k === 'bifold' || k === 'patio' ? 'bifold' : /sash/i.test(n) ? 'house' : /internal|screen/i.test(n) ? 'orangery' : 'window');
const P = (id: string, range: Range, name: string, supplier: string, perM2: number, base: number, blurb = ''): Product => { const kind = kindOf(name); return { id, range, name, kind, photo: photoOf(kind, name), supplier, perM2: kind === 'window' || kind === 'coupled' ? perM2 : 0, base, blurb }; };
export const PRODUCTS: Product[] = [
  P('pv-bay', 'PVCu', 'PVC Coupled Item', 'Emplas', 380, 260),
  P('pv-patio', 'PVCu', 'Rehau Agila Patio Door', 'Emplas', 0, 2300),
  P('pv-cas', 'PVCu', 'Rehau Calibre Casement', 'Emplas', 360, 180),
  P('pv-french', 'PVCu', 'Rehau Calibre French Door', 'Emplas', 0, 2150),
  P('pv-door', 'PVCu', 'Rehau Calibre Single Door', 'Emplas', 0, 1450),
  P('pv-tt', 'PVCu', 'Rehau Calibre Tilt Turn', 'Emplas', 430, 240),
  P('pv-ed-fr', 'PVCu', 'Rehau Edge French Door', 'Emplas', 0, 2250),
  P('pv-ed-sd', 'PVCu', 'Rehau Edge Single Door', 'Emplas', 0, 1520),
  P('pv-ed-tt', 'PVCu', 'Rehau Edge Tilt Turn', 'Emplas', 450, 250),
  P('pv-comp', 'PVCu', 'Palladio Composite Door', 'Door-Stop', 0, 1980),
  P('pv-flush', 'PVCu', 'Rehau Rio Flush Casement', 'Emplas', 470, 220),
  P('pv-flush-m', 'PVCu', 'Rehau Rio Flush Casement (Mechanical)', 'Emplas', 500, 240),
  P('pv-rio-sd', 'PVCu', 'Rehau Rio Flush Single Door', 'Emplas', 0, 1620),
  P('pv-rio-sdm', 'PVCu', 'Rehau Rio Flush Single Door (Mechanical)', 'Emplas', 0, 1690),
  P('pv-rio-fr', 'PVCu', 'Rehau Rio French Door', 'Emplas', 0, 2380),
  P('pv-compdoor', 'PVCu', 'Comp Door Composite Door', 'Comp Door', 0, 1890),
  P('pv-r2', 'PVCu', 'Residence R2 Flush Casement', 'Emplas', 520, 250),
  P('pv-r7', 'PVCu', 'Residence R7 Flush Casement', 'Emplas', 560, 260),
  P('he-cas', 'PVCu', 'Residence R9 Flush Casement', 'Emplas', 600, 280),
  P('pv-res-fr', 'PVCu', 'Residence French Door', 'Emplas', 0, 2550),
  P('pv-res-sd', 'PVCu', 'Residence Single Door (Mechanical)', 'Emplas', 0, 1780),
  P('al-bifold', 'Aluminium', 'Aluminium Bifold Door', 'Origin', 0, 1250),
  P('al-cas', 'Aluminium', 'Aluminium Casement', 'Origin', 820, 300),
  P('al-door', 'Aluminium', 'ALUK 58BD Single Door', 'Origin', 0, 2650),
  P('al-smarts-fr', 'Aluminium', 'Smarts Heritage French Door', 'Origin', 0, 3600),
  P('al-patio', 'Aluminium', 'Aluminium Sliding Door', 'Origin', 0, 3100),
  P('al-flush', 'Aluminium', 'Aluminium Flush Casement', 'Origin', 900, 330),
  P('al-coupled', 'Aluminium', 'Aluminium Coupled Item', 'Origin', 840, 320),
  P('al-french', 'Aluminium', 'Aluminium French Door', 'Origin', 0, 3300),
  P('al-heritage', 'Aluminium', 'Aluminium Heritage Window', 'Origin', 980, 360),
  P('al-ob49', 'Aluminium', 'Origin OB49 Bi-fold Door', 'Origin', 0, 1350),
  P('al-ob36', 'Aluminium', 'Origin OB36 Bi-fold Door', 'Origin', 0, 1290),
  P('al-ob72', 'Aluminium', 'Origin OB72 Bi-fold Door', 'Origin', 0, 1480),
  P('al-ob72-fr', 'Aluminium', 'Origin OB72 French Door', 'Origin', 0, 3450),
  P('al-ob72-sd', 'Aluminium', 'Origin OB72 Single Door', 'Origin', 0, 2550),
  P('al-oi30-fr', 'Aluminium', 'Origin OI-30 French Door', 'Origin', 0, 3700),
  P('al-oi30-sd', 'Aluminium', 'Origin OI-30 Single Door', 'Origin', 0, 2750),
  P('al-os20', 'Aluminium', 'Origin OS20 Patio Door', 'Origin', 0, 2950),
  P('al-os29', 'Aluminium', 'Origin OS29+ Patio Door', 'Origin', 0, 3150),
  P('al-os44', 'Aluminium', 'Origin OS44 Patio Door', 'Origin', 0, 3350),
  P('al-os77', 'Aluminium', 'Origin OS77 Patio Door', 'Origin', 0, 3900),
  P('al-ow70', 'Aluminium', 'Origin OW70 Casement', 'Origin', 860, 310),
  P('al-ow80', 'Aluminium', 'Origin OW80 Casement', 'Origin', 940, 340),
  P('al-ow70-pic', 'Aluminium', 'Origin OW70 Picture', 'Origin', 720, 260),
  P('al-ow70-bay', 'Aluminium', 'Origin OW70 Bay', 'Origin', 900, 340),
  P('al-ow70-fr', 'Aluminium', 'Origin OW70 French Window', 'Origin', 900, 330),
  P('al-ow80-pic', 'Aluminium', 'Origin OW80 Picture', 'Origin', 780, 280),
  P('al-ow80-bay', 'Aluminium', 'Origin OW80 Bay', 'Origin', 980, 360),
  P('al-ow80-gable', 'Aluminium', 'Origin OW80 Gable', 'Origin', 1100, 420),
  P('al-ow80-fr', 'Aluminium', 'Origin OW80 French Window', 'Origin', 980, 350),
  P('al-ow80-tt', 'Aluminium', 'Origin OW80 Tilt and Turn', 'Origin', 1020, 360),
  P('al-ob72-win', 'Aluminium', 'Origin OB72 Bi-folding Window', 'Origin', 0, 1150),
  P('al-slide-win', 'Aluminium', 'Origin Sliding Window', 'Origin', 960, 380),
  P('al-res-door', 'Aluminium', 'Origin Residential Door', 'Origin', 0, 2950),
  P('al-res-fr', 'Aluminium', 'Origin Residential French Door', 'Origin', 0, 4300),
  P('ti-sash', 'Timber', 'Timber Sash Window - Cords & Weights', 'George Barnsdale', 1150, 450),
  P('ti-sash-sb', 'Timber', 'Timber Sash Window - Spiral Balance', 'George Barnsdale', 1050, 420),
  P('ti-york', 'Timber', 'Yorkshire Sliding Sash', 'George Barnsdale', 1080, 420),
  P('ti-cas', 'Timber', 'Timber Casement', 'George Barnsdale', 900, 340),
  P('ti-flush', 'Timber', 'Timber Flush Casement', 'George Barnsdale', 960, 360),
  P('ti-storm', 'Timber', 'Stormproof Casement', 'George Barnsdale', 880, 340),
  P('ti-tt', 'Timber', 'Timber Tilt & Turn', 'George Barnsdale', 1100, 400),
  P('ti-pivot', 'Timber', 'Timber Pivot Window', 'George Barnsdale', 1150, 430),
  P('ti-coupled', 'Timber', 'Timber Coupled Item', 'George Barnsdale', 900, 350),
  P('ti-door', 'Timber', 'Bespoke Timber Front Door', 'George Barnsdale', 0, 2900),
  P('ti-single', 'Timber', 'Timber Single Door', 'George Barnsdale', 0, 2300),
  P('ti-stable', 'Timber', 'Timber Stable Door', 'George Barnsdale', 0, 2600),
  P('ti-french', 'Timber', 'Timber French Doors', 'George Barnsdale', 0, 3400),
  P('ti-bifold', 'Timber', 'Timber Bifold Door', 'George Barnsdale', 0, 1600),
  P('ti-sliding', 'Timber', 'Timber Sliding Door', 'George Barnsdale', 0, 4200),
  P('ti-tilt-slide', 'Timber', 'Timber Tilt & Slide Door', 'George Barnsdale', 0, 4600),
  P('be-con-sb', 'Bereco', 'Contemporary Sliding Sash (Spiral Balance)', 'Bereco', 1050, 420),
  P('be-con-cw', 'Bereco', 'Contemporary Sliding Sash (Cords & Weights)', 'Bereco', 1180, 460),
  P('be-tra-sb', 'Bereco', 'Traditional Sliding Sash (Spiral Balance)', 'Bereco', 1090, 430),
  P('be-tra-cw', 'Bereco', 'Traditional Sliding Sash (Cords & Weights)', 'Bereco', 1220, 470),
  P('be-her-sb', 'Bereco', 'Heritage Sliding Sash (Spiral Balance)', 'Bereco', 1140, 440),
  P('be-her-cw', 'Bereco', 'Heritage Sliding Sash (Cords & Weights)', 'Bereco', 1260, 480),
  P('be-flush-door', 'Bereco', 'Flush Entrance Door', 'Bereco', 0, 3100),
  P('be-lip-cas', 'Bereco', 'Lipped Casement', 'Bereco', 880, 340),
  P('be-flush-cas', 'Bereco', 'Flush Casement', 'Bereco', 940, 360),
  P('be-lip-fr', 'Bereco', 'Lipped French Door', 'Bereco', 0, 3300),
  P('be-flush-fr', 'Bereco', 'Flush French Door', 'Bereco', 0, 3450),
  P('be-coupled', 'Bereco', 'Bereco Coupled Item', 'Bereco', 900, 350),
  P('ro-charisma', 'Roseview', 'Charisma Rose', 'Roseview', 820, 380),
  P('ro-heritage', 'Roseview', 'Heritage Rose', 'Roseview', 900, 400),
  P('ro-ultimate', 'Roseview', 'Ultimate Rose', 'Roseview', 980, 420),
  P('he-sash', 'Timberlook', 'Timberlook Flush Sash Window', 'Timberlook', 760, 380),
  P('tl-door', 'Timberlook', 'Timberlook Flush Single Door', 'Timberlook', 0, 2100),
  P('tl-french', 'Timberlook', 'Timberlook Flush French Door', 'Timberlook', 0, 2900),
  P('tl-bay', 'Timberlook', 'Timberlook Bay / Coupled Item', 'Timberlook', 700, 320),
  P('st-win', 'Decorio', 'External Heritage Steel-look Window', 'Decorio', 1250, 420),
  P('st-side', 'Decorio', 'External Heritage Steel-look Side Screen', 'Decorio', 1150, 400),
  P('st-single', 'Decorio', 'External Heritage Steel-look Single Door', 'Decorio', 0, 3600),
  P('st-french', 'Decorio', 'External Heritage Steel-look French Door', 'Decorio', 0, 4200),
  P('st-bifold', 'Decorio', 'External Heritage Steel-look Bi-fold Door', 'Decorio', 0, 1700),
  P('st-coupled', 'Decorio', 'External Heritage Steel-look Coupled Item', 'Decorio', 1200, 410),
  P('st-screen', 'Decorio', 'Internal Steel-look Fixed Screen', 'Decorio', 980, 380),
  P('st-in-single', 'Decorio', 'Internal Steel-look Single Door', 'Decorio', 0, 2400),
  P('st-in-french', 'Decorio', 'Internal Steel-look French Door', 'Decorio', 0, 3100),
  P('st-in-coupled', 'Decorio', 'Internal Steel-look Coupled Item', 'Decorio', 960, 370),
  P('st-in-slide', 'Decorio', 'Internal Steel-look Single Sliding Door', 'Decorio', 0, 2800),
  P('st-in-slide2', 'Decorio', 'Internal Steel-look Double Sliding Door', 'Decorio', 0, 4200),
  P('st-in-hinged2', 'Decorio', 'Internal Steel-look Double Hinged Door', 'Decorio', 0, 3300),
];
const CAT = 'images/cat/';
const PIMG: [RegExp, string][] = [
  [/Ultimate Rose/, 'roseview/ultimate.jpg'], [/Heritage Rose/, 'roseview/heritage.jpg'], [/Charisma Rose/, 'roseview/charisma.jpg'],
  [/Comp Door/, 'compdoor/style-whitmore.jpg'], [/Residential French/, 'origin/residential-side.jpg'], [/Residential Door/, 'origin/residential.jpg'],
  [/OS29/, 'origin/os29.jpg'], [/OS20/, 'origin/os29-black.jpg'], [/OS44/, 'origin/os44.jpg'], [/OS77/, 'origin/os77.jpg'], [/OW70 Casement/, 'origin/ow70-casement.jpg'], [/OW70 Picture/, 'origin/ow70-picture.jpg'], [/OW70 Bay/, 'origin/ow70-bay.jpg'], [/OW70 French/, 'origin/soho.jpg'],
  [/OW80 Casement/, 'origin/ow80-casement.jpg'], [/OW80 Picture/, 'origin/ow80-casement2.jpg'], [/OW80 Bay/, 'origin/ow80-casement-gable.jpg'], [/OW80 Gable/, 'origin/ow80-gable.jpg'], [/OW80 French/, 'origin/georgian.jpg'], [/OW80 Tilt/, 'origin/gallery.jpg'],
  [/OB72 Bi-folding Window/, 'origin/ob72-bifold-window.jpg'], [/Origin Sliding Window/, 'origin/os29.jpg'], [/OB\d+ Bi-fold Door|Aluminium Bifold/, 'origin/ob49-door.jpg'], [/OB72 (French|Single)|OI-30/, 'origin/ob72-door.jpg'],
  [/Timber Sash Window - Cords/, 'barnsdale/sash.jpg'], [/Spiral Balance/, 'barnsdale/sash2.jpg'], [/Yorkshire/, 'barnsdale/yorkshire.jpg'], [/^Timber Casement|Stormproof/, 'barnsdale/casement.jpg'], [/Timber Flush Casement/, 'barnsdale/flush-casement.jpg'],
  [/Timber Tilt & Turn/, 'barnsdale/tilt-turn.jpg'], [/Pivot/, 'barnsdale/pivot.jpg'], [/Timber Coupled/, 'barnsdale/bay.jpg'], [/Bespoke Timber Front Door/, 'barnsdale/entrance.jpg'], [/Timber Single Door|Timber Stable/, 'barnsdale/stable.jpg'],
  [/Timber French/, 'barnsdale/french.jpg'], [/Timber Bifold/, 'barnsdale/bifold.jpg'], [/Timber Sliding|Tilt & Slide/, 'barnsdale/sliding.jpg'],
  [/External.*Door|External.*Screen/, 'decorio/ext-door.jpg'], [/External.*Bi-fold/, 'decorio/bifold.jpg'], [/External.*Window|External.*Coupled/, 'decorio/ext-window.jpg'],
  [/Internal.*Sliding/, 'decorio/int-sliding.jpg'], [/Internal.*(Hinged|Single Door|French)/, 'decorio/int-hinged.jpg'], [/Internal.*(Screen|Coupled)/, 'decorio/int-screen.jpg'],
];
// External bi-fold must win over the external door rule
PIMG.sort((a, b) => (/Bi-fold/.test(String(b[0])) ? 1 : 0) - (/Bi-fold/.test(String(a[0])) ? 1 : 0));
PRODUCTS.forEach(p => { const m = PIMG.find(([r]) => r.test(p.name)); if (m) p.img = CAT + m[1]; });
export const productImg = (p: Product, IMGMAP: Record<string, string>) => p.img || IMGMAP[p.photo];
export const productById = (id: string) => PRODUCTS.find(p => p.id === id) || PRODUCTS[2];
export const SUPPLIERS = ['Emplas', 'Door-Stop', 'Origin', 'George Barnsdale', 'Bereco', 'Roseview', 'Timberlook', 'Decorio', 'Comp Door'];

// Parts Shop: things that are not a window or door (same groups as Framepoint).
export type Part = { id: string; group: string; name: string; unit: string; price: number; cost: number };
export const PART_GROUPS = ['Access equipment', 'Building works', 'Compliance', 'Glass', 'Misc', 'Products', 'Fascias, soffits & guttering', 'Services', 'Trims & window boards', 'Waste disposal'];
export const DEFAULT_PARTS: Part[] = [
  { id: 'scaf-t', group: 'Access equipment', name: 'Scaffold tower', unit: 'Each', price: 120, cost: 75 },
  { id: 'scaf', group: 'Access equipment', name: 'Scaffolding', unit: 'Each', price: 650, cost: 480 },
  { id: 'bw-up', group: 'Building works', name: 'Brickwork build up', unit: 'Each', price: 180, cost: 110 },
  { id: 'bw-cut', group: 'Building works', name: 'Brickwork cut out', unit: 'Each', price: 240, cost: 150 },
  { id: 'lintel', group: 'Building works', name: 'Lintel', unit: 'Each', price: 160, cost: 85 },
  { id: 'fensa', group: 'Compliance', name: 'FENSA registration', unit: 'Each', price: 25, cost: 25 },
  { id: 'kts', group: 'Compliance', name: 'Kent Trading Standards', unit: 'Each', price: 0, cost: 0 },
  { id: 'unit', group: 'Glass', name: 'Replacement sealed unit', unit: 'Each', price: 95, cost: 48 },
  { id: 'notes', group: 'Misc', name: 'Notes', unit: 'Each', price: 0, cost: 0 },
  { id: 'blinds', group: 'Products', name: 'Integral blinds', unit: 'Each', price: 140, cost: 82 },
  { id: 'baypole', group: 'Products', name: 'Load bearing bay pole', unit: 'Each', price: 75, cost: 38 },
  { id: 'rooflight', group: 'Products', name: 'Rooflight', unit: 'Each', price: 980, cost: 640 },
  { id: 'friction', group: 'Products', name: 'Friction hinge', unit: 'Each', price: 35, cost: 14 },
  { id: 'winhandle', group: 'Products', name: 'Window handle', unit: 'Each', price: 22, cost: 8 },
  { id: 'fascia', group: 'Fascias, soffits & guttering', name: 'Fascias, soffits & guttering', unit: 'Per metre', price: 85, cost: 46 },
  { id: 'repair', group: 'Services', name: 'Frame repair', unit: 'Each', price: 90, cost: 40 },
  { id: 'board', group: 'Trims & window boards', name: 'MDF window board white', unit: 'Per metre', price: 28, cost: 12 },
  { id: 'waste', group: 'Waste disposal', name: 'Waste disposal', unit: 'Each', price: 120, cost: 70 },
];

export type JobType = { id: string; name: string; window: number; door: number; note: string };
export const DEFAULT_JOB_TYPES: JobType[] = [
  { id: 'jt1', name: 'Supply & Fit - Remove & replace', window: 140, door: 220, note: 'Old frame removed and taken away' },
  { id: 'jt2', name: 'Supply & Fit - Into prepared opening', window: 90, door: 160, note: 'Opening is ready, nothing to take out' },
  { id: 'jt3', name: 'Supply & Fit - Sash box removal', window: 290, door: 290, note: 'Old timber sash box taken out' },
  { id: 'jt4', name: 'Supply only', window: 0, door: 0, note: 'Delivered, not fitted' },
];
export const JOB_TYPES = DEFAULT_JOB_TYPES.map(j => j.name);

// ---------- options (same names as Framepoint) ----------
export type Opener = 'fixed' | 'left' | 'right' | 'top' | 'dummy' | 'in-left' | 'in-right' | 'out-left' | 'out-right' | 'leaf';
export const WINDOW_OPENERS: { id: Opener; label: string }[] = [{ id: 'left', label: 'Left Hung' }, { id: 'right', label: 'Right Hung' }, { id: 'top', label: 'Top Hung' }, { id: 'dummy', label: 'Dummy' }];
export const DOOR_OPENERS: { id: Opener; label: string }[] = [{ id: 'in-left', label: 'Left hung opens in' }, { id: 'in-right', label: 'Right hung opens in' }, { id: 'out-left', label: 'Left hung opens out' }, { id: 'out-right', label: 'Right hung opens out' }];

export const FRAMES = ['Standard 55mm', 'Large 67mm'];
export const SASHES = ['Standard'];
export const MULLIONS = ['Standard', 'Intermediate', 'Large'];
export const BEADS = ['Ogee'];
export const JOINTS = ['Welded', 'Mechanical'];
export const CILLS = ['None', '85mm', '150mm', '180mm'];

export type Colour = { name: string; hex: string; kind: 'White' | 'Foil' | 'Paint'; grain?: boolean };
const FOILS: [string, string][] = [
  ['Agate Grey Grain', '#b5b8b1'], ['Amaranth Oak', '#6e3b2a'], ['Anteak', '#7a4a2a'], ['Anthracite Grey Grained', '#383e42'], ['Anthracite Grey Smooth', '#3b4044'],
  ['Balmoral Grain', '#d8d0bc'], ['Basalt Grey', '#575d5e'], ['Black Brown', '#2e2522'], ['Black Cherry', '#3d1f1c'], ['Black Grain', '#1b1c1e'], ['Black Ulti-Matt', '#202122'],
  ['Blue Grain', '#22385c'], ['Chartwell Green', '#a4b8a2'], ['Cream Grain', '#efe6cc'], ['Dark Green', '#24412f'], ['Golden Oak', '#a9692f'], ['Irish Oak', '#8b5a34'],
  ['Mahogany', '#5c2a1d'], ['Rosewood', '#5a2a22'], ['Slate Grey', '#5e6466'], ['Quartz Grey', '#6c6e6b'], ['Siena Rosso', '#7a2e27'], ['White Grain', '#f1f1ec'],
];
const PAINTS: [string, string][] = [
  ['Anthracite Grey', '#383e42'], ['Blue Grey', '#5d6970'], ['Clay Brown', '#7b5b45'], ['Cream Grain', '#efe6cc'], ['Light Grey', '#d3d5d1'], ['Ochre Brown', '#955f20'], ['Olive Grey', '#6d6b55'],
  ['Pebble Grey', '#b6b3a8'], ['Print Room Yellow', '#e0c27a'], ['Pure White', '#f4f4ef'], ['Silver Grey', '#8f9695'], ['Traffic Black', '#1e1e1e'], ['Traffic White', '#f6f6f2'],
];
export const COLOURS: Colour[] = [
  { name: 'Smooth White', hex: '#f7f8f8', kind: 'White' },
  ...FOILS.map(([name, hex]) => ({ name, hex, kind: 'Foil' as const, grain: !/smooth|matt/i.test(name) })),
  ...PAINTS.map(([name, hex]) => ({ name, hex, kind: 'Paint' as const })),
];
export const FOIL_NAMES = FOILS.map(f => f[0]);
export const PAINT_NAMES = PAINTS.map(f => f[0]);
export const PAINT_BASES = ['Smooth White - Smooth White', 'Woodgrain - Smooth White', 'Woodgrain - Woodgrain'];
const SUP_COLOURS: Colour[] = [];
Object.values(FAMILIES).forEach(f => [...(f.colours || []), ...(f.frameColours || [])].forEach(o => { if (o.hex && !SUP_COLOURS.some(c => c.name === o.name)) SUP_COLOURS.push({ name: o.name, hex: o.hex, kind: 'Paint', grain: /woodgrain|oak|rosewood|stain|walnut|teak|mahogany|ebony/i.test(o.name) }); }));
export const colourByName = (n: string) => COLOURS.find(c => c.name === n) || SUP_COLOURS.find(c => c.name === n) || COLOURS[0];

export const UNITS = ['DG Annealed', 'DG Laminated', 'DG Toughened', '4-20-4 Annealed', '4-20-4 Toughened', '6.4-16-6.4 Laminated'];
export const MORE_UNITS = ['TG Annealed', 'TG Toughened', 'TG Laminated', '4-16-4 Annealed', '4-16-4 Toughened', '6-16-6 Toughened', '6.8-16-4 Acoustic Laminated'];
export const PANEL = 'Panel';
export const TEXTURES = ['Clear', 'Arctic', 'Autumn', 'Cassini', 'Chantilly', 'Charcoal Sticks', 'Contora', 'Cotswold', 'Digital', 'Everglade', 'Flemish', 'Florielle', 'Mayflower', 'Minster', 'Oak', 'Pelerine', 'Reeded', 'Stippolyte', 'Sycamore', 'Taffeta', 'Tribal', 'Warwick', 'Satin', 'Opal acid etched', 'Canterbury'];
export const SPACERS = ['20mm Swiss Spacer Black', '20mm Swiss Spacer White', '20mm Swiss Spacer Grey', 'Warm Edge Black', 'Warm Edge White', 'Warm Edge Grey'];
export const SOLAR = ['None', 'Solar Control Neutral', 'Solar Control Blue', 'Solar Control Grey'];
export const SELF_CLEAN = ['None', 'Self Clean (outside pane)'];
export type BarType = 'none' | 'astragal' | 'georgian' | 'leaded' | 'diamonds';
export const BAR_TYPES: { id: BarType; label: string }[] = [{ id: 'astragal', label: 'Astragal' }, { id: 'georgian', label: 'Georgian' }, { id: 'leaded', label: 'Leaded' }, { id: 'diamonds', label: 'Diamonds' }];
const GEO_COLS = ['White', 'White Grain', 'Black/White', 'Cream/White', 'Cherrywood', 'Irish Oak', 'Mahogany', 'Rosewood', 'Rosewood/White'];
export const BAR_STYLES: Record<BarType, string[]> = {
  none: [],
  astragal: ['Standard chamfered', 'Chamfered dummy transom'],
  georgian: [...GEO_COLS.map(c => `Slim ${c}`), ...GEO_COLS.map(c => `Wide ${c}`)],
  leaded: ['Slim Antique soldered lead', 'Standard Antique soldered lead', 'Wide Antique soldered lead', 'Slim Silver soldered lead', 'Standard Silver soldered lead', 'Wide Silver soldered lead'],
  diamonds: ['Slim Antique lead diamonds', 'Standard Antique lead diamonds', 'Slim Silver lead diamonds', 'Standard Silver lead diamonds'],
};

const FIN = ['Antique Black', 'Black Grain', 'Bronze', 'Chrome', 'Gold', 'Graphite', 'Satin', 'White'];
export const WIN_HANDLES = [...FIN.map(f => `Connoisseur ${f}`), ...FIN.map(f => `Inline Connoisseur ${f}`)];
export const DOOR_HANDLE_TYPES = ['Lever-Lever', 'Lever-Pad'];
export const DOOR_HANDLES = ['Balmoral inline L/L Gold', 'Balmoral inline L/L White', 'Balmoral inline L/L Black', 'Balmoral inline L/L Graphite', 'Balmoral inline L/L Hardex Bronze', 'Balmoral inline L/L Antique Black', 'Balmoral inline L/L Chrome', 'Balmoral inline L/L Satin', 'No handle'];
export const HINGES = ['Flag hinge Black', 'Flag hinge Brown', 'Flag hinge Chrome', 'Flag hinge Gold', 'Flag hinge Smokey chrome', 'Flag hinge White', 'Pro Secure Satin Chrome'];
export const LETTERBOXES = ['None', 'Letter box Chrome', 'Letter box Black', 'Letter box Gold', 'Letter box Satin'];
export const KNOCKERS = ['None', 'Knocker Chrome', 'Knocker Black', 'Knocker Gold', 'Knocker Satin'];
export const VENTS = ['None', 'Trickle vent 2500mm² White', 'Trickle vent 4000mm² White', 'Trickle vent 4000mm² Black', 'Glazed-in vent'];
export const STAYS = ['None', 'Peg stay White', 'Peg stay Chrome', 'Peg stay Gold', 'Peg stay Black'];
export type Extra = { id: string; name: string; price: number; door?: boolean; window?: boolean };
export const EXTRAS: Extra[] = [
  { id: 'energy', name: 'Energy Rating', price: 35, window: true, door: true },
  { id: 'ramp', name: 'Threshold Ramp', price: 65, door: true },
  { id: 'lowthr', name: 'Low Threshold', price: 95, door: true },
  { id: 'cyl3', name: 'Cylinder 3 Star', price: 45, door: true },
  { id: 'cylka', name: 'Cylinder Keyed Alike', price: 15, door: true },
  { id: 'thumb', name: 'Cylinder Thumb Turn', price: 25, door: true },
  { id: 'knob', name: 'Door Knob', price: 40, door: true },
  { id: 'curved', name: 'Curved Plates', price: 25, window: true },
  { id: 'butt', name: 'Dummy Butt Hinge', price: 18, window: true, door: true },
  { id: 'hingesec', name: 'Hinge Security', price: 12, window: true, door: true },
  { id: 'locksec', name: 'Lock Security', price: 22, window: true },
  { id: 'peg', name: 'Locking Peg', price: 9, window: true },
  { id: 'qlon', name: 'Q-Lon Seal', price: 16, window: true, door: true },
  { id: 'restrictor', name: 'Restrictor', price: 14, window: true, door: true },
  { id: 'shaped', name: 'Shaped Item', price: 180, window: true, door: true },
  { id: 'floatmull', name: 'Window Floating Mullion', price: 30, window: true },
  { id: 'drain', name: 'Alternative Drainage', price: 15, window: true, door: true },
];

// ---------- item ----------
export type Pane = { h: number; opener: Opener; unit: string; texture: string; bars: BarType; barStyle: string; barGrid: [number, number] };
export type Col = { w: number; panes: Pane[] };
export type Finish = { out: string; in: string };
export type CustomExtra = { id: string; name: string; qty: number; price: number; supplier: string; ref: string; note: string; onDocs: boolean; onDrawing: boolean };
export type Item = {
  id: string; type: 'design'; productId: string; location: string; jobType: string; qty: number; drawn: boolean; edited: string;
  w: number; h: number; cols: Col[];
  frame: string; sash: string; mullion: string; bead: string; joint: string; cill: string; sameAllSides: boolean;
  finish: { frame: Finish; sash: Finish; cill: string };
  spacer: string; solar: string; selfClean: string;
  handle: string; stay: string; vent: string; hinge: string; letterbox: string; knocker: string; number: string;
  extras: string[]; custom: CustomExtra[];
  coupled?: { type: string; facets: number };
  sup?: Record<string, string | string[]>; doorStyle?: string; doorGlass?: string; backing?: string;
};
export type PartLine = { id: string; type: 'part'; partId: string; location: string; jobType: string; qty: number; price: number; note: string; pages: { quote: boolean; survey: boolean; contract: boolean } };
export type CustomLine = { id: string; type: 'custom'; name: string; location: string; jobType: string; unit: string; qty: number; cost: number; price: number; discountable: boolean; supplier: string; supplierRef: string; note: string; image?: string; pages: { quote: boolean; survey: boolean; contract: boolean } };
export type Line = Item | PartLine | CustomLine;

export const pane = (h: number, opener: Opener = 'fixed', unit = UNITS[0]): Pane => ({ h, opener, unit, texture: 'Clear', bars: 'none', barStyle: '', barGrid: [2, 2] });
let seq = 100;
export const uid = (p = 'i') => `${p}${Date.now().toString(36)}${(seq++).toString(36)}`;

export const isDoorKind = (k: Kind) => k === 'door' || k === 'bifold' || k === 'patio';
export const isSash = (p: Product) => p.kind === 'window' && /sash|rose/i.test(p.name);
export const COUPLED_TYPES = ['Flat coupled', 'Angled bay (135°)', 'Square bay (90°)', 'Bow window', 'Corner coupled (90°)'];
export function newItem(productId: string, location: string, jobType: string): Item {
  const p = productById(productId);
  const door = isDoorKind(p.kind);
  return {
    id: uid('it'), type: 'design', productId, location, jobType, qty: 1, drawn: false, edited: 'Just now',
    w: 0, h: 0, cols: [],
    frame: FRAMES[0], sash: SASHES[0], mullion: MULLIONS[0], bead: BEADS[0], joint: JOINTS[0], cill: door ? 'None' : '150mm', sameAllSides: true,
    finish: { frame: { out: 'Smooth White', in: 'Smooth White' }, sash: { out: 'Smooth White', in: 'Smooth White' }, cill: 'Smooth White' },
    spacer: SPACERS[0], solar: 'None', selfClean: 'None',
    handle: door ? DOOR_HANDLES[0] : WIN_HANDLES[0], stay: 'None', vent: 'None', hinge: HINGES[0], letterbox: 'None', knocker: 'None', number: '',
    extras: [], custom: [],
  };
}

// Door and sliding layouts are picked from a list, then drawn on.
export type DoorStyle = { id: string; label: string; make: (p: Product) => { w: number; h: number; cols: Col[] } };
const DG_T = 'DG Toughened';
export const DOOR_STYLES: DoorStyle[] = [
  { id: 'single', label: 'Single door', make: () => ({ w: 920, h: 2100, cols: [{ w: 920, panes: [pane(2100, 'in-left', DG_T)] }] }) },
  { id: 'side-l', label: 'Door with side light on the left', make: () => ({ w: 1320, h: 2100, cols: [{ w: 400, panes: [pane(2100, 'fixed', DG_T)] }, { w: 920, panes: [pane(2100, 'in-left', DG_T)] }] }) },
  { id: 'side-r', label: 'Door with side light on the right', make: () => ({ w: 1320, h: 2100, cols: [{ w: 920, panes: [pane(2100, 'in-right', DG_T)] }, { w: 400, panes: [pane(2100, 'fixed', DG_T)] }] }) },
  { id: 'side-2', label: 'Door with two side lights', make: () => ({ w: 1720, h: 2100, cols: [{ w: 400, panes: [pane(2100, 'fixed', DG_T)] }, { w: 920, panes: [pane(2100, 'in-left', DG_T)] }, { w: 400, panes: [pane(2100, 'fixed', DG_T)] }] }) },
  { id: 'top', label: 'Door with top light', make: () => ({ w: 920, h: 2500, cols: [{ w: 920, panes: [pane(400, 'fixed', DG_T), pane(2100, 'in-left', DG_T)] }] }) },
  { id: 'french', label: 'French doors (pair)', make: () => ({ w: 1500, h: 2100, cols: [{ w: 750, panes: [pane(2100, 'out-left', DG_T)] }, { w: 750, panes: [pane(2100, 'out-right', DG_T)] }] }) },
  { id: 'bi3', label: 'Bi-fold, 3 leaves', make: () => ({ w: 2400, h: 2100, cols: [0, 1, 2].map(i => ({ w: 800, panes: [pane(2100, i === 0 ? 'out-left' : 'leaf', DG_T)] })) }) },
  { id: 'bi4', label: 'Bi-fold, 4 leaves', make: () => ({ w: 3200, h: 2100, cols: [0, 1, 2, 3].map(i => ({ w: 800, panes: [pane(2100, i === 0 ? 'out-left' : 'leaf', DG_T)] })) }) },
  { id: 'slide2', label: 'Sliding, 2 panels', make: () => ({ w: 1800, h: 2100, cols: [{ w: 900, panes: [pane(2100, 'fixed', DG_T)] }, { w: 900, panes: [pane(2100, 'leaf', DG_T)] }] }) },
];
export const stylesFor = (p: Product) => (p.kind === 'bifold' ? DOOR_STYLES.filter(s => s.id.startsWith('bi')) : p.kind === 'patio' ? DOOR_STYLES.filter(s => s.id.startsWith('slide')) : p.name.toLowerCase().includes('french') ? DOOR_STYLES.filter(s => s.id === 'french') : DOOR_STYLES.filter(s => ['single', 'side-l', 'side-r', 'side-2', 'top'].includes(s.id)));

// Quick start shapes for windows (the same as drawing them).
export const WINDOW_SHAPES: { id: string; label: string; make: () => { w: number; h: number; cols: Col[] } }[] = [
  { id: 'one', label: '1 pane', make: () => ({ w: 600, h: 1000, cols: [{ w: 600, panes: [pane(1000, 'left')] }] }) },
  { id: 'two', label: '2 panes', make: () => ({ w: 1200, h: 1200, cols: [{ w: 600, panes: [pane(1200, 'left')] }, { w: 600, panes: [pane(1200)] }] }) },
  { id: 'three', label: '3 panes', make: () => ({ w: 1800, h: 1200, cols: [{ w: 600, panes: [pane(1200, 'left')] }, { w: 600, panes: [pane(1200)] }, { w: 600, panes: [pane(1200, 'right')] }] }) },
  { id: 'twotop', label: '2 panes + top lights', make: () => ({ w: 1200, h: 1200, cols: [{ w: 600, panes: [pane(400, 'top'), pane(800)] }, { w: 600, panes: [pane(400, 'top'), pane(800)] }] }) },
  { id: 'sash', label: 'Sash window', make: () => ({ w: 900, h: 1250, cols: [{ w: 900, panes: [{ ...pane(625), bars: 'georgian' as BarType, barStyle: 'Slim White', barGrid: [3, 2] as [number, number] }, pane(625)] }] }) },
  { id: 'threetop', label: '3 panes + top lights', make: () => ({ w: 1800, h: 1200, cols: [0, 1, 2].map(i => ({ w: 600, panes: [pane(400, i === 1 ? 'fixed' : 'top'), pane(800)] })) }) },
];

// ---------- people ----------
export type Role = 'Admin' | 'Manager' | 'User';
export type User = { id: string; name: string; initials: string; title: string; email: string; phone: string; role: Role; maxDiscount: number; active: boolean };
export const DEFAULT_USERS: User[] = [
  { id: 'tf', name: 'Tom Fletcher', initials: 'TF', title: 'System Admin', email: 'tom.fletcher@jadeiteglazing.co.uk', phone: '07700 900 120', role: 'Admin', maxDiscount: 25, active: true },
  { id: 'jw', name: 'James Whitfield', initials: 'JW', title: 'Director', email: 'james.whitfield@jadeiteglazing.co.uk', phone: '07700 900 100', role: 'Manager', maxDiscount: 20, active: true },
  { id: 'mh', name: 'Mike Harris', initials: 'MH', title: 'Salesperson', email: 'mike.harris@jadeiteglazing.co.uk', phone: '07700 900 101', role: 'User', maxDiscount: 10, active: true },
  { id: 'jb', name: 'James Brook', initials: 'JB', title: 'Salesperson', email: 'james.brook@jadeiteglazing.co.uk', phone: '07700 900 102', role: 'User', maxDiscount: 10, active: true },
  { id: 'ec', name: 'Emma Clarke', initials: 'EC', title: 'Salesperson', email: 'emma.clarke@jadeiteglazing.co.uk', phone: '07700 900 103', role: 'User', maxDiscount: 8, active: true },
];

// ---------- settings (Admin only) ----------
export type Supplier = { name: string; code: string; email: string; connected: boolean; leadWeeks: number };
export type StoreDoc = { id: string; name: string; size: string; added: string; attach: boolean };
export type Stage = { label: string; pct: number };
export const DEFAULT_TERMS = '50% deposit, 40% staged payment, 10% on completion';
export const DEFAULT_STAGES: Stage[] = [{ label: 'Deposit', pct: 50 }, { label: '7 days before installation', pct: 40 }, { label: 'Balance on completion', pct: 10 }];
export type Settings = {
  company: { name: string; address: string; phone: string; email: string; vatNo: string; leadTime: string; guarantee: string; footer: string; coverPage: boolean };
  markup: number; rangeMarkup: Partial<Record<Range, number>>; vatPct: number; itemised: boolean; segmentation: boolean; roundTo: number;
  rangeOn: Record<Range, boolean>; productOn: Record<string, boolean>; productName: Record<string, string>;
  suppliers: Supplier[]; jobTypes: JobType[]; parts: Part[]; terms: string; stages: Stage[]; docs: StoreDoc[]; validDays: number;
  website: { on: boolean; colour: string; greeting: string; ranges: Range[]; notify: string };
};
export const DEFAULT_SETTINGS = (): Settings => ({
  company: { name: 'Jadeite Glazing Ltd', address: 'Unit 5, The Granary, Goblands Farm, Hadlow, Kent TN11 0DP', phone: '01732 793 792', email: 'sales@jadeiteglazing.co.uk', vatNo: 'GB 318 4471 26', leadTime: '6 to 8 weeks after the final survey', guarantee: '10 years', footer: 'Pictures are for guidance. Screens and printers cannot show colours exactly. Sizes are checked at the final survey.', coverPage: true },
  markup: 45, rangeMarkup: { Aluminium: 40, Decorio: 50 }, vatPct: 20, itemised: true, segmentation: true, roundTo: 5,
  rangeOn: { PVCu: true, Aluminium: true, Timber: true, Bereco: true, Roseview: true, Timberlook: true, Decorio: true },
  productOn: {}, productName: {},
  suppliers: [
    { name: 'Emplas', code: 'EMP', email: 'orders@emplas.co.uk', connected: true, leadWeeks: 4 },
    { name: 'Door-Stop', code: 'DST', email: 'orders@door-stop.co.uk', connected: true, leadWeeks: 3 },
    { name: 'Origin', code: 'ORG', email: 'trade@origin-global.com', connected: true, leadWeeks: 5 },
    { name: 'George Barnsdale', code: 'GBA', email: 'enquiries@georgebarnsdale.co.uk', connected: true, leadWeeks: 10 },
    { name: 'Comp Door', code: 'CMP', email: 'orders@compdoor.co.uk', connected: true, leadWeeks: 3 },
    { name: 'Bereco', code: 'BER', email: 'sales@bereco.co.uk', connected: true, leadWeeks: 8 },
    { name: 'Roseview', code: 'RSV', email: 'orders@roseview.co.uk', connected: true, leadWeeks: 6 },
    { name: 'Timberlook', code: 'TLK', email: 'sales@timberlook.com', connected: true, leadWeeks: 6 },
    { name: 'Decorio', code: 'DEC', email: 'orders@decorio.co.uk', connected: false, leadWeeks: 8 },
  ],
  jobTypes: DEFAULT_JOB_TYPES.map(j => ({ ...j })), parts: DEFAULT_PARTS.map(p => ({ ...p })), terms: DEFAULT_TERMS, stages: DEFAULT_STAGES.map(s => ({ ...s })), validDays: 30,
  docs: [
    { id: 'd1', name: 'Terms and conditions.pdf', size: '214 KB', added: '02 Sep', attach: true },
    { id: 'd2', name: 'Our 10-year guarantee.pdf', size: '168 KB', added: '02 Sep', attach: true },
    { id: 'd3', name: 'Getting ready for fitting day.pdf', size: '96 KB', added: '14 Sep', attach: false },
    { id: 'd4', name: 'Product brochure 2026.pdf', size: '3.2 MB', added: '01 Oct', attach: false },
  ],
  website: { on: true, colour: '#00c7a1', greeting: 'Design your new windows and doors in a few minutes. We will send you a price.', ranges: ['PVCu', 'Aluminium', 'Timberlook'], notify: 'sales@jadeiteglazing.co.uk' },
});
export const nameOf = (st: Settings, p: Product) => st.productName[p.id] || p.name;

// ---------- pricing ----------
const openerCount = (it: Item) => it.cols.reduce((a, c) => a + c.panes.filter(p => p.opener !== 'fixed').length, 0);
const panesOf = (it: Item) => it.cols.flatMap(c => c.panes);
export const roundUp = (v: number, to: number) => (to > 1 ? Math.ceil(v / to) * to : Math.round(v));
// Cost price of one designed item (what the supplier charges + fitting), before the markup.
export function itemCost(it: Item, st: Settings) {
  if (!it.drawn) return 0;
  const p = productById(it.productId);
  const m2 = (it.w * it.h) / 1e6;
  let s = p.kind === 'bifold' ? p.base * it.cols.length : p.base + p.perM2 * m2;
  if (!isDoorKind(p.kind)) s += openerCount(it) * 45;
  const fin = [it.finish.frame, it.finish.sash];
  const k = (n: string) => colourByName(n).kind;
  if (fin.some(f => k(f.out) !== 'White' || k(f.in) !== 'White')) s *= fin.some(f => f.out !== f.in) ? 1.18 : 1.14;
  if (fin.some(f => k(f.out) === 'Paint')) s *= 1.06;
  for (const pn of panesOf(it)) {
    if (pn.unit.startsWith('TG')) s += 60 * m2 + 25;
    if (/laminated/i.test(pn.unit)) s += 35;
    if (pn.texture !== 'Clear') s += 22;
    if (pn.bars === 'georgian') s += 28; if (pn.bars === 'astragal') s += 46; if (pn.bars === 'leaded' || pn.bars === 'diamonds') s += 58;
  }
  if (it.solar !== 'None') s += 40 * m2; if (it.selfClean !== 'None') s += 30 * m2;
  if (it.frame.startsWith('Large')) s *= 1.05;
  if (it.cill !== 'None') s += (it.w / 1000) * 18;
  if (it.letterbox !== 'None') s += 45; if (it.knocker !== 'None') s += 35; if (it.number) s += 20;
  if (/gold|black|graphite|satin/i.test(it.handle)) s += 12 * Math.max(1, openerCount(it));
  if (it.stay !== 'None') s += 8 * openerCount(it); if (it.vent !== 'None') s += 14 * Math.max(1, openerCount(it));
  s += it.extras.reduce((a, id) => a + (EXTRAS.find(e => e.id === id)?.price || 0), 0);
  const jt = st.jobTypes.find(j => j.name === it.jobType);
  s += jt ? (isDoorKind(p.kind) ? jt.door : jt.window) : 0;
  return Math.round(s);
}
export const markupFor = (st: Settings, it: Item) => st.rangeMarkup[productById(it.productId).range] ?? st.markup;
export function linePrice(l: Line, st: Settings): { sell: number; cost: number } {
  if (l.type === 'part') { const p = st.parts.find(x => x.id === l.partId); return { sell: l.price * l.qty, cost: (p?.cost || 0) * l.qty }; }
  if (l.type === 'custom') return { sell: l.price * l.qty, cost: l.cost * l.qty };
  const cost = itemCost(l, st);
  const custom = l.custom.reduce((a, x) => a + x.price * x.qty, 0);
  const each = roundUp(cost * (1 + markupFor(st, l) / 100), st.roundTo) + custom;
  return { sell: each * l.qty, cost: (cost + Math.round(custom * 0.7)) * l.qty };
}

// ---------- customers, quotes, leads, orders ----------
export type Customer = { id: string; title: string; first: string; last: string; address: string; postcode: string; phone: string; phone2: string; email: string; ref: string; terms: string; stages: Stage[]; owner: string; archived: boolean; created: string };
export const custName = (c?: Customer) => (c ? [c.title, c.first, c.last].filter(Boolean).join(' ') : 'Unknown customer');
export const custInitials = (c?: Customer) => (c ? ((c.first[0] || '') + (c.last[0] || c.first[1] || '')).toUpperCase() : '?');

export type QStatus = 'Draft' | 'Locked' | 'Sent' | 'Signed' | 'Ordered';
export const STATUS_TONE: Record<QStatus, string> = { Draft: 'grey', Locked: 'warn', Sent: 'info', Signed: 'ok', Ordered: 'jade' };
export const STATUS_WORDS: Record<QStatus, string> = { Draft: 'Draft', Locked: 'Locked', Sent: 'Sent', Signed: 'Accepted', Ordered: 'Ordered' };
export type Makeover = { id: string; photo: string; name: string; placed: { id: string; itemId: string; x: number; y: number; w: number }[]; real: boolean; onQuote: boolean; saved: string };
export type PricingRequest = { id: string; to: string; note: string; items: string[]; on: string; reply?: number };
export type Signing = { sentTo: string; sentOn: string; opened?: string; signedBy?: string; signedOn?: string; paper?: boolean; cancelled?: boolean };
export type QB = {
  id: string; ref: string; version: number; name: string; customer: string; owner: string; status: QStatus; archived: boolean; created: string; edited: string;
  lines: Line[]; notes: string; privateNotes: string; terms: string; stages: Stage[]; site: { address: string; postcode: string };
  vatPct: number; adjust: number; adjustShow: boolean; discount: number; discountShow: boolean; totalOnly: boolean; attach: string[];
  photos: string[]; makeovers: Makeover[]; requests: PricingRequest[]; signing?: Signing; order?: string; validUntil?: string;
  history: { when: string; who: string; what: string }[];
};
export const qRef = (q: QB) => `${q.ref}-v${q.version}`;
export const editable = (q: QB) => q.status === 'Draft' && !q.archived;

export function totals(q: QB, st: Settings) {
  const rows = q.lines.map(l => ({ l, ...linePrice(l, st) }));
  const nett = rows.reduce((a, r) => a + r.sell, 0);
  const cost = rows.reduce((a, r) => a + r.cost, 0);
  const vat = Math.round((nett * q.vatPct) / 100);
  const gross = nett + vat + (q.adjust || 0);
  const discountable = rows.filter(r => r.l.type !== 'custom' || r.l.discountable).reduce((a, r) => a + r.sell, 0);
  const disc = Math.round((discountable * (1 + q.vatPct / 100) * (q.discount || 0)) / 100);
  const final = gross - disc;
  const stages = q.stages.map(s => ({ ...s, amount: Math.round((final * s.pct) / 100) }));
  const profit = nett - cost + (q.adjust || 0) / (1 + q.vatPct / 100) - disc / (1 + q.vatPct / 100);
  return { rows, nett, cost, vat, gross, disc, final, stages, margin: nett ? Math.round((profit / Math.max(1, nett + (q.adjust || 0) / 1.2 - disc / 1.2)) * 100) : 0 };
}
export const lineName = (l: Line, st?: Settings) => (l.type === 'design' ? (st ? nameOf(st, productById(l.productId)) : productById(l.productId).name) : l.type === 'part' ? (st?.parts || DEFAULT_PARTS).find(p => p.id === l.partId)?.name || 'Extra' : l.name);
export const lineSize = (l: Line) => (l.type === 'design' && l.drawn ? `${l.w} × ${l.h}mm` : '');

export type LeadItem = { productId: string; w: number; h: number; colour: string; panes: number; note: string };
export type Lead = { id: string; name: string; town: string; postcode: string; email: string; phone: string; created: string; last: string; source: string; items: LeadItem[]; message: string; archived: boolean; customer?: string };

export type PartStatus = 'New' | 'Ready to send' | 'Sent' | 'Accepted';
export type PartOrder = { id: string; supplier: string; ref: string; lines: string[]; status: PartStatus; notes: string; delivery: string; instructions: string; requiredBy: string; supplierRef: string; sentOn?: string; acceptedOn?: string };
export type Order = { id: string; ref: string; quote: string; customer: string; created: string; parts: PartOrder[] };

// ---------- helpers to build demo items ----------
export function makeWindow(loc: string, shape: string, pid: string, opts: { colour?: string; inside?: string; bars?: BarType; texture?: string; jt?: string } = {}): Item {
  const it = newItem(pid, loc, opts.jt || JOB_TYPES[0]);
  Object.assign(it, WINDOW_SHAPES.find(x => x.id === shape)!.make(), { drawn: true, edited: '14 Oct' });
  if (opts.colour) it.finish = { frame: { out: opts.colour, in: opts.inside || 'Smooth White' }, sash: { out: opts.colour, in: opts.inside || 'Smooth White' }, cill: opts.colour };
  if (opts.bars) it.cols.forEach(c => c.panes.forEach(p => { p.bars = opts.bars!; p.barStyle = BAR_STYLES[opts.bars!][0]; }));
  if (opts.texture) it.cols.forEach(c => c.panes.forEach(p => { p.texture = opts.texture!; }));
  return it;
}
export function makeDoor(loc: string, style: string, pid: string, colour = 'Anthracite Grey Grained'): Item {
  const p = productById(pid);
  const it = newItem(pid, loc, JOB_TYPES[0]);
  Object.assign(it, DOOR_STYLES.find(s => s.id === style)!.make(p), { drawn: true, edited: '12 Oct' });
  it.finish = { frame: { out: colour, in: 'Smooth White' }, sash: { out: colour, in: 'Smooth White' }, cill: colour };
  if (p.kind === 'door') { it.letterbox = 'Letter box Chrome'; it.extras = ['lowthr', 'cyl3']; }
  return it;
}
const part = (id: string, partId: string, loc: string, qty: number, price: number): PartLine => ({ id, type: 'part', partId, location: loc, jobType: JOB_TYPES[0], qty, price, note: '', pages: { quote: true, survey: true, contract: true } });

export const SEED_CUSTOMERS: Customer[] = [
  ['c-price', 'Mr', 'David', 'Price', '22 Grove Road, Ilkley', 'LS29 9PH', '07700 900 734', 'd.price@email.co.uk', 'mh', '06 Oct'],
  ['c-lees', '', 'Tom and Ann', 'Lee', '27 Park View, Otley', 'LS21 3AB', '07700 900 520', 'the.lees@email.co.uk', 'mh', '01 Oct'],
  ['c-noble', 'Mrs', 'Elaine', 'Noble', '31 Kent Road, Harrogate', 'HG1 2LE', '07700 900 655', 'e.noble@email.co.uk', 'mh', '24 Sep'],
  ['c-ashby', '', 'Ashby', 'Farm', 'Ashby Farm, Moor Lane, Ripley', 'HG3 3AY', '07700 900 811', 'office@ashbyfarm.co.uk', 'mh', '19 Sep'],
  ['c-whit', 'Dr', 'Alan', 'Whitfield', '4 Church Lane, Knaresborough', 'HG5 9AR', '07700 900 902', 'a.whitfield@email.co.uk', 'jb', '08 Oct'],
  ['c-smith', '', 'Sarah and David', 'Smith', '14 Oak Avenue, Harrogate', 'HG2 7QP', '07700 900 431', 'dave.smith.home@gmail.com', 'mh', '28 Sep'],
  ['c-evans', 'Mr', 'Gareth', 'Evans', '18 Station Road, Knaresborough', 'HG5 9HL', '07700 900 377', 'g.evans@email.co.uk', 'jb', '09 Oct'],
  ['c-hughes', 'Mrs', 'Anne', 'Hughes', '9 Abbey Road, Knaresborough', 'HG5 8HY', '07700 900 611', 'a.hughes@email.co.uk', 'ec', '07 Oct'],
  ['c-shaw', 'Mr', 'Robert', 'Shaw', '3 Mill Street, Wetherby', 'LS22 6NB', '07700 900 288', 'r.shaw@email.co.uk', 'mh', '12 Aug'],
].map(([id, title, first, last, address, postcode, phone, email, owner, created]) => ({ id, title, first, last, address, postcode, phone, phone2: '', email, ref: '', terms: DEFAULT_TERMS, stages: DEFAULT_STAGES.map(s => ({ ...s })), owner, archived: id === 'c-shaw', created }));

const baseQ = (id: string, ref: string, version: number, customer: string, owner: string, name: string, status: QStatus, edited: string, lines: Line[], extra: Partial<QB> = {}): QB => {
  const c = SEED_CUSTOMERS.find(x => x.id === customer)!;
  return {
    id, ref, version, name, customer, owner, status, archived: false, created: edited, edited, lines, notes: '', privateNotes: '', terms: DEFAULT_TERMS, stages: DEFAULT_STAGES.map(s => ({ ...s })),
    site: { address: c.address, postcode: c.postcode }, vatPct: 20, adjust: 0, adjustShow: false, discount: 0, discountShow: true, totalOnly: false, attach: ['d1', 'd2'],
    photos: [], makeovers: [], requests: [], history: [{ when: edited, who: DEFAULT_USERS.find(u => u.id === owner)!.name, what: 'Quote started' }], ...extra,
  };
};
export const SEED_QUOTES = (): QB[] => [
  baseQ('q-price', '412-1', 1, 'c-price', 'mh', 'Roof lantern and kitchen window', 'Draft', '14 Oct, 16:20', [
    { id: 'cl1', type: 'custom', name: 'Aluminium roof lantern 2000 × 1000', location: 'Kitchen extension', jobType: JOB_TYPES[0], unit: 'Each', qty: 1, cost: 2650, price: 3450, discountable: true, supplier: 'Korniche', supplierRef: 'KOR-8841', note: 'Anthracite grey, solar control self-cleaning glass.', pages: { quote: true, survey: true, contract: true } },
    makeWindow('Kitchen', 'two', 'al-cas', { colour: 'Anthracite Grey Grained' }),
    part('pl1', 'scaf-t', 'Flat roof', 2, 120),
  ], { privateNotes: 'Customer wants it before Christmas. Korniche price valid to 30 Nov.' }),
  baseQ('q-lees', '413-1', 1, 'c-lees', 'mh', 'Whole house windows', 'Draft', '15 Oct, 10:05', [
    makeWindow('Lounge (front)', 'threetop', 'pv-cas', { colour: 'Agate Grey Grain' }),
    makeWindow('Bedroom 1', 'twotop', 'pv-cas', { colour: 'Agate Grey Grain' }),
    makeWindow('Bathroom', 'one', 'pv-cas', { colour: 'Agate Grey Grain', texture: 'Cotswold' }),
    makeDoor('Back door', 'single', 'pv-door', 'Agate Grey Grain'),
    part('pl2', 'waste', 'Whole job', 1, 120),
  ]),
  baseQ('q-noble', '398-1', 2, 'c-noble', 'mh', 'Five windows', 'Sent', '09 Oct, 14:00', [
    makeWindow('Lounge', 'three', 'pv-flush', { colour: 'Chartwell Green', bars: 'georgian' }),
    makeWindow('Dining room', 'two', 'pv-flush', { colour: 'Chartwell Green', bars: 'georgian' }),
    makeWindow('Bedroom 1', 'two', 'pv-flush', { colour: 'Chartwell Green' }),
    makeWindow('Bedroom 2', 'two', 'pv-flush', { colour: 'Chartwell Green' }),
    makeWindow('Landing', 'one', 'pv-flush', { colour: 'Chartwell Green', texture: 'Satin' }),
  ], { signing: { sentTo: 'e.noble@email.co.uk', sentOn: '09 Oct, 14:02', opened: '10 Oct, 19:41' }, validUntil: '08 Nov' }),
  baseQ('q-ashby', '401-1', 2, 'c-ashby', 'mh', 'Farmhouse windows', 'Signed', '13 Oct, 11:30', [
    makeWindow('Farm office', 'two', 'he-cas', { colour: 'Cream Grain' }),
    makeWindow('Kitchen', 'three', 'he-cas', { colour: 'Cream Grain' }),
    makeWindow('Boot room', 'one', 'he-cas', { colour: 'Cream Grain' }),
    part('pl3', 'fensa', 'Whole job', 1, 25),
  ], { signing: { sentTo: 'office@ashbyfarm.co.uk', sentOn: '08 Oct, 09:15', opened: '08 Oct, 12:02', signedBy: 'Helen Ashby', signedOn: '13 Oct, 11:30' }, validUntil: '07 Nov', discount: 5 }),
  baseQ('q-whit', '405-1', 1, 'c-whit', 'jb', 'Composite front door', 'Locked', '12 Oct, 15:10', [makeDoor('Front door', 'side-r', 'pv-comp', 'Rosewood')]),
  baseQ('q-smith', '377-1', 3, 'c-smith', 'mh', 'Windows and front door', 'Ordered', '30 Sep, 19:42', [
    makeWindow('Lounge', 'three', 'pv-cas', { colour: 'Anthracite Grey Grained' }),
    makeWindow('Kitchen', 'two', 'pv-cas', { colour: 'Anthracite Grey Grained' }),
    makeWindow('Bedroom 1', 'two', 'pv-cas', { colour: 'Anthracite Grey Grained' }),
    makeDoor('Front door', 'single', 'pv-comp', 'Anthracite Grey Grained'),
  ], { signing: { sentTo: 'dave.smith.home@gmail.com', sentOn: '28 Sep, 10:00', opened: '28 Sep, 18:20', signedBy: 'Sarah Smith', signedOn: '30 Sep, 19:42' }, order: 'o-smith' }),
  baseQ('q-evans', '409-1', 1, 'c-evans', 'jb', 'Bi-fold doors and garden room', 'Draft', '13 Oct, 09:40', [makeDoor('Garden room', 'bi4', 'al-bifold', 'Anthracite Grey Grained')]),
  baseQ('q-hughes', '407-1', 1, 'c-hughes', 'ec', 'Sash windows', 'Sent', '11 Oct, 16:00', [makeWindow('Front bay', 'sash', 'he-sash', { colour: 'Smooth White', texture: 'Arctic' }), makeWindow('Bedroom', 'sash', 'he-sash')], { signing: { sentTo: 'a.hughes@email.co.uk', sentOn: '11 Oct, 16:05' }, validUntil: '10 Nov' }),
  baseQ('q-noble1', '398-1', 1, 'c-noble', 'mh', 'Five windows', 'Locked', '02 Oct, 11:00', [makeWindow('Lounge', 'three', 'pv-flush', { colour: 'Chartwell Green' })], { archived: true }),
];

export const SEED_LEADS: Lead[] = [
  { id: 'L-118', name: 'Priya Desai', town: 'Harrogate', postcode: 'HG1 4QT', email: 'priya.desai@email.co.uk', phone: '07700 900 158', created: '16 Oct, 08:41', last: '16 Oct, 08:52', source: 'Website', message: 'Looking to replace the front windows before winter. Grey outside, white inside please.', archived: false,
    items: [{ productId: 'pv-cas', w: 1800, h: 1200, colour: 'Anthracite Grey Grained', panes: 3, note: 'Lounge' }, { productId: 'pv-cas', w: 1200, h: 1050, colour: 'Anthracite Grey Grained', panes: 2, note: 'Bedroom' }] },
  { id: 'L-117', name: 'Martin Hale', town: 'Wetherby', postcode: 'LS22 7RT', email: 'm.hale@email.co.uk', phone: '07700 900 233', created: '15 Oct, 21:10', last: '15 Oct, 21:18', source: 'Website', message: 'Bi-folds onto the garden, about 3.2m wide.', archived: false,
    items: [{ productId: 'al-bifold', w: 3200, h: 2100, colour: 'Black Grain', panes: 4, note: 'Kitchen' }] },
  { id: 'L-116', name: 'Joan Turner', town: 'Ripon', postcode: 'HG4 1PL', email: 'joan.turner@email.co.uk', phone: '07700 900 914', created: '14 Oct, 12:02', last: '14 Oct, 12:05', source: 'Website', message: 'Composite front door in red.', archived: false,
    items: [{ productId: 'pv-comp', w: 920, h: 2100, colour: 'Rosewood', panes: 1, note: 'Front door' }] },
  { id: 'L-112', name: 'test', town: 'Southampton', postcode: 'SO14 2AL', email: 'test@test.com', phone: '07123 456789', created: '10 Oct, 09:00', last: '10 Oct, 09:00', source: 'Website', message: '', archived: true, items: [{ productId: 'he-sash', w: 900, h: 1250, colour: 'Smooth White', panes: 1, note: '' }] },
  { id: 'L-109', name: 'K. Malik', town: 'Leeds', postcode: 'LS6 2AA', email: 'k.malik@email.co.uk', phone: '07700 900 640', created: '02 Oct, 17:30', last: '02 Oct, 17:31', source: 'Website', message: 'Just browsing prices.', archived: true, items: [{ productId: 'pv-tt', w: 1000, h: 1200, colour: 'Smooth White', panes: 1, note: '' }] },
];

export const SEED_ORDERS = (quotes: QB[]): Order[] => {
  const q = quotes.find(x => x.id === 'q-smith')!;
  const wins = q.lines.filter(l => l.type === 'design' && productById((l as Item).productId).supplier === 'Emplas').map(l => l.id);
  const doors = q.lines.filter(l => l.type === 'design' && productById((l as Item).productId).supplier === 'Door-Stop').map(l => l.id);
  return [{
    id: 'o-smith', ref: '377-1-v3', quote: 'q-smith', customer: 'c-smith', created: '01 Oct', parts: [
      { id: 'po1', supplier: 'Emplas', ref: '377-EMP-JGL1-SMITH-1-v3', lines: wins, status: 'Accepted', notes: 'Anthracite grey outside, white inside.', delivery: 'Unit 5, The Granary, Goblands Farm, Hadlow TN11 0DP', instructions: 'Forklift on site. Deliver before 3pm.', requiredBy: '2026-10-20', supplierRef: 'SO-48213', sentOn: '01 Oct', acceptedOn: '02 Oct' },
      { id: 'po2', supplier: 'Door-Stop', ref: '377-DST-JGL1-SMITH-1-v3', lines: doors, status: 'Sent', notes: '', delivery: 'Unit 5, The Granary, Goblands Farm, Hadlow TN11 0DP', instructions: '', requiredBy: '2026-10-20', supplierRef: '', sentOn: '01 Oct' },
    ],
  }];
};

// ---------- reports (12 months to Oct 2026) ----------
export const MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
export const REPORT = {
  quotes: [22, 15, 19, 24, 31, 34, 38, 36, 33, 29, 35, 30],
  orders: [7, 5, 6, 8, 11, 12, 14, 13, 12, 10, 13, 11],
  avgQuote: [6120, 5880, 6240, 6410, 6650, 6720, 7010, 6890, 6760, 6540, 6930, 7120],
  avgOrder: [7240, 6910, 7380, 7520, 7810, 7700, 8120, 8040, 7930, 7680, 8010, 8260],
  perM2: [612, 615, 618, 624, 631, 633, 640, 641, 646, 649, 655, 660],
  districts: [['HG1', 41, 286400, 15], ['HG2', 33, 231200, 12], ['LS21', 24, 168900, 9], ['HG5', 22, 149600, 9], ['LS29', 19, 139400, 6], ['HG3', 14, 98100, 5], ['LS22', 12, 81300, 4], ['HG4', 9, 61800, 3]] as [string, number, number, number][],
  materials: [['PVCu', 58, '#00c7a1'], ['Aluminium', 21, '#0b6e5c'], ['Timber', 9, '#e0a100'], ['Mixed', 8, '#6b7a78'], ['Other', 4, '#0b1f1b']] as [string, number, string][],
  products: [['Rehau Calibre Casement', 212, 1240], ['Palladio Composite Door', 64, 2890], ['Rehau Rio Flush Casement', 58, 1610], ['Aluminium Bifold Door', 27, 7420], ['Timberlook Flush Sash Window', 24, 2180], ['Residence R9 Flush Casement', 19, 1530], ['Rehau Calibre Tilt Turn', 16, 1390], ['Rehau Calibre French Door', 12, 3190]] as [string, number, number][],
  people: [['mh', 118, 41, 312800], ['jb', 96, 33, 268400], ['ec', 85, 26, 214900]] as [string, number, number, number][],
};

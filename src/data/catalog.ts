// What each manufacturer offers, taken from the supplier brochures the client gave us:
// Roseview (Rose Collection), Decorio, George Barnsdale (timber), Origin (windows, residential door, sliding door),
// Comp Door (composite doors) and Texture by Pilkington (patterned glass).
// Every option keeps the brochure name and picture so the team sees exactly what the supplier sells.

export type Opt = { id: string; name: string; img?: string; note?: string; hex?: string };
export type Group = { id: string; title: string; tab: 'hardware' | 'extras' | 'finish' | 'glass' | 'profile'; multi?: boolean; options: Opt[]; note?: string; colours?: Opt[] };
export type Family = { id: string; supplier: string; brochure: string; groups: Group[]; colours?: Opt[]; frameColours?: Opt[]; styles?: Opt[]; stylesTitle?: string; doorGlass?: Opt[]; backingGlass?: string[] };

const s = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const O = (name: string, img?: string, note?: string): Opt => ({ id: s(name), name, img, note });
const C = (name: string, hex: string, note?: string): Opt => ({ id: s(name), name, hex, note });
const IMG = 'images/cat/';

/* ---------------- Texture by Pilkington ---------------- */
export const PILKINGTON: { name: string; privacy: number; collection: 'Any Room' | 'Eternal' | 'Icon' }[] = [
  { name: 'Arctic', privacy: 5, collection: 'Any Room' }, { name: 'Cotswold', privacy: 5, collection: 'Any Room' }, { name: 'Florielle', privacy: 4, collection: 'Any Room' },
  { name: 'Stippolyte', privacy: 4, collection: 'Any Room' }, { name: 'Minster', privacy: 2, collection: 'Any Room' }, { name: 'Taffeta', privacy: 3, collection: 'Any Room' },
  { name: 'Sycamore', privacy: 2, collection: 'Any Room' }, { name: 'Everglade', privacy: 5, collection: 'Eternal' }, { name: 'Chantilly', privacy: 2, collection: 'Eternal' },
  { name: 'Autumn', privacy: 3, collection: 'Eternal' }, { name: 'Tribal', privacy: 5, collection: 'Eternal' }, { name: 'Pelerine', privacy: 4, collection: 'Eternal' },
  { name: 'Oak', privacy: 2, collection: 'Eternal' }, { name: 'Warwick', privacy: 1, collection: 'Eternal' }, { name: 'Mayflower', privacy: 4, collection: 'Eternal' },
  { name: 'Contora', privacy: 4, collection: 'Icon' }, { name: 'Cassini', privacy: 5, collection: 'Icon' }, { name: 'Charcoal Sticks', privacy: 4, collection: 'Icon' },
  { name: 'Digital', privacy: 3, collection: 'Icon' }, { name: 'Reeded', privacy: 2, collection: 'Icon' },
];
export const textureImg = (name: string) => { const b = name.replace(/^Ali Sliding Door - /, ''); return PILKINGTON.some(p => p.name === b) ? `images/textures/${s(b)}.jpg` : undefined; };
export const texturePrivacy = (name: string) => PILKINGTON.find(p => p.name === name.replace(/^Ali Sliding Door - /, ''))?.privacy;

/* ---------------- Roseview · Rose Collection ---------------- */
const RV = IMG + 'roseview/';
const RV_FURN_COL = ['Gold', 'Bronze', 'Chrome', 'Graphite', 'Pewter', 'Black', 'White'].map(n => C(n, ({ Gold: '#c9a54a', Bronze: '#6e4a2e', Chrome: '#c3c8cc', Graphite: '#4a4d52', Pewter: '#8c8f8c', Black: '#1e1e1e', White: '#f4f4f2' } as any)[n]));
const roseview = (model: 'UR' | 'HR' | 'CR'): Family => ({
  id: `roseview-${model}`, supplier: 'Roseview', brochure: 'Rose Collection',
  colours: model === 'CR'
    ? [C('White', '#f4f5f2'), C('Cream on White', '#efe6cc'), C('Chartwell on White', '#a4b8a2'), C('Anthracite on White', '#383e42'), C('Shadow Black on White', '#222326'), C('White Woodgrain', '#f1f1ec'), C('Own RAL colour (outside only)', '#9aa3a6', 'Extra cost')]
    : [...(model === 'UR' ? [C('Chalk White', '#f2f1ec', 'Paint-effect chalk finish, no extra cost')] : []), C('Smooth White', '#f7f8f8'), C('Crystal White', '#f4f6f5'), C('Cream', '#efe6cc'), C('Cream on White', '#efe6cc'), C('Agate on White', '#b5b8b1'), C('Pebble on White', '#b6b3a8'), C('Quartz on White', '#6c6e6b'), C('Anthracite on White', '#383e42'), C('Shadow Black on White', '#222326'), C('White Woodgrain', '#f1f1ec'), C('Own RAL colour', '#9aa3a6', 'Extra cost'), C('Custom foil', '#8b5a34', 'Extra cost')],
  groups: [
    { id: 'furniture', title: 'Furniture', tab: 'hardware', multi: true, note: 'Windows over 700mm wide get two locks, two tilt knobs, two pole eyes on the top sash and two sash lifts on the bottom sash.', colours: RV_FURN_COL,
      options: [
        ...(model === 'UR' ? [O('Globe Lock', RV + 'globe-lock.png'), O('Globe Tilt Knob', RV + 'globe-tilt-knob.png')] : []),
        O('Acorn Lock (SBD)', RV + 'acorn-lock.png'), O('Acorn Tilt Knob', RV + 'acorn-tilt-knob.png'), O('Pole Eye', RV + 'pole-eye.png'), O('Sash Lift', RV + 'sash-lift.png'), O('Shark Fin Limit Stop', RV + 'shark-fin-limit-stop.png', 'Optional'),
      ] },
    { id: 'horns', title: 'Sash Horns', tab: 'extras', options: model === 'UR'
      ? [O('No horn', RV + 'no-horn.png', 'Seamless'), O('Dolphin Horn', RV + 'dolphin-horn.png'), O('Seahorse Horn', RV + 'seahorse-horn.png'), O('Emperor Horn', RV + 'emperor-horn.png')]
      : [O('No horn', RV + 'no-horn.png'), O('Clip-on Horn', RV + 'clip-on-horn.png'), O('Flat Run-Through Horn', RV + 'flat-run-through-horn.png')] },
    { id: 'cill', title: 'Cills', tab: 'extras', options: model === 'UR'
      ? [O('Flush Cill', RV + 'flush-cill.png'), O('Deep Flush Cill', RV + 'deep-flush-cill.png', '50mm tall instead of 25mm'), O('225mm Protruding Cill', RV + '225mm-protruding-cill.png')]
      : model === 'HR' ? [O('Flush Cill', RV + 'flush-cill.png'), O('225mm Protruding Cill', RV + '225mm-protruding-cill.png')]
        : [O('Flush Cill', RV + 'flush-cill.png'), O('180mm Protruding Cill', RV + '180mm-protruding-cill.png'), O('210mm Extended Cill', RV + '210mm-extended-cill.png')] },
    { id: 'vents', title: 'Vents', tab: 'extras', options: [O('No vent'), ...(model !== 'CR' ? [O('Eclipse Vent', RV + 'eclipse-vent.png', 'Concealed')] : []), O('Concealed Overhead Vent', RV + 'concealed.png'), O('Sash Vent', RV + 'sash-vent.png'), ...(model !== 'CR' ? [O('Vent in Frame', RV + 'vent-in-frame.png')] : [])] },
    { id: 'astragal', title: 'Astragal bars', tab: 'extras', options: [O('None'), O('Georgian'), O('Victorian'), O('Edwardian')] },
    { id: 'rose-options', title: 'Options', tab: 'extras', multi: true, options: [
      ...(model === 'UR' ? [O('Removable staff bead', undefined, 'Not on smooth white'), O('Chamber cover', undefined, 'Not on smooth white')] : []),
      ...(model === 'CR' ? [O('Deep bottom rail')] : []), ...(model !== 'CR' ? [O('ThermoVFlex (1.2 W/m²K)')] : []),
      O('SBD / PAS24 / Part Q security'), O('Acoustic glass upgrade'), O('Arched head'), O('Shaped head'), ...(model !== 'CR' ? [O('85mm slim mullion')] : []),
    ] },
  ],
});

/* ---------------- George Barnsdale · timber ---------------- */
const GB_COLOURS: Opt[] = [
  C('Oyster White RAL 1013', '#e3d9c6'), C('Cream RAL 9001', '#e9e0d2'), C('Light Ivory RAL 1015', '#e6d2b5'), C('Pure White RAL 9010', '#f1ede1'), C('Traffic White RAL 9016', '#f1f0ea'),
  C('Pebble Grey RAL 7032', '#b8b799'), C('Cement Grey RAL 7033', '#7d8471'), C('Dusty Grey RAL 7037', '#7a7b7a'), C('Slate Grey RAL 7015', '#51565c'), C('Moss Grey RAL 7003', '#6c7059'),
  C('Tarpaulin Grey RAL 7010', '#4c4f4b'), C('Anthracite Grey RAL 7016', '#383e42'), C('Jet Black RAL 9005', '#0e0e10'), C('Pale Green RAL 6021', '#89ac76'), C('Blue BS18E50', '#2b3a52'),
  C('Night Blue RAL 5022', '#222d5a'), C('Zinc Yellow RAL 1021', '#f3c300'), C('May Green RAL 6017', '#4c9141'), C('Yellow Orange RAL 2000', '#ed760e'), C('Light Pink RAL 3015', '#e1a6ad'),
  C('Purple Violet RAL 4007', '#4a203b'), C('Traffic Red RAL 3020', '#c1121c'), C('Normandy Grey LG79', '#8a8f8d'), C('Three Farm Green LG306', '#55624f'),
  C('Natural Oak stain', '#b98a55'), C('Light Oak stain', '#c89b62'), C('Dark Oak stain', '#6b4a2c'), C('Teak stain', '#8a5a2b'), C('Mahogany stain', '#5c2a1d'), C('Walnut stain', '#4f3423'), C('Ebony stain', '#2a1d17'),
  C('Any colour (colour match)', '#9aa3a6', 'Any RAL, BS, NCS or paint range'),
];
const barnsdale: Family = {
  id: 'barnsdale', supplier: 'George Barnsdale', brochure: 'George Barnsdale timber windows and doors', colours: GB_COLOURS,
  groups: [
    { id: 'gb-hardware', title: 'Hardware collection', tab: 'hardware', options: [O('Classic collection · ball end handle'), O('Classic collection · escutcheon'), O('Foundry collection · monkey tail handle'), O('Foundry collection · cottage handle'), O('Sash pull & fastener (Sash collection)')],
      colours: [C('Satin Chrome', '#c3c8cc'), C('Polished Brass', '#c9a54a'), C('Pewter', '#8c8f8c'), C('Black', '#1e1e1e')] },
    { id: 'gb-glazing', title: 'Glazing', tab: 'extras', options: [O('Double glazed (A rated)'), O('Triple glazed'), O('Single glazed (listed buildings)'), O('Slimline double glazing'), O('Hand drawn glass'), O('Security laminated glass'), O('Acoustic glass')] },
    { id: 'gb-options', title: 'Options', tab: 'extras', multi: true, options: [O('Easy clean hinges'), O('Astragal bars'), O('Discrete trickle vents'), O('Accoya linings'), O('Sash horns'), O('Arched top'), O('Dual colour (inside / outside)'), O('Restrictor (French doors)'), O('Low threshold (15mm step)'), O('Two handles (French doors)')] },
  ],
};

/* ---------------- Origin · aluminium ---------------- */
const OR = IMG + 'origin/';
const ORIGIN_RAL: Opt[] = [C('Anthracite Grey 7016M', '#383e42'), C('Jet Black 9005M', '#0e0e10'), C('Slate Grey 7015M', '#51565c'), C('Black Grey 7021M', '#2f3234'), C('Dark Silver Metallic 9007M', '#878581'), C('Hipca White 9910G', '#f4f4f0'), C('Light Grey 7035M', '#cbd0cc'), C('Cement Grey 7033M', '#7d8471'), C('Capri Blue 5019M', '#1b5583'), C('Strawberry Red 3018M', '#d53032'), C('Mint Green 6029M', '#20603d'), C('Dual colour: Hipca White in / Anthracite out', '#383e42'), C('Any of 150 RAL colours', '#9aa3a6')];
const originWindow = (sys: 'OW70' | 'OW80'): Family => ({
  id: `origin-${sys}`, supplier: 'Origin', brochure: 'Origin Window Collection', colours: ORIGIN_RAL,
  groups: [
    { id: 'or-handle', title: 'Handles', tab: 'hardware', options: [
      ...(sys === 'OW70' ? [O('Signature Knurled', OR + 'h-signature-knurled.png', 'Antique Brass, Brushed Black, Brushed Bronze, Rose Gold, Satin Brass, Satin Stainless'), O('Inline', OR + 'h-inline.png', 'Anthracite, Brushed, Chrome, Gold, Matt Black, Satin Grey, Silver'), O('Pear Drop', OR + 'h-pear-drop.png', 'Hammered Pewter, Matt Black')] : []),
      O('Offset', OR + 'h-offset.png', 'Brushed, Chrome, Gold, Satin Grey, Colour-coded'), O('Rounded (tilt and turn)', OR + 'h-rounded.png', 'Anthracite, Black Gloss, Brushed, Chrome, Gold, Satin, White'),
    ], colours: ['Antique Brass', 'Brushed Black', 'Brushed Bronze', 'Rose Gold', 'Satin Brass', 'Satin Stainless', 'Anthracite', 'Brushed', 'Chrome', 'Gold', 'Matt Black', 'Satin Grey', 'Silver', 'Hammered Pewter', 'Black Gloss', 'Satin', 'White', 'Colour-coded'].map(n => C(n, /gold|brass/i.test(n) ? '#c9a54a' : /black/i.test(n) ? '#1e1e1e' : /bronze|pewter/i.test(n) ? '#6e5a47' : /anthracite|grey/i.test(n) ? '#4a4d52' : /white/i.test(n) ? '#f4f4f2' : '#c3c8cc')) },
    { id: 'or-style', title: 'Design inspiration', tab: 'extras', options: [O('Soho', OR + 'soho.jpg', 'Bold, industrial steel-style bars'), O('Gallery', OR + 'gallery.jpg', 'Minimal, slim sightlines'), O('Georgian', OR + 'georgian.jpg', 'Classic grid patterns')] },
    { id: 'or-options', title: 'Options', tab: 'extras', multi: true, options: [...(sys === 'OW80' ? [O('Aerogel (U-value as low as 0.8)')] : []), O('Restrictor hooks'), O('Night vent'), O('Textured finish'), O('Dual colour')] },
  ],
});
const originDoor: Family = {
  id: 'origin-door', supplier: 'Origin', brochure: 'Origin Residential Door Collection', colours: ORIGIN_RAL, stylesTitle: 'Select Panel',
  styles: [
    O('SE 04', OR + 'panel-se-04.png', 'Kensington Range · 1 week'), O('SE 07', OR + 'panel-se-07.png', 'Kensington Range · 1 week'), O('TR 02', OR + 'panel-tr-02.png', 'Kensington Range · with or without window'),
    O('CO 01', OR + 'panel-co-01.png', 'Kensington Range · 1 week'), O('GE 01', OR + 'panel-ge-01.png', 'Kensington Range · 1 week'), O('CO 04', OR + 'panel-co-04.png', 'Sandringham Range'),
    O('SA 02', OR + 'panel-sa-02.png', 'Sandringham Range'), O('SA 03', OR + 'panel-sa-03.png', 'Sandringham Range'), O('SE 01', OR + 'panel-se-01.png', 'Sandringham Range'), O('CO 05', OR + 'panel-co-05.png', 'Sandringham Range'),
    O('Fully glazed door'), O('Plain panel door'), O('Steel-style glazing divides'), O('Mid-rail (50:50 or 60:40)'), O('Mid-rail with half panel'),
  ],
  groups: [
    { id: 'od-handle', title: 'Handles', tab: 'hardware', note: 'Bar handles and the cylinder pull come with a 5-point automatic lock (key only). Lever handles come with the 8-point lock.', options: [
      O('Style 253/280', OR + 'door-h-253-280.png', 'Stainless steel range'), O('Style 251/280', OR + 'door-h-251-280.png', 'Stainless steel range'), O('Style 301/280', OR + 'door-h-301-280.png', 'Stainless steel range'),
      O('Style 303/280', OR + 'door-h-303-280.png', 'Stainless steel range'), O('Style 253/270', OR + 'door-h-253-270.png', 'Long back plate'),
      O('White offset lever handle', OR + 'door-h-lever-white.png'), O('Chrome offset lever handle', OR + 'door-h-lever-chrome.png'), O('Black offset lever handle', OR + 'door-h-lever-black.png'), O('Stainless steel offset lever handle', OR + 'door-h-lever-stainless.png'),
      O('Straight bar handle', undefined, '500mm, 1,200mm or 1,800mm'), O('Bow bar handle', undefined, '550mm or 720mm'), O('Offset bar handle', undefined, '500mm, 1,200mm or 1,800mm'), O('Cylinder pull', OR + 'door-cylinder-pull.png', 'Brushed stainless steel'),
    ] },
    { id: 'od-acc', title: 'Accessories', tab: 'hardware', multi: true, options: [O('Letterbox', OR + 'door-letterbox.png', 'Stainless steel'), O('Knocker', OR + 'door-knocker.png', 'Stainless steel, with or without spyhole'), O('Spyhole', OR + 'door-spyhole.png', 'Stainless steel')] },
    { id: 'od-threshold', title: 'Threshold', tab: 'extras', options: [O('Weathered threshold'), O('Non-weathered threshold', undefined, 'Level floor, for porches and flats'), O('Mobility threshold', undefined, '20mm, wheelchair access'), O('No threshold (garage door)')] },
    { id: 'od-open', title: 'Opens', tab: 'extras', options: [O('Opens in'), O('Opens out')] },
    { id: 'od-seal', title: 'Seal and gasket colour', tab: 'extras', options: ['Black', 'Anthracite Grey', 'Light Grey', 'White', 'Graphite Grey', 'Bronze', 'Chestnut Brown', 'Light Oak'].map(n => O(n)) },
    { id: 'od-config', title: 'Configuration', tab: 'extras', multi: true, options: [O('Matching side panels'), O('Origin windows to the side'), O('Origin windows above'), O('French door (finger bolt on slave door)'), O('Hinges colour-coded to RAL'), O('Stainless steel hinges')] },
  ],
};
const originSliding = (sys: string): Family => ({
  id: `origin-sliding-${sys}`, supplier: 'Origin', brochure: 'Origin Sliding Door', colours: ORIGIN_RAL,
  groups: [
    { id: 'os-handle', title: 'Handles', tab: 'hardware', options: [
      ...(/29/.test(sys) ? [O('280mm Signature Knurled', OR + 'slide-h-signature-knurled.png', 'Antique Brass, Brushed Black, Brushed Bronze, Rose Gold, Satin Brass, Satin Stainless')] : [O('300mm All-in-one', OR + 'slide-h-all-in-one.png', 'Stainless steel'), O('500mm Bar handle', OR + 'slide-h-bar-handle.png', 'Stainless steel, separate thumbturn')]),
      O('Patio D-handle', OR + 'slide-h-patio-d-handle.png', 'Anthracite, Black, Stainless Steel, White'),
    ] },
    { id: 'os-config', title: 'Configuration', tab: 'extras', note: 'O = fixed panel, X = sliding panel', options: [O('2 Door (OX)'), O('2 Door (XX)'), O('3 Door (OXO)'), O('3 Door (XXX)'), O('4 Door (OXXO)'), O('6 Door (OXXXXO)')] },
    { id: 'os-options', title: 'Options', tab: 'extras', multi: true, options: [...(/29/.test(sys) ? [O('Flush stacking')] : []), O('Recessed track (flush floor)'), O('Textured finish'), O('Used as a sliding window')] },
    { id: 'os-style', title: 'Design inspiration', tab: 'extras', options: [O('Soho', OR + 'soho.jpg'), O('Gallery', OR + 'gallery.jpg'), O('Georgian', OR + 'georgian.jpg')] },
  ],
});

/* ---------------- Decorio · steel-look ---------------- */
const DE = IMG + 'decorio/';
const DECORIO_COL: Opt[] = ['Bronze', 'Gold', 'Black', 'White', 'Nickel', 'Chrome', 'Grey', 'Graphite', 'Pewter', 'Silver Painted', 'Polished Gold', 'Satin Chrome', 'Silver Anodised', 'Antique Black', 'Antique Brass', 'Antique Bronze', 'Gun Metal']
  .map(n => C(n, /gold|brass/i.test(n) ? '#c9a54a' : /black/i.test(n) ? '#1e1e1e' : /bronze/i.test(n) ? '#6e4a2e' : /gun|graphite|grey/i.test(n) ? '#4a4d52' : /white/i.test(n) ? '#f4f4f2' : /pewter/i.test(n) ? '#8c8f8c' : '#c3c8cc'));
const decorio = (internal: boolean): Family => ({
  id: internal ? 'decorio-int' : 'decorio-ext', supplier: 'Decorio', brochure: 'Decorio Doors & Windows', colours: [C('Black RAL 9005 (textured)', '#1b1c1e'), C('Anthracite Grey RAL 7016', '#383e42'), C('Any RAL colour', '#9aa3a6', 'Colour guide')],
  groups: internal
    ? [
      { id: 'de-int-handle', title: 'Handles', tab: 'hardware', colours: DECORIO_COL, options: [O('Escutcheon', DE + 'int-escutcheon.png'), O('Turn & Release', DE + 'int-turn-release.png'), O('Velino Turn & Release', DE + 'int-velino-turn-release.png'), O('Philadelphia', DE + 'int-philadelphia.png'), O('Verdun', DE + 'int-verdun.png'), O('Velino', DE + 'int-velino.png'), O('Square Pull Handle (non lockable)', DE + 'int-square-pull-handle.png', 'Internal slider only · Black Matt or Satin Stainless'), O('Fingerpull (non lockable)', DE + 'int-fingerpull.png', 'Internal slider only · Black Matt or Satin Stainless')] },
      { id: 'de-int-options', title: 'Options', tab: 'extras', multi: true, options: [O('Opens inward'), O('Opens outward'), O('Matching backplate on secondary door'), O('Single sliding door'), O('Double sliding door')] },
    ]
    : [
      { id: 'de-ext-handle', title: 'Handles', tab: 'hardware', colours: DECORIO_COL, options: [O('ERA (window)', DE + 'era.png'), O('Steel Angled (window)', DE + 'steel-angled-window.png', 'Stainless steel colours'), O('MILA (window)', DE + 'mila.png'), O('Art Deco (window)', DE + 'art-deco-window.png'), O('Windsor (door)', DE + 'windsor.png'), O('Steel Angled (door)', DE + 'steel-angled-door.png', 'Stainless steel colours'), O('Swan Neck (door)', DE + 'swan-neck.png'), O('Art Deco (door)', DE + 'art-deco-door.png'), O('Premium Art Deco', DE + 'premium-art-deco.png'), O('Premium Knurled', DE + 'premium-knurled.png')] },
      { id: 'de-ext-options', title: 'Options', tab: 'extras', multi: true, options: [O('Slim glazing bars'), O('Thermally broken'), O('Made in Britain')] },
    ],
});

/* ---------------- Comp Door ---------------- */
const CD = IMG + 'compdoor/';
const CD_STYLES = ['Whitmore', 'Elmhurst', 'Highbury', 'Middleton 2', 'Middleton 4', 'Winslow 1', 'Winslow 3', 'Buxton', 'Grafton', 'Aston', 'Walcot', 'Harlington', 'Axwell', 'Hatton', 'Brampton', 'Monmouth', 'Cornwall', 'Kelso', 'Richmond', 'Somerset', 'Carlisle', 'Mowbray', 'Derry', 'Abercorn', 'Hexham', 'Fife', 'Clifton', 'Montrose', 'Sussex', 'York', 'Rutland', 'Sutherland', 'Kent', 'Hamilton', 'Westminster', 'Wellington', 'Bedford', 'Whitmore solid', 'Middleton solid', 'Winslow solid', 'Aston solid', 'Norfolk', 'Cambridge', 'Chepstow'];
const CD_GLASS_IMG = ['Aurora', 'Beaumont', 'Classic', 'Diamond Cut', 'Dorchester', 'Elegance', 'Etched', 'Greenwich', 'Horizon', 'Kensington', 'Linear', 'Linosa', 'Masterline', 'Matrix', 'Mayfair', 'Meir Park', 'Modena', 'Murano', 'New Orleans', 'Numbers', 'Prairie', 'Reflections', 'Simplicity', 'Victorian Border', 'Zinc Star'];
const CD_GLASS_ALL = [...CD_GLASS_IMG, 'Abstract', 'Art Deco', 'Bexley', 'Blinds In Glass', 'Bullseye', 'Caledonian Rose', 'Camden', 'Crystal Flowers', 'Edwardian', 'Esprit', 'Impressions', 'Montana', 'Oak Park', 'Sticks', 'Sunburst', 'Vale'];
export const CD_STYLE_GLASS: Record<string, string[]> = {
  Whitmore: ['Beaumont', 'Classic', 'Diamond Cut', 'Elegance', 'Kensington', 'Linear', 'Mayfair', 'Modena', 'Murano', 'New Orleans', 'Prairie', 'Reflections', 'Simplicity', 'Victorian Border', 'Zinc Star', 'Aurora', 'Matrix', 'Dorchester', 'Greenwich', 'Horizon', 'Meir Park'],
  Elmhurst: ['Classic', 'Elegance', 'Mayfair', 'Prairie', 'Simplicity'], Highbury: ['Classic', 'Mayfair', 'Zinc Star'],
  'Middleton 2': ['Reflections', 'Crystal Flowers', 'Dorchester', 'Greenwich', 'Linear', 'Mayfair', 'Zinc Star', 'Simplicity', 'Classic', 'Victorian Border', 'Kensington'],
  'Middleton 4': ['Mayfair', 'Simplicity', 'Zinc Star', 'Dorchester', 'Reflections', 'Classic', 'Victorian Border', 'Kensington'],
  'Winslow 1': ['Dorchester', 'Mayfair', 'Classic', 'Impressions', 'Reflections', 'Murano', 'Zinc Star', 'Victorian Border', 'Prairie', 'Abstract', 'Sunburst', 'Numbers', 'Kensington'],
  'Winslow 3': ['Mayfair', 'Reflections', 'Murano', 'Numbers', 'Prairie', 'Victorian Border', 'Zinc Star', 'Classic', 'Kensington'],
  Buxton: ['Beaumont', 'Diamond Cut', 'Abstract', 'Elegance', 'Horizon', 'Linear', 'Modena', 'Numbers', 'Prairie', 'Reflections', 'Simplicity', 'Blinds In Glass', 'Kensington', 'Victorian Border', 'Meir Park'],
  Grafton: ['Classic', 'Reflections', 'Diamond Cut', 'Elegance', 'Numbers', 'Prairie', 'Simplicity', 'Zinc Star', 'Kensington', 'Victorian Border', 'Meir Park'],
  Aston: ['Beaumont', 'Victorian Border', 'Greenwich', 'Horizon', 'Kensington', 'Linear', 'Matrix', 'Mayfair', 'Reflections', 'Simplicity', 'Meir Park'],
  Walcot: ['Aurora', 'Prairie', 'Beaumont', 'Horizon', 'Linear', 'New Orleans', 'Reflections', 'Simplicity', 'Kensington', 'Meir Park'],
  Harlington: ['Caledonian Rose', 'Esprit', 'Mayfair', 'Crystal Flowers', 'Dorchester', 'Montana', 'Numbers', 'Victorian Border', 'Murano', 'New Orleans', 'Kensington', 'Meir Park'],
  Axwell: ['Art Deco', 'Dorchester', 'Edwardian', 'Kensington', 'Mayfair', 'New Orleans', 'Numbers', 'Oak Park', 'Victorian Border', 'Meir Park'],
  Hatton: ['Bexley', 'Camden', 'Vale'],
  Brampton: ['Aurora', 'Bullseye', 'Greenwich', 'Kensington', 'Masterline', 'Sticks', 'Victorian Border', 'New Orleans'], Monmouth: ['Aurora', 'Bullseye', 'Greenwich', 'Kensington', 'Masterline', 'Sticks', 'Victorian Border', 'New Orleans'],
  Cornwall: ['Bullseye', 'Dorchester', 'Greenwich', 'Kensington', 'New Orleans', 'Simplicity', 'Victorian Border'], Kelso: ['Bullseye', 'Dorchester', 'Greenwich', 'Kensington', 'New Orleans', 'Simplicity', 'Victorian Border'],
  Richmond: ['Bullseye', 'Dorchester', 'Greenwich', 'Kensington', 'New Orleans', 'Simplicity', 'Victorian Border'],
  Somerset: ['Aurora', 'Classic', 'Greenwich', 'Kensington', 'Reflections', 'Simplicity', 'Mayfair', 'Victorian Border', 'Zinc Star'], Carlisle: ['Aurora', 'Classic', 'Greenwich', 'Kensington', 'Reflections', 'Simplicity', 'Mayfair', 'Victorian Border', 'Zinc Star'],
  Mowbray: ['Aurora', 'Diamond Cut', 'Elegance', 'Greenwich', 'Kensington', 'Linear', 'Matrix', 'Reflections', 'Horizon', 'Modena', 'Beaumont', 'Mayfair', 'Murano', 'Prairie', 'Simplicity', 'Classic', 'Victorian Border', 'Zinc Star', 'New Orleans', 'Dorchester', 'Meir Park'],
  Derry: ['Aurora', 'Diamond Cut', 'Elegance', 'Greenwich', 'Kensington', 'Linear', 'Matrix', 'Reflections', 'Horizon', 'Modena', 'Beaumont', 'Mayfair', 'Murano', 'Prairie', 'Simplicity', 'Classic', 'Victorian Border', 'Zinc Star', 'New Orleans', 'Dorchester', 'Meir Park'],
  Abercorn: ['Aurora', 'Kensington', 'Linear', 'Matrix', 'Reflections', 'Simplicity', 'Murano', 'Horizon', 'Mayfair', 'Victorian Border', 'Beaumont', 'Greenwich', 'Meir Park'],
  Hexham: ['Aurora', 'Kensington', 'Linear', 'Matrix', 'Reflections', 'Simplicity', 'Murano', 'Horizon', 'Mayfair', 'Victorian Border', 'Beaumont', 'Greenwich', 'Meir Park'],
  Fife: ['Art Deco', 'Dorchester', 'Edwardian', 'Kensington', 'Mayfair', 'New Orleans', 'Numbers', 'Oak Park', 'Victorian Border', 'Meir Park'],
  Clifton: ['Simplicity', 'Beaumont', 'Diamond Cut', 'Elegance', 'Horizon', 'Linear', 'Modena', 'Prairie', 'Reflections', 'Abstract', 'Numbers', 'Blinds In Glass', 'Kensington', 'Victorian Border', 'Meir Park'],
  Montrose: ['Aurora', 'Bullseye', 'Greenwich', 'Kensington', 'Sticks', 'Victorian Border', 'New Orleans'],
  Sussex: ['Aurora', 'Bullseye', 'Greenwich', 'Kensington', 'Sticks', 'Masterline', 'Victorian Border', 'New Orleans'],
  York: ['Aurora', 'Greenwich', 'Kensington', 'Masterline', 'Victorian Border'],
  Rutland: ['Aurora', 'Etched', 'Reflections', 'Horizon', 'Linear', 'Linosa', 'Masterline', 'Matrix', 'New Orleans', 'Kensington', 'Numbers'], Sutherland: ['Aurora', 'Etched', 'Reflections', 'Horizon', 'Linear', 'Linosa', 'Masterline', 'Matrix', 'New Orleans', 'Kensington', 'Numbers'],
  Kent: ['Classic', 'Dorchester', 'Impressions', 'Mayfair', 'Murano', 'Prairie', 'Reflections', 'Victorian Border', 'Zinc Star', 'Abstract', 'Kensington'],
  Hamilton: ['Aurora', 'Bullseye', 'Greenwich', 'Kensington', 'Masterline', 'Sticks', 'Victorian Border', 'New Orleans'],
  Westminster: ['Beaumont', 'Classic', 'Diamond Cut', 'Elegance', 'Kensington', 'Linear', 'Mayfair', 'Modena', 'Murano', 'New Orleans', 'Prairie', 'Reflections', 'Simplicity', 'Victorian Border', 'Zinc Star', 'Meir Park'],
  Wellington: ['Beaumont', 'Classic', 'Diamond Cut', 'Elegance', 'Kensington', 'Linear', 'Mayfair', 'Murano', 'New Orleans', 'Prairie', 'Reflections', 'Simplicity', 'Victorian Border', 'Zinc Star', 'Dorchester', 'Modena', 'Meir Park'],
  Bedford: ['Aurora', 'Greenwich', 'Horizon', 'Kensington', 'Linear', 'Matrix', 'Mayfair', 'Murano', 'Reflections', 'Simplicity', 'Victorian Border', 'Beaumont', 'Meir Park'],
};
const CD_SLEEK = ['Whitmore', 'Aston', 'Middleton 2', 'Middleton 4', 'Buxton', 'Axwell', 'Walcot', 'Harlington', 'Brampton', 'Cornwall', 'Richmond', 'Somerset', 'Mowbray', 'Abercorn', 'Fife', 'Clifton', 'Montrose', 'Sussex', 'York', 'Rutland', 'Sutherland', 'Kent', 'Hamilton', 'Wellington', 'Hatton', 'Norfolk'];
const CD_COLOURS: Opt[] = [C('White Foiled', '#f3f3ef'), C('White', '#f6f6f3'), C('Cream', '#efe6cc'), C('Agate Grey', '#b5b8b1'), C('Duck Egg Blue', '#c9d9d6'), C('Blue', '#22385c'), C('Chartwell Green', '#a4b8a2'), C('Green', '#24412f'), C('Red', '#9b1b1e'), C('Black', '#1b1c1e'), C('Irish Oak', '#8b5a34'), C('Golden Oak', '#a9692f'), C('Pebble Grey', '#b6b3a8'), C('French Grey', '#a3a9a6'), C('Anthracite Grey', '#383e42'), C('Slate Grey', '#5e6466'), C('Rosewood', '#5a2a22'), C('Schwarzbraun', '#2e2522')];
const compdoor: Family = {
  id: 'compdoor', supplier: 'Comp Door', brochure: 'Comp Door composite doors', colours: CD_COLOURS, stylesTitle: 'Select Door Style',
  frameColours: [C('Foiled White', '#f3f3ef'), C('White', '#f6f6f3'), C('Black', '#1b1c1e'), C('Agate Grey', '#b5b8b1'), C('Irish Oak', '#8b5a34'), C('Cream', '#efe6cc'), C('Schwarzbraun', '#2e2522'), C('Chartwell Green', '#a4b8a2'), C('Oak', '#a9692f'), C('French Grey', '#a3a9a6', 'White chamfered only'), C('Anthracite Grey', '#383e42'), C('Rosewood', '#5a2a22'), C('Pebble Grey', '#b6b3a8', 'White chamfered only')],
  styles: CD_STYLES.map(n => O(n, CD + 'style-' + s(n) + '.jpg', [CD_STYLE_GLASS[n] ? `${CD_STYLE_GLASS[n].length} decorative glass options` : 'Solid', CD_SLEEK.includes(n) ? 'SleekSkin available' : ''].filter(Boolean).join(' · '))),
  doorGlass: CD_GLASS_ALL.map(n => O(n, CD_GLASS_IMG.includes(n) ? CD + 'glass-' + s(n) + '.jpg' : undefined)),
  backingGlass: ['Cotswold', 'Satin', 'Minster', 'Everglade', 'Stippolyte', 'Contora', 'Autumn', 'Mayflower', 'Charcoal Sticks', 'Oak', 'Reeded', 'Florielle', 'Arctic'],
  groups: [
    { id: 'cd-handle', title: 'Handles', tab: 'hardware', colours: ['Antique Black', 'Chrome', 'White', 'Bronze', 'Graphite', 'Gold', 'Black', 'Pewter', 'Forged Black'].map(n => C(n, /gold/i.test(n) ? '#c9a54a' : /black/i.test(n) ? '#1e1e1e' : /bronze/i.test(n) ? '#6e4a2e' : /graphite/i.test(n) ? '#4a4d52' : /white/i.test(n) ? '#f4f4f2' : /pewter/i.test(n) ? '#8c8f8c' : '#c3c8cc')), options: [
      O('Balmoral', CD + 'hw-balmoral.png', 'Standard range'), O('Architectural', CD + 'hw-architectural.png', 'Not in White, Black or Antique Black'), O('Monkey Tail', CD + 'hw-monkey-tail.png', 'Traditional range · Pewter, Forged Black'), O('Noble', CD + 'hw-noble.png', 'Traditional range'), O('Regal', CD + 'hw-regal.png', 'Traditional range'),
      O('BLU Stainless Steel Handle', CD + 'hw-blu-premium.png', 'Premium 316 marine grade'), O('BLU Lever-Oval Handle', CD + 'hw-blu-premium.png', 'Steel or Black'), O('Stainless Brass Handle', CD + 'hw-blu-premium.png', 'Premium'),
      O('Round Pull Bar Handle', CD + 'hw-blu-premium.png', 'Stainless steel 400, 900, 1200, 1800mm · Satin Brass 900mm'), O('Square Pull Bar Handle', CD + 'hw-blu-premium.png', 'Stainless steel 400–1800mm · Black 900mm'),
    ] },
    { id: 'cd-knocker', title: 'Knockers', tab: 'hardware', options: [O('No knocker'), O('Horse Tail', CD + 'hw-horse-tail-knocker.png'), O('Contemporary', CD + 'hw-contemporary-knocker.png'), O('Urn with Viewer', CD + 'hw-urn-with-viewer-knocker.png'), O('Urn', CD + 'hw-urn-knocker.png'), O('Handmade Spire', CD + 'hw-handmade-spire-knocker.png', 'Traditional'), O('Bullring', CD + 'hw-bullring-knocker.png', 'Traditional'), O('Doctors Knocker', CD + 'hw-doctors-knocker.png', 'Traditional'), O('Steel Knocker (BLU)', CD + 'hw-blu-premium.png'), O('Stainless Brass Ring Knocker (BLU)', CD + 'hw-blu-premium.png'), O('Black Ring Knocker (BLU)', CD + 'hw-blu-premium.png')] },
    { id: 'cd-letter', title: 'Letterplate', tab: 'hardware', options: [O('No letterplate'), O('Letterplate', CD + 'hw-letterplate.png', 'Standard range'), O('Architectural Letterplate', CD + 'hw-architectural-letterplate.png'), O('Steel Letterplate (BLU)', CD + 'hw-blu-premium.png'), O('Stainless Brass Letterplate (BLU)', CD + 'hw-blu-premium.png')] },
    { id: 'cd-escutcheon', title: 'Escutcheons', tab: 'hardware', options: [O('Oval Escutcheon', CD + 'hw-oval-escutcheon.png'), O('Pull Escutcheon', CD + 'hw-pull-escutcheon.png'), O('Pull/Pull Escutcheon', CD + 'hw-pull-pull-escutcheon.png'), O('Traditional Knob', CD + 'hw-traditional-knob.png'), O('Square Knob (BLU)', CD + 'hw-blu-premium.png'), O('Round Knob (BLU)', CD + 'hw-blu-premium.png')] },
    { id: 'cd-hinge', title: 'Hinges', tab: 'hardware', options: [O('Flag Hinge', CD + 'hw-flag-hinge.png', 'Chrome'), O('Open Out Hinge', CD + 'hw-open-out-hinge.png', 'Chrome')] },
    { id: 'cd-restrictor', title: 'Door restrictor', tab: 'hardware', options: [O('No restrictor'), O('Door Restrictor', CD + 'hw-door-restrictor.png', 'Chrome, Gold, Graphite')] },
    { id: 'cd-threshold', title: 'Threshold', tab: 'extras', options: [O('Standard uPVC'), O('Low uPVC'), O('AM3 (gold or silver)'), O('AM3-70 (gold or silver)'), O('AM5'), O('AM5-EX-70')] },
    { id: 'cd-frame', title: 'Outer frame', tab: 'extras', options: [O('Chamfered'), O('Sculptured')] },
    { id: 'cd-lock', title: 'Lock', tab: 'extras', options: [O('Standard Auto-Fire Lock'), O('Heritage Auto-Fire Lock', undefined, 'Traditional rim latch position')] },
    { id: 'cd-type', title: 'Door type', tab: 'extras', options: [O('Single door'), O('French doors'), O('Stable door', undefined, 'Not with auto-fire lock')] },
    { id: 'cd-surround', title: 'Glass surround', tab: 'extras', options: [O('Standard glass surround'), O('Ultimate glass surround')] },
    { id: 'cd-options', title: 'Options', tab: 'extras', multi: true, options: [O('SleekSkin finish'), O('Kubu smart sensor', undefined, 'Free with every standard door'), O('Bold smart cylinder (keyless)'), O('ABS 3-star cylinder', undefined, 'Standard'), O('Glazed side panel'), O('Matched side panel'), O('Arched frame'), O('Door restrictor')] },
    { id: 'cd-edge', title: 'InvisiEdge colour', tab: 'extras', options: ['White', 'Brown', 'Caramel', 'Grey'].map(n => O(n)) },
  ],
};

/* ---------------- product → family ---------------- */
export const FAMILIES: Record<string, Family> = {};
[roseview('UR'), roseview('HR'), roseview('CR'), barnsdale, originWindow('OW70'), originWindow('OW80'), originDoor, originSliding('OS29'), originSliding('OS44'), decorio(false), decorio(true), compdoor].forEach(f => (FAMILIES[f.id] = f));
export function familyFor(productId: string, name: string, range: string): Family | undefined {
  if (/ultimate rose/i.test(name)) return FAMILIES['roseview-UR'];
  if (/heritage rose/i.test(name)) return FAMILIES['roseview-HR'];
  if (/charisma rose/i.test(name)) return FAMILIES['roseview-CR'];
  if (range === 'Timber') return FAMILIES.barnsdale;
  if (/comp door/i.test(name)) return FAMILIES.compdoor;
  if (/residential/i.test(name)) return FAMILIES['origin-door'];
  if (/OS2\d/.test(name)) return FAMILIES['origin-sliding-OS29'];
  if (/OS[47]\d/.test(name)) return FAMILIES['origin-sliding-OS44'];
  if (/OW70/.test(name)) return FAMILIES['origin-OW70'];
  if (/OW80|OB72 Bi-folding Window|Origin Sliding Window/.test(name)) return FAMILIES['origin-OW80'];
  if (range === 'Decorio') return /internal/i.test(name) ? FAMILIES['decorio-int'] : FAMILIES['decorio-ext'];
  return undefined;
}

# Jadeite Systems · Quote Builder (Figma Make)

Working design of **Jadeite's own quote builder** for Jadeite Glazing (windows, doors, bifolds, orangeries). It copies Framepoint's **structure, menu names, screens, tabs, pop-ups, product names and options exactly**, so the client's team (long-time Framepoint users) feel at home. Only the colours, font and branding are Jadeite's. Do not rename or move things away from the Framepoint structure, and do not add screens Framepoint doesn't have.
React 19 + Vite + TypeScript, running inside Figma Make.

Three roles: **Admin** (everything, including Settings), **Manager** (sees everyone's quotes and customers, archives customers, team reports), **User** (salesperson: designs and sends own quotes). Demo people: Tom Fletcher (Admin), James Whitfield (Manager), Mike Harris (User, default), James Brook, Emma Clarke. Switch in the profile menu or on the sign-in screen. Demo "today" is Friday 16 Oct 2026.

## Development server
A Vite dev server is already running on `$PORT` (default 8443). Changes hot-reload in the preview.

## Structure (same as Framepoint)
- Menu: a **Top bar / Side bar** switch (top right) to show the client both. Top menu: **LEADS** (badge) · **CUSTOMERS** (start page, "My customers") · **ORDERS** · **PULSE** · **SALES AGENT** · Help (?) → FAQ, How To Videos · Account → My Profile, Settings (Admin), Sign out. `src/components/Layout.tsx`.
- `src/pages/Lists.tsx` – My customers (user filter "Mike's Customers", Pulse icon, Search, + New Customer, archive/restore for Manager/Admin) and the customer page (My customers › Quotes for X, Customer details expander + Edit, QUOTES / ORDERS tabs, quote rows with status bar, "N items | N makeovers" and the "…" icons Visualiser / Preview / Copy / Archive, + New Quote, Start Order).
- `src/pages/QuotePage.tsx` – quote header (name, Reference, Version, Status + padlock, icons Visualiser tool / Preview Quote PDF / Copy quote / Archive quote) and tabs **ITEMS · CONTACT · NOTES · PAYMENT · DOCUMENTS · VISUALISER**. Items: "N items in quote", Pricing toggle, Add total figure for job, cost/sell, Nett total, VAT, + Adjustment, Gross total, + Discount, Final gross total, + New Item, + New Custom Item. Documents: Customer Quote (Download PDF / Email to customer / Print lock it), Surveyor Report, Contract, Pricing Request, e-Sign Off, Quote link, Attachments (up to 3), one-off document. Visualiser: Completed Images + Photo Bank.
- `src/pages/AddItem.tsx` – "Add a new product": tabs PVCu · Aluminium · Timber · Bereco · Roseview · Timberlook · Decorio · Parts Shop (Framepoint product names), then Job type + Location; Coupled Items ask Coupled Items Type, Number of Facets (1 to 8), Job Type, Location. Drawings look like the Framepoint design view (bevelled frames, blue glass, sash windows with meeting rail, fasteners and lifts; grey width, red height and green pane sizes).
- `src/pages/ItemForms.tsx` – "Create from parts shop" and "New Custom Item" pages.
- `src/pages/Designer.tsx` – draw once on graph paper (draw the frame, draw lines for mullions/transoms, bin + green tick; doors start with "Select Door Style"), then tabs **OPENERS · PROFILE · FINISH · GLASS · GLAZING · HARDWARE · EXTRAS** with Framepoint's pop-ups (Opener at Pane A, Manage Profile, Manage Frame Finish, Glass at Pane B, Change Glazing, Manage Hardware, Manage Item Extras), tap sizes to change, tools (outside/inside, dimensions, fit to screen, £ price/cost), magic paintbrush, delete, offline, Item x of y.
- `src/pages/Preview.tsx` – quote PDF (Project Summary, Technical detail pages, Viewed from outside/inside), Surveyor Report, Contract, email, quote link, customer e-Sign Off page `/sign/:id`.
- `src/pages/Sales.tsx` – Leads, Orders (part orders New → Ready to send → Sent → Accepted, Send Order), Pulse (Customers · Quotes & Conversion · Products & Materials · Prices), Sales Agent.
- `src/pages/Account.tsx` – My Profile (My profile · Security · AdminBase), FAQ, How To Videos, Settings (Admin).
- `src/data/catalog.ts` – what each supplier offers, from the client's brochures (pictures in `public/images/cat/…` and `public/images/textures/`): Roseview Rose Collection (Ultimate, Heritage, Charisma: furniture, horns, cills, vents, colours), George Barnsdale timber (colours, hardware, options), Origin OW70/OW80 windows, Residential Door (panels, handles, accessories, thresholds) and OS sliding doors, Decorio (external and internal handles), Comp Door (44 door styles, decorative glass per style, backing glass, hardware, colours, frames, thresholds) and Texture by Pilkington (20 textures with privacy levels). `familyFor()` links a product to its supplier family; the designer shows these as picture cards in HARDWARE, EXTRAS, FINISH and GLASS, and door styles in "Select Door Style".
- `src/data/qb.ts` – Framepoint ranges/products/options, pricing, seed data; `src/data/store.tsx` – demo state (sessionStorage).
- Not copied on purpose: Framepoint's own Marketing › Video packages, Training Academy and live chat (Tommy Trinder's own services).

## Drawing
Framepoint look: mitred frames, sashes and beads; dark navy glass; the open tab shows its layer on the drawing (openers, profile, finish, glass, glazing, hardware, extras). Supplier details are drawn (sash horns, vents, Comp Door knocker/letterplate, door style picture).

## Design system (do not drift)
- Font: Sora (400–700). Plain CSS tokens in `src/styles/app.css` + `src/styles/builder.css`.
- Colours: primary `#00c7a1`, primary-dark `#0b6e5c`, deep `#0b1f1b`, tint `#ebf7f3`, page `#f6f8f7`, border `#e3e9e7`, text `#0f1414` / `#3a4a4a` / `#6b7a78`, ok `#1f9d5b`, warn `#e0a100`, error `#d64545` (use red sparingly).
- Calm, simple, jargon-free wording (users are 60+). Real property photos where they help.
- Tailwind utilities are available, but Tailwind's base reset is intentionally not loaded.

## Demo sign-in
Any email and password · security code **482193** (3 wrong codes locks the account).

## Code quality
- Use double quotes for strings containing apostrophes, or escape them.
- Keep JSX balanced; pages export components used in `App.tsx`.

# Jadeite Systems · Quote Builder (Figma Make)

Working design of **Jadeite's own quote builder** for Jadeite Glazing (windows, doors, bifolds, orangeries) — every Framepoint feature and flow, built on the Jadeite platform design (same look as the Office Admin, Sales, Surveyor, Installer, Customer, System Admin and Director portals). The design must stay Jadeite's, not Framepoint's.
React 19 + Vite + TypeScript, running inside Figma Make.

Three roles: **Admin** (everything, including Settings), **Manager** (sees everyone's quotes and customers, archives customers, team reports), **User** (salesperson: designs and sends own quotes). Demo people: Tom Fletcher (Admin), James Whitfield (Manager), Mike Harris (User, default), James Brook, Emma Clarke. Switch in the profile menu or on the sign-in screen. Demo "today" is Friday 16 Oct 2026.

## Development server
A Vite dev server is already running on `$PORT` (default 8443). Changes hot-reload in the preview.

## Structure
- `src/main.tsx` – entry: HashRouter → StoreProvider → ToastProvider → App. Imports Sora, `src/index.css`, `src/styles/app.css`, `src/styles/builder.css`.
- `src/App.tsx` – routes. Full screen: login, welcome (3 steps), customer signing page `/sign/:id`, add item `/quotes/:qid/add`, designer `/quotes/:qid/item/:iid`, preview `/quotes/:id/preview`, visualiser `/quotes/:qid/visualiser/:mid`. In the layout: Home, Quotes, quote page, Customers, customer page, Website leads, Supplier orders (+ order page), Reports, Website designer, My profile, Help and guides, Settings (Admin only).
- `src/components/Layout.tsx` – sidebar, header (⌘K search, role tag, notifications, profile menu: switch demo person, tour, reset demo data, sign out), footer.
- `src/components/Drawing.tsx` – the window/door drawing (SVG in mm; outside and inside view, sizes, opening lines, pane letters).
- `src/components/Modals.tsx` – customer, new quote, new item, extras shop item, custom item. `src/components/Makeover.tsx` – photo makeover view. `src/components/bits.tsx` – status tag, confirm, quote steps, number input, option grid.
- `src/pages/Designer.tsx` – draw once (drag a box, draw lines to split, quick shapes, typed sizes, door layouts), then 9 steps: Sizes and panes, Which panes open, Frame, Colours, Glass, Glazing bars, Handles and hardware, Extras, Check and price. Live price, outside/inside, copy colours to other items, copy, delete, item prev/next.
- `src/pages/QuotePage.tsx` – quote page: Items (qty, prices, one total, VAT, adjustment, discount within the user's limit, margin), Customer and site, Notes (+ private), Payment, Documents and signing, Visualiser, History.
- `src/pages/Preview.tsx` – the quote document, surveyor's report, email, quote link, download/print (these finish/lock the quote), and the customer signing page.
- `src/pages/Visualiser.tsx`, `Lists.tsx` (Home, Quotes, Customers), `Sales.tsx` (Website leads, Supplier orders, Reports, Website designer), `Account.tsx` (My profile, Help, Settings), `Auth.tsx`.
- `src/data/qb.ts` – products, suppliers, options, pricing, seed customers/quotes/leads/orders; `src/data/shape.ts` – pane splitting and sizes; `src/data/store.tsx` – demo state (sessionStorage; "Reset demo data" clears it).
- `public/images` – property photos and the Jadeite logo (relative paths like `images/house.jpg`).

## Quote flow (matches Framepoint, Jadeite design)
New quote → choose or add customer → pick a product (or extras / custom item) → draw it once → set panes, openers, frame, colours, glass, bars, hardware, extras → price (supplier cost + markup + job type fitting, rounded) → more items → Preview → Finish (email, link, download or print locks it; changes only as a new version) → customer opens the link and signs online, or Signed on paper → Start the supplier orders (one per supplier: New → Ready to send → Sent → Accepted) . Copy = new version. Archive / bring back. Website leads → Turn it into a quote. Pricing request for items the supplier must price.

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

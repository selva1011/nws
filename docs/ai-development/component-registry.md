# Component registry

Updated **2026-11-19** (white showroom catalogue); motion entries added **2026-12-30** from source, not yet verified by any check. Direct imports, flat shared components, no barrel files or shared state provider (MotionProvider carries animation configuration only). [Design system](design-system.md) owns CSS primitives; [Data flow](data-flow.md) owns behavior; [Motion](motion.md) owns animation.

| Component | Props | Boundary / consumers | Contract |
|---|---|---|---|
| [Header](../../components/Header.tsx) | None | Client; root only | Sticky white navigation (72px; 88px from lg), text brand link ("Node Workspace Solutions home"), nested-route current state marked by a rolling office chair (lg+), separate Seating and Contact cards on hover (lg+; also opened by the small drawn chevron buttons, closed by Escape), full-screen menu below lg with the same content in expandable rows, Escape focus recovery, enquiry CTA (sm+; standard `.button-primary`) |
| [NavPanel](../../components/NavPanels.tsx) | `{ panel: 'seating' \| 'contact'; layout: 'card' \| 'menu'; onNavigate }` | Rendered only by Header | Product-photo tiles for the seating categories (photos from `public/product-display/`) and links for the contact methods. Its categories are a hand-kept copy of `CATEGORIES`; update both together |
| [Footer](../../components/Footer.tsx) | None | Server; root only | Compact navy footer band (`.tone-navy`) with a yellow top rule, one-line heading with an enquiry button on phones only (`sm:hidden`; the header carries that action from sm up), text brand link, inline category navigation, phone/email |
| [SeatingShowcase](../../components/SeatingShowcase.tsx) | `{ className?: string }` (set the height) | Client; services hero | Three seating cutouts take turns every 3s; pause/play button visible only on keyboard focus; starts paused under reduced motion |
| [ShowroomSection](../../components/ShowroomSection.tsx) | `{ layout?: 'form' \| 'photo'; children }`; named export `ShowroomPanel` `{ children }` | Server-safe; contact, quote, services hero | Blue `.tone-azure` section with the drawn yellow sweep; `ShowroomPanel` is the white island around a form |
| [ProductCard](../../components/ProductCard.tsx) | `{ product: typeof PRODUCTS[number]; sizes?: string }` | Server-safe; home, catalogue, related products | Whole-tile link (`id="p-<slug>"`, `data-product`): framed display photo on a 4:5 bottom-aligned stage, title, reserved reveal line (verified style or "View details"), image ViewTransition. Hover/focus never changes layout; comparison checkboxes belong to catalogue, outside card links |
| [SeatFinder](../../components/SeatFinder.tsx) | None | Client; home | Four workspace choices, local selected state, category suggestions and accessible update; gliding selection pill and chairs that drift and fade out and in; text slots keep a constant height; on phones the stage sits between choices and text ([Motion → Seat finder switch](motion.md#seat-finder-switch)); all four photos stay rendered, one visible |
| [ContactForm](../../components/ContactForm.tsx) | `{ mode?: 'contact' \| 'quote'; models?: string[] }` | Client; contact and quote | Native labeled fields; Send on WhatsApp, or prepare/review local draft; WhatsApp and mailto links; clipboard feedback and selectable fallback. Does not call API or claim delivery |
| [PhoneNumber](../../components/PhoneNumber.tsx) | `{ phone: string }` | Server-safe; contact, quote, product detail, footer, header Contact menu | Number with a drawn Indian flag in front (decorative, hidden from screen readers; scales with the text). Use it wherever a phone number is shown |
| [WhatsAppButton](../../components/WhatsAppButton.tsx) | None; named exports `WhatsAppIcon`, `WhatsAppGlyph` | Client; root layout only (icons: ContactForm, NavPanels, product detail) | Floating link to the sales WhatsApp chat on every page except `/contact` and `/quote`, which have their own; icon only below sm; sits under the header and mobile menu. Links and numbers come from [contact-details.ts](../../components/contact-details.ts) |
| [CatalogueView](../../app/products/CatalogueView.tsx) | `{ active: string }` | Hook-free; products Suspense fallback ("All") and CatalogueBrowser | "Seating" heading, model count, category link selector (`aria-current`), grouped `.catalogue-grid` sections |
| [CatalogueBrowser](../../app/products/CatalogueBrowser.tsx) | None | Page-local client; products Suspense | Reads `type`/`category` with useSearchParams, renders CatalogueView, records the catalogue href in sessionStorage when a tile is opened, scrolls `#p-<slug>` into view on full loads |
| [ProductGallery](../../app/products/[slug]/ProductGallery.tsx) | `{ slug: string; name: string; images: { src, display, alt, label }[] }` | Detail-local client | Up to three verified photos on the stage; with more than one: thumbnails, arrow/Home/End keys and touch swipe. Zoom toggle, ViewTransition; one photo per product today |
| [BackToCatalogue](../../app/products/[slug]/BackToCatalogue.tsx) | `{ slug: string; category: string }` | Detail-local client | Link to the stored catalogue filter (when it contains the product) or the product category, anchored on `#p-<slug>` |
| [MotionProvider](../../components/MotionProvider.tsx) | `{ children }` | Client; root layout only, around the skip link, Header, main and Footer | `LazyMotion` (strict, engine loaded by dynamic import) and `MotionConfig reducedMotion="user"`; starts the motion runtime, plays the page entrance when the first path segment changes on a client navigation, renders ScrollProgress. Never render a second one; [Motion](motion.md#provider) |
| [Tilt](../../components/Tilt.tsx) | `{ children; className?: string; max?: number }` (`max` in degrees, default 18) | Client; inside a positioned, clipping photo stage. Where it is used: [Motion map](motion.md#motion-map) | Turns a product photo towards the pointer in 3D on springs. Listens on the nearest `data-tilt-root` ancestor, else its parent. Mouse and pen only, a fixed turn on keyboard focus, off under reduced motion. A partial tilt of one photo, not a 360° spin (K30) |
| [Parallax](../../components/Parallax.tsx) | `{ children; className?: string; distance?: number; zoom?: number }` (defaults 72px, 1.08) | Client; replaces the frame `div` around a hero photo. Where it is used: [Motion map](motion.md#motion-map) | Photo layer drifts down and zooms as the frame scrolls away. The frame must be positioned, clip and have a height; the photo uses next/image `fill`. Still under reduced motion |
| [ScrollProgress](../../components/ScrollProgress.tsx) | None | Client; rendered by MotionProvider only | Decorative 4px reading-progress bar (`.scroll-progress`, `aria-hidden`, no pointer events) |
| [AppLoader](../../components/AppLoader.tsx) | None | Server; root layout only, first in `<body>` | Launch loader: inline SVG seating mark that assembles and a curtain that lifts, pure CSS ([module](../../components/AppLoader.module.css)); once per browser session; see [Motion → Launch loader](motion.md#launch-loader) |

Motion on Header, Footer, ProductCard, SeatFinder, ContactForm and the pages (`data-reveal`, `data-lift`, `Tilt`, `Parallax`, `.intro-rise`) is listed per area in the [Motion map](motion.md#motion-map) and is not repeated in the contracts above.

## Motion modules

Plain TypeScript modules in `components/`, not components. Contract and values: [Motion](motion.md).

| Module | Exports | Contract |
|---|---|---|
| [motion-runtime.ts](../../components/motion-runtime.ts) | `startMotionRuntime(): () => void`, `playPageEnter()` | DOM engine behind `data-reveal`, `data-reveal-delay`, `data-lift`, `data-press` and the automatic button/chip springs. Called only by MotionProvider. Starting twice is safe; it does nothing where IntersectionObserver, MutationObserver, `matchMedia` or Web Animations are missing (jsdom unit tests) |
| [motion-presets.ts](../../components/motion-presets.ts) | `EASE_STANDARD`, `EASE_EMPHASIZED`, `DURATION`, `STAGGER`, `SPRING_PRESS`, `SPRING_TILT`, `SPRING_SCROLL`, `GESTURE`, `TILT` | Single source for JavaScript timing and amounts; values in [Motion tokens](motion.md#tokens). Change a value here, never inline in a component |
| [motion-features.ts](../../components/motion-features.ts) | default export `domAnimation` | Animation engine for `m` components. Imported only through MotionProvider's dynamic `import()` so it stays a separate chunk; do not import it statically |

## Retained unmounted components

| Component | Constraint before reuse |
|---|---|
| [ImageCarousel](../../components/ImageCarousel.tsx) | Optional images; missing default/fallback files and one existing raw-img lint warning. Supply real assets and test before mounting |
| [Experience](../../components/Experience.tsx) | Contains unverified business stats. Do not mount without confirming content |

`components/ScrollReveal.tsx` and `components/PageTransition.tsx` were deleted on 2026-12-30 (never mounted); the motion runtime replaces both. Do not recreate them.

Buttons/fields/chips/FAQ rows are native markup with shared CSS classes, not a generic component framework. There is no modal, toast, tooltip or third-party table system. Use only the necessary interaction for the requested feature.

# Decision Log

Records intentional documentation/architecture decisions. Older entries below are preserved as inherited records: their dates, rationale and approver claims were not independently re-established in the 2026-11-07 audit. Current implementation is verified in the linked reference documents; do not infer history from source alone.

**Format:** Add new entries at the top (most recent first).

---

## 2026-12-30 — No arrow characters, one contact, no white past the end of the page

| Field | Value |
|---|---|
| **Status** | Implemented |
| **Problem** | `→`, `↗` and similar were typed characters, and phones drew them as emoji. Scrolling past the end of a page on a phone showed the white canvas under the navy footer. |
| **Decision** | (1) Remove every arrow character, including the home card's yellow arrow tile and the gallery's previous/next buttons; thumbnails, swipe and keys still change photos. The drawn SVG chevron in the desktop navigation stays. (2) Lokesh is the only contact, without a role line. (3) `<html>` gets the footer navy and `overscroll-behavior-y: none`. |
| **Alternatives considered** | Drawn SVG arrows: not used, the client asked for no arrows. |
| **Consequences** | Pull-to-refresh is off in browsers that tie it to overscroll. The home card link is brand blue so it still reads as a link. |
| **Affected areas** | `app/globals.css`, `components/contact-details.ts`, header, footer, contact, home, product pages, unmounted `ImageCarousel.tsx`, docs |
| **Approver** | User request on 2026-12-30 |

---

## 2026-12-30 — Real contact numbers and WhatsApp enquiries

| Field | Value |
|---|---|
| **Status** | Implemented; verification pending (no lint, type-check, build, tests or browser check run) |
| **Problem** | The site showed a placeholder phone number, and enquiries could only be emailed or copied by the visitor. |
| **Decision** | Phone numbers come from one module, `components/contact-details.ts`. A floating WhatsApp link on every page, a WhatsApp button on product pages and "Send on WhatsApp" in the enquiry form all open the same chat with the message typed in. |
| **Alternatives considered** | Sending from the server (email or the WhatsApp Business API): not built, it needs a provider account and a choice of channel from the owner. |
| **Consequences** | The visitor presses send; the site stores nothing and cannot confirm receipt. An automatic reply is set in the WhatsApp Business app, not in this code. |
| **Affected areas** | `components/contact-details.ts`, `WhatsAppButton.tsx`, `ContactForm.tsx`, `Footer.tsx`, `NavPanels.tsx`, root layout, contact, quote, home and product pages |
| **Approver** | User request on 2026-12-30 |

---

## 2026-12-30 — Header navigation without a box; an office chair marks the item in use

| Field | Value |
|---|---|
| **Status** | Implemented; Header lint, type-check, header unit tests and a desktop Chrome check done; build, full unit suite and e2e not run |
| **Problem** | The client found the pale-blue box around Seating, Workspace services and Contact unattractive and wanted a distinctive selected state. |
| **Decision** | The track, the white current-page block and the blue highlight are removed. Items are plain text; a small line-drawn office chair stands on the header's bottom line under the current page and rolls to the item pointed at or focused. The menu cards are unchanged. |
| **Alternatives considered** | A sliding underline or dot: rejected as generic. |
| **Consequences** | Supersedes the navigation track and highlight in the entry below. The chair is decorative; the current page is also shown by blue semibold text and `aria-current`. On pages outside the navigation it appears only while an item is pointed at or focused. |
| **Affected areas** | `components/Header.tsx`, [Design system](design-system.md), [Motion](motion.md), [Component registry](component-registry.md) |
| **Approver** | User request on 2026-12-30 |

---

## 2026-12-30 — One rectangular button shape; footer enquiry button on phones only

| Field | Value |
|---|---|
| **Status** | Implemented; verification pending (no lint, type-check, build, tests or browser check run) |
| **Problem** | The header redesign introduced pill and circular buttons while the rest of the site uses 8px rectangles. The footer's "Let's plan your seating" button also repeated the "Plan your seating" button already visible in the sticky header on larger screens. |
| **Decision** | (1) Every button uses the established 8px-radius rectangle: the header CTA is the unmodified `.button-primary`, and the navigation track and highlight, menu button, contact icon tiles, gallery arrows and zoom label, slideshow control and home card arrow follow. (2) The footer button is `sm:hidden`: it shows only below 640px, exactly where the header has no visible enquiry button. |
| **Alternatives considered** | Making all buttons pills to match the header: rejected, the client asked to keep the existing rectangular style. Hiding the footer button from lg: rejected, the header button is already visible from sm. |
| **Consequences** | New buttons must not override the shared radius; the rule is in [Design system](design-system.md#type-and-composition). |
| **Affected areas** | `components/Header.tsx`, `Footer.tsx`, `NavPanels.tsx`, `SeatingShowcase.tsx`, unmounted `ImageCarousel.tsx`, `app/page.tsx`, `app/products/[slug]/ProductGallery.tsx` |
| **Approver** | User request on 2026-12-30 |

---

## 2026-12-30 — Launch loader, stronger motion and a choreographed seat finder switch

| Field | Value |
|---|---|
| **Status** | Implemented; verification pending (no lint, type-check, build, tests or browser check run) |
| **Problem** | After the first motion pass the client found the animation too faint, the seat finder's switch ordinary, and wanted a branded loading moment when the site is first opened. |
| **Decision** | (1) A launch loader, `components/AppLoader.tsx`: an original seating mark in brand blue and yellow that assembles in CSS and lifts like a curtain; shown once per browser session, timed by `--loader-hold` / `--loader-exit`. (2) Stronger values throughout: travel distances, spring landings (`SPRING_REVEAL`), tilt up to 28°, larger hover and press, doubled hero parallax. On the first load, on-screen `data-reveal` blocks travel in as the loader lifts. (3) The seat finder switch is choreographed in `components/SeatFinder.tsx`: gliding selection pill, chair swivel out and in, floor pulse, sliding text. Details in [Motion](motion.md). |
| **Alternatives considered** | A JavaScript-driven loader that waits for hydration or window load: rejected, it can hang on a slow or failed script; the CSS timeline cannot. Showing the loader on every full load: rejected as repetitive; once per session. `AnimatePresence` for the seat finder: rejected, it delays the new content and leaves exiting content mounted when the engine has not loaded (and in unit tests). |
| **Reasoning** | The loader covers the page rather than hiding it, so content, assistive technology and interaction are unaffected, and it gives first-load entrances a moment to start unseen. First-load entrances and click swaps never fade text, so nothing is caught half transparent. |
| **Consequences** | Every fresh browser session (including each e2e test) shows the loader for about 2.2s; clicks pass through it. `suppressHydrationWarning` is now on `<html>` because the inline session script sets `data-intro` before hydration. Three more product photos load with the seat finder. The seat finder's resting stage has a new soft yellow floor disc. |
| **Affected areas** | `app/layout.tsx`, `app/globals.css`, `components/AppLoader.tsx`, `components/AppLoader.module.css`, `components/SeatFinder.tsx`, `components/motion-runtime.ts`, `components/motion-presets.ts`, `components/Parallax.tsx`, [Motion](motion.md), [Component registry](component-registry.md) |
| **Approver** | User request on 2026-12-30: make motion more noticeable, give the seat finder a more advanced switch with the photo changing, and add a seating-icon loader in blue and yellow for the initial load |

---

## 2026-12-30 — Motion through an attribute-driven runtime and small `m` components (supersedes staged adoption)

| Field | Value |
|---|---|
| **Status** | Implemented; verification pending (see Consequences) |
| **Problem** | The site was to gain animation throughout with the already-installed `motion` package: scroll reveals, hover and press feedback, page entrances and products that turn on hover (goals as recorded in [Motion](motion.md#goals)). The usual pattern, wrapping each section in an animated Client Component with `initial` / `whileInView`, conflicts with server-rendered pages and with the test suites. |
| **Decision** | Adopt Motion in three layers. (1) A DOM runtime, `components/motion-runtime.ts`, started once by `MotionProvider` in the root layout; pages and components opt in with `data-reveal`, `data-lift` and `data-press`. (2) Small `m` Client Components only where motion values are needed: `Tilt`, `Parallax`, `ScrollProgress`. (3) CSS-only first-paint entrances (`.intro-rise`, `.intro-settle`). `LazyMotion strict` loads the engine through a dynamic import. The unused `ScrollReveal` and `PageTransition` components were deleted. [Motion](motion.md) is the canonical contract and replaces the staged-adoption guidance formerly in the Design system. |
| **Alternatives considered** | (1) Wrap sections in animated Client Components (`motion.div` with `initial` / `whileInView`): rejected; it needs a client boundary around every animated section and renders the hidden starting state into the server HTML, so content is invisible until JavaScript runs. (2) A true 360° product rotation: not possible with the current catalogue, which has one photograph per product (see Consequences). |
| **Reasoning** | No hidden server HTML: the runtime hides an element only if it is below the fold when the runtime registers it. Server Components are preserved: a page adds an attribute, not `"use client"`. The engine is code-split behind `LazyMotion`. The tests stay valid: no wrapper between `<main>` and sections, no transform on catalogue tiles, no fade on click-swapped content, and the runtime does nothing in jsdom. |
| **Consequences** | The hover "rotation" is a 3D tilt of a single photo (up to 18° by default), not an all-round view; a true 360° needs spin photography of each product, and the upgrade path is in [Motion](motion.md#tilt--product-rotation-on-hover). `LazyMotion strict` makes the full `motion.*` components throw; use `m`. New motion must follow [Rules that keep the tests valid](motion.md#rules-that-keep-the-tests-valid). The CSS button press scale now applies only before the runtime starts (`html:not([data-motion])`). **Lint, type-check, build, unit and e2e checks were not run for this change, and no browser check was made; they are owed by a separate verification pass.** |
| **Affected areas** | `app/layout.tsx`, `app/globals.css` (Motion block), new `components/MotionProvider.tsx`, `motion-runtime.ts`, `motion-presets.ts`, `motion-features.ts`, `Tilt.tsx`, `Parallax.tsx`, `ScrollProgress.tsx`; deleted `components/ScrollReveal.tsx` and `PageTransition.tsx`; pages and `Header.tsx`, `Footer.tsx`, `ProductCard.tsx`, `SeatFinder.tsx`, `ContactForm.tsx` as listed in the [Motion map](motion.md#motion-map); docs |
| **Approver** | User request on 2026-12-30: use Framer Motion across the application for scroll, hover and click, rotate a product when it is hovered, and document it |

---

## 2026-12-30 — Blue, yellow and white palette measured from client reference images (supersedes charcoal and yellow)

| Field | Value |
|---|---|
| **Status** | Implemented; verification pending (see Consequences) |
| **Problem** | The client rejected the black/charcoal + yellow look of the 2026-11-19 showroom and supplied three reference images. The site had to become white by default with blue and yellow used throughout; the request covers colour and the three images, not layout, copy or behaviour. |
| **Decision** | Take every blue and yellow as a pixel measurement from the three images (dominant-colour clustering of blue-hue and yellow-hue pixels plus point samples). Define them as `--palette-*` primitives and build the existing role tokens from them: navy ink text, brand blue `#0167D3` for links, small accents, outlines, selection and focus, yellow `#FED304` as the primary-action fill and as decoration. Add tone-scope classes (`.tone-brand`, `.tone-navy`, `.tone-azure`, `.tone-light`) that re-scope the role tokens inside a section, and display the three client images in place of `nws-hero.png`. Follow-up the same day, also at the client's request: the home page's intro headline, paragraph, "Explore seating" button and "Help me choose" link were removed so the showroom picture fills the first screen edge to edge (the `h1` is kept visually hidden), and the footer was compacted (one-line call to action, inline link groups, tighter spacing). |
| **Alternatives considered** | (1) Keep one flat token set and restyle each band by hand: rejected; every component inside a band would need overrides. (2) Use the images' dominant mid blues `#247BC6` / `#0285EC` as the brand blue: rejected; 4.45:1 and 3.77:1 with white fail AA for small text. |
| **Reasoning** | Role names stay stable, so components keep their classes and a tone class restyles a whole band, shared utilities included. `#0167D3` is the most vivid measured blue that still passes AA with white in both directions (5.41:1). |
| **Consequences** | `--color-gold` is removed (its uses are now `--color-brand`) and charcoal fills are removed. Yellow may be decoration on white (never text, an icon or a control's only outline, at 1.44:1) and an accent on the deep-blue and navy bands. A product photo stage inside a band must carry `.tone-light`. `nws-hero.png` stays on disk but is no longer displayed; the three reference images are illustrative and must not be described as NWS products or a delivered project. **Lint, type-check, build, unit and e2e checks were not run as part of this change, and no browser check was made; they are owed by a separate verification pass.** The contrast figures in [Design system](design-system.md) are calculated from token values, not measured in a browser. |
| **Affected areas** | `app/globals.css`, `app/layout.tsx`, home, products, product detail and services pages, `ProductGallery.tsx`, `components/Header.tsx`, `Footer.tsx`, `SeatFinder.tsx`, `ContactForm.tsx`, token names in unmounted `Experience.tsx` and `ImageCarousel.tsx`, `public/images/` (three added files), docs |
| **Approver** | User authorization on 2026-12-30, relaying the client's request |

---

## 2026-11-19 — Automated testing stack

| Field | Value |
|---|---|
| **Status** | Implemented |
| **Problem** | The user asked to install modern testing environments, run them and report issues. Only lint/typecheck/build and manual browser checks existed. |
| **Decision** | Follow the installed Next.js 16.3 testing guides: Vitest 5 + React Testing Library + jsdom for unit/component tests (`tests/unit`), Playwright 1.65 for E2E against a production build on port 3100 across Chromium, Firefox, WebKit, Pixel 7 and iPhone 15 (`tests/e2e`), and @axe-core/playwright for WCAG 2.2 AA scans. Scripts: `test`, `test:watch`, `test:coverage`, `test:e2e`. Confirmed product bugs are encoded as expected failures (`it.fails` / `test.fail`) referencing known-issue IDs; the intermittent K29 is `test.fixme`. |
| **Alternatives considered** | Jest (the Next guide lists it, but Vitest is faster and needs no Babel setup); Cypress (single-engine by default; Playwright covers WebKit/Firefox and mobile emulation); `vite-tsconfig-paths` (removed: Vite resolves tsconfig paths natively); `--legacy-peer-deps` (rejected: raised `@types/node` to ^24 to match the Node 24 runtime instead). |
| **Consequences** | `@types/node` 20 → 24; npm dedupe bumped 8 transitive packages (e.g. postcss 8.5.26 → 8.5.33). Unit tests stub React `ViewTransition` (only Next's bundled React exports it). Async Server Component pages are covered by E2E, not Vitest. E2E needs the Playwright browser binaries locally. No CI was added. |
| **Affected areas** | `package.json`, `package-lock.json`, `vitest.config.mts`, `playwright.config.ts`, `tests/`, `.gitignore`, `eslint.config.mjs`, docs |
| **Approver** | User request in the 2026-11-19 session |

---

## 2026-11-19 — White seating showroom catalogue (supersedes the dark theme)

| Field | Value |
|---|---|
| **Status** | Implemented |
| **Problem** | The user replaced the dark direction with a white showroom and supplied a reference screenshot for catalogue density, base alignment, white space and category grouping. The previous catalogue (search, sort, grid/table, eight per page, three-model comparison) did not match. |
| **Decision** | White/charcoal/yellow tokens (same role names, new values plus gold/selected/focus). Rebuild `/products` as a shallow hero + grouped grid with a link-based URL category selector; fixed column counts (2→8) shared by every section. Whole-tile links with a reserved hover/focus reveal of the verified catalogue style. Framed display copies of every photo (`public/product-display/`, generated by `scripts/frame-product-photos.swift`) so chair bases align; originals untouched. Detail page gains a back-to-catalogue link, gallery swipe/arrows/buttons for multi-photo products, Call with the phone number and a spec table showing only present fields. |
| **Alternatives considered** | (1) Per-image CSS framing from stored bounding boxes: rejected; more runtime complexity and larger image requests for the same result. (2) Keep comparison/search/sort: removed as part of "replace the browsing UX"; the quote route still accepts up to three slugs if a shortlist returns. (3) `history.back()` for the detail back link: rejected; unreliable when the previous entry is not the catalogue. A normal link to the stored filter plus a tile anchor is predictable, and browser Back still restores scroll. (4) White photo stage: rejected; tiles would lose a consistent stage shape on the white canvas. |
| **Reasoning** | Matches the requested density and alignment with real assets and verified data only; keeps the URL as the single source of filter state. |
| **Consequences** | New or replaced photos need the framing script re-run. Hover detail shows "View details" for models without a distinguishing verified style. The two Flip Training Chairs display as "Flip Training Chair (With Pad/Without Pad)". Catalogue meta descriptions and one home FAQ no longer mention comparison. |
| **Affected areas** | `app/globals.css`, `app/layout.tsx`, `app/products/*` (new `CatalogueView.tsx`, `[slug]/BackToCatalogue.tsx`), `components/ProductCard.tsx`, `Header.tsx`, `Footer.tsx`, `SeatFinder.tsx`, home/about/quote/services/contact form styling, `public/product-display/`, `scripts/frame-product-photos.swift`, docs |
| **Approver** | User request in the 2026-11-19 session |

---

## 2026-11-19 — Dark theme with yellow accents; logo artwork removed (superseded the same day)

| Field | Value |
|---|---|
| **Status** | Implemented |
| **Problem** | The user requested a bold dark theme with distinct yellow accents across the public site, removal of the NWS logo artwork, and matching documentation. |
| **Decision** | Replace the plum/lavender tokens with role-based dark tokens (page/surface/raised, text/muted, accent/hover/link, control/border/error, image surface). Render the brand name as a text link in header and footer; drop the logo URL from Organization JSON-LD. Present all product photos unmodified on a white image surface. Reserve yellow for actions, links, focus and selection, with non-colour cues for every state. |
| **Alternatives considered** | (1) Keep old token names with new values — rejected; names like `light-base` would describe dark colours. (2) Multiply-blend photos onto dark or tinted stages — rejected; the photos have opaque white backgrounds and mostly black chairs, so blending hides chairs or shifts colour. (3) Yellow fill for selected chips/pages — rejected so a yellow fill always means a primary action. (4) Delete `public/logo.png` or replace the favicon — not requested; the favicon and social image do not use the logo. |
| **Reasoning** | Role names keep future use self-explanatory; the white image surface is the only way to keep the supplied photos true to colour and readable on a near-black page. |
| **Consequences** | Components must use the new token names. Product imagery must stay on `--color-image-surface`. A yellow outline means "selected"; hover uses grey outlines. Native controls follow `color-scheme: dark`. |
| **Affected areas** | `app/globals.css`, `app/layout.tsx`, all public pages, `components/Header.tsx`, `Footer.tsx`, `ProductCard.tsx`, `SeatFinder.tsx`, `ContactForm.tsx`, token names in unmounted `Experience.tsx`; docs per [Design system](design-system.md) |
| **Approver** | User request in the 2026-11-19 session |

---

## 2026-11-18 — Seating-focused UI and enquiry redesign

The user requested a complete redesign of the current VS Code repository and documentation, preserving the brand name/product imagery while replacing colours and UX. The implementation uses a plum/lavender furniture-catalogue direction, new layouts across all public pages, a work-setting finder, sorting and up-to-three-model comparison. [Design system](design-system.md) owns the visual contract; previous design entries below are historical.

The existing forms could not deliver enquiries. The new shared form prepares an email with review, mailto and copy/select fallback, using the existing repository email. It does not report receipt or silently map new fields into the logging-only API. That endpoint remains unchanged and public. Contact ownership and automatic delivery are still unresolved business/integration dependencies.

Company/services became Server Components after removing navigation/hover handlers. Quote became a request-rendered server shell to validate selected model slugs. No dependency, config, route, image file or hosting change was introduced. No fabricated product angles or certification/warranty promises were added. [Testing](testing-and-validation.md) records successful build checks and the browser-access limitation.

---

## 2026-11-07 — Searchable catalogue and static product details

The user authorized a modern UI, clearer product information, three-image galleries, calling and search discoverability. Home/catalogue/detail content now uses server components with focused client controls. Product records moved into one local catalogue module because home cards, listings, detail metadata and sitemap need the same identifiers. No service/data fetching layer or new package was added.

Native IntersectionObserver/Web Animations provides scroll motion with reduced-motion handling. Each gallery supports three real photos but currently has only one supplied asset; missing photos are labeled, not synthesized. Unknown product facts and existing contact ownership remain explicitly unverified. Metadata describes known content without fabricated offers/reviews. This is a local repository update; no deployment was requested or performed.

---

## 2026-11-07 — Consolidate the repository intelligence layer

| Field | Value |
|---|---|
| **Status** | Implemented for this documentation task |
| **Context** | The user requested an evidence-based, progressive AI knowledge system without runtime changes. Existing docs contained useful guidance but stale catalogue/lint/robots claims and conflicting authority/check-order rules. |
| **Decision** | Retain `docs/ai-development/` as the canonical location; shorten root AGENTS; keep CLAUDE as a pointer; add focused route/component/data/design/performance/security/issue references. Merge product overview into AI context and UI quality into existing frontend guidance. |
| **Rationale** | Preserve useful existing navigation and history, reduce duplicate facts, and let future agents load only the relevant topic. |
| **Tradeoffs** | More small topic files to maintain; no duplicate uppercase taxonomy or per-feature documents until feature complexity warrants them. |
| **Scope** | Markdown only; managed Next.js block preserved; no application behavior, dependencies or tooling changed. |
| **References** | [Bootstrap](../../AGENTS.md), [AI context](ai-context.md), [Repository map](repository-map.md), [audit](testing-and-validation.md) |

---

## 2026-10-09 — AI-Development Foundation Established

| Field | Value |
|---|---|
| **Status** | Accepted |
| **Problem** | The repository had no agent instructions beyond the auto-generated Next.js notice in `AGENTS.md`, a `CLAUDE.md` with only `@AGENTS.md`, and a default create-next-app README. Future AI-assisted changes had no project-specific guardrails. |
| **Decision** | Create `docs/ai-development/` documentation suite and extend `AGENTS.md` with project-specific instructions, without modifying any application source code. |
| **Alternatives considered** | (1) Single large AGENTS.md only — rejected because it would become too long to be useful. (2) Nested AGENTS.md per directory — rejected because `app/` and `components/` follow the same conventions and do not need different rules. |
| **Reasoning** | The `docs/ai-development/` structure allows AGENTS.md to stay concise while linking to deeper reference material. Nested instruction files were not needed because both source directories share the same stack, styling approach, and conventions. |
| **Consequences** | Future agents must read `AGENTS.md` and the relevant `docs/ai-development/` file before making changes. The auto-generated Next.js block in `AGENTS.md` must be preserved on all future edits. |
| **Affected areas** | `AGENTS.md`, `CLAUDE.md`, `docs/ai-development/` (new directory) |
| **Approver** | Selvaganapathi (repository owner) |

---

## 2026-10-09 — Modern Navbar Redesign & Direct Phone Call Integration

| Field | Value |
|---|---|
| **Status** | Accepted |
| **Problem** | The navigation bar used an older, plain design without active page states or direct call access, and mobile users needed an animated, accessible way to quickly call sales/inquiries. |
| **Decision** | Modernised `Header.tsx` with glassmorphic styling, pill navigation with active route detection (`usePathname`), smooth harmonic phone ring & pulse animations, a smooth morphing hamburger icon, and direct `tel:` links opening the user's phone app. |
| **Alternatives considered** | (1) Floating call widget only — rejected in favour of sticky header integration to avoid overlapping page content. (2) Heavy vibration animation — adjusted to a smooth, elegant harmonic ring and soft pulse. |
| **Reasoning** | Keeps the UI sleek, modern, and high-converting while seamlessly triggering native phone dialers on mobile devices. |
| **Affected areas** | `components/Header.tsx`, `app/globals.css` |
| **Approver** | Selvaganapathi (repository owner) |

---

<!-- Add new entries above this line, most recent first -->

---

## Template for Future Entries

```markdown
## YYYY-MM-DD — [Decision title]

| Field | Value |
|---|---|
| **Status** | Proposed / Accepted / Superseded |
| **Problem** | [What problem or question prompted this decision] |
| **Decision** | [What was decided] |
| **Alternatives considered** | [What else was considered and why it was rejected] |
| **Reasoning** | [Why this option was chosen] |
| **Consequences** | [What changes as a result; what new constraints exist] |
| **Affected areas** | [Files, directories, or systems affected] |
| **Approver** | [Who approved] |
```

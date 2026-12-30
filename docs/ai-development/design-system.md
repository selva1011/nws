# NWS design system

Implemented for the user-authorized blue, yellow and white palette on **2026-12-30**, requested by the client. It supersedes the 2026-11-19 charcoal-and-yellow white showroom, which like that day's dark theme, the 2026-11-18 plum/lavender palette and the earlier cyan/navy UI must not be restored. Only colour and three scene images changed; layout, type scale, grids, product-photo framing and the tile, gallery and view-transition motion carry over from the 2026-11-19 showroom catalogue. The site-wide motion system added on 2026-12-30 is owned by [Motion](motion.md). The logo artwork stays removed; the brand name is rendered as text. [Frontend guidance](frontend-guidelines.md) owns quality requirements; [Testing](testing-and-validation.md) records what was verified, and its latest snapshot (2026-11-19) predates this palette.

## Visual direction

A white showroom where real chair photography does the work, with blue and yellow used throughout. Navy-ink type on a white canvas, pale blue-white photo stages and pale-blue surface bands; brand blue for links, small accents, outlines, the selected category and focus; yellow for primary actions and small decoration. Solid blue bands (the home seating finder, the `/products` and `/services` heroes, the `/contact` and `/quote` pages and the footer) carry white text, and on the deep-blue and navy bands yellow becomes the accent colour. The catalogue opens with a slim header and a wide, shallow hero, then "Seating", a compact category selector and dense, precisely aligned groups of chairs. Avoid colours outside the palette, badges, statistics and unverified product claims. Do not type arrow characters (`→`, `↗`, `‹`…): phones draw some of them as emoji. `<html>` carries the footer navy and `overscroll-behavior-y: none`, so no white shows past the end of a page; `body` paints the white canvas.

## Tokens

Canonical definitions: [globals.css](../../app/globals.css). Colours are defined in two tiers: `--palette-*` primitives, then the role tokens built from them. Use the role tokens through Tailwind arbitrary values, for example `bg-[var(--color-surface)]`; do not hard-code hex values or use `--palette-*` primitives in components. The sticky header and the gallery's zoom label keep their existing translucent `bg-white/95` fill.

### Palette primitives

Every blue and yellow is a pixel measurement from one of the client's three pictures; the image numbers are defined under [Reference images](#reference-images).

| Primitive | Value | Measured from |
|---|---|---|
| `--palette-white` | `#FFFFFF` | Plain white; no sample recorded |
| `--palette-ink` | `#031C35` | Image 2, dominant navy (23% of its blue pixels) |
| `--palette-slate` | `#223F60` | Image 2, lit navy |
| `--palette-steel` | `#3B79B0` | Image 2, lightest navy |
| `--palette-navy` | `#062C61` | Image 1, darkest blue |
| `--palette-blue-deep` | `#024C96` | Image 1, lower-right sweep |
| `--palette-blue-strong` | `#0C5CA7` | Image 1, upper-right band (12.5%) |
| `--palette-blue` | `#0167D3` | Image 3, deep field (14.5%); the brand blue |
| `--palette-blue-mid` | `#247BC6` | Image 1, dominant wall (23.5%) |
| `--palette-blue-bright` | `#0285EC` | Image 3, dominant field (23.2%) |
| `--palette-sky` | `#A2CAEF` | Image 1, floor |
| `--palette-sky-light` | `#C3E1F9` | Image 1, glass |
| `--palette-line` | `#CDDEF2` | Image 3, soft highlight |
| `--palette-mist` | `#E5EEF9` | Image 3, palest highlight |
| `--palette-frost` | `#F2F5FA` | Image 1, palest highlight |
| `--palette-yellow` | `#FED304` | Image 1, dominant yellow (64% of its yellow pixels) |
| `--palette-yellow-deep` | `#FEC903` | Image 1, lower swoosh |

`#0167D3` is the brand blue because it is the most vivid measured blue that still passes AA with white in both directions (5.41:1). The images' dominant mid blues, `#247BC6` and `#0285EC`, fail AA for small text with white (4.45:1 and 3.77:1), so they are used only for band hairlines and raised fills.

### Role tokens

Defaults on the white canvas; a [tone scope](#tone-scopes) re-maps them inside a blue band.

| Role | Token | Value |
|---|---|---|
| Main canvas | `--color-page` | `#FFFFFF` |
| Bands, form panels | `--color-surface` | `#E5EEF9` (mist) |
| Secondary fill | `--color-raised` | `#CDDEF2` (line) |
| Product photo stage | `--color-image-surface` | `#F2F5FA` (frost) |
| Headings, product names, body emphasis | `--color-text` | `#031C35` (ink) |
| Supporting text | `--color-text-muted` | `#223F60` (slate) |
| Placeholder | `--color-placeholder` | `#3B79B0` (steel) |
| Blue accent: text links, eyebrows, FAQ +/−, secondary-button outline and text, current nav item, header brand name | `--color-brand` | `#0167D3` (blue) |
| Blue hover | `--color-brand-hover` | `#024C96` (blue-deep) |
| Text on a blue fill | `--color-on-brand` | `#FFFFFF` |
| Primary action fill / hover; decoration | `--color-accent` / `--color-accent-hover` | `#FED304` / `#FEC903` |
| Text on yellow | `--color-on-accent` | `#031C35` |
| Selected fill / text on it | `--color-selected` / `--color-on-selected` | `#0167D3` / `#FFFFFF` |
| Keyboard focus outline | `--color-focus` | `#0167D3` |
| Decorative dividers | `--color-border` | `#CDDEF2` |
| Control outlines (chips, fields) | `--color-control` | `#3B79B0` |
| Form error outline | `--color-error` | `#B42318` (unchanged; not sampled) |
| Sticky header height | `--header-height` | `72px`; `88px` from lg |

`--color-gold` no longer exists: its uses are now `--color-brand`. The charcoal fills are gone: selection uses `--color-selected`, which is blue on white.

The root declares `color-scheme: light`; the layout exports `themeColor: #ffffff`. `html` has `scroll-padding-top` of header height + 16px so hash targets clear the sticky header.

### Tone scopes

A tone class on a section sets its `background` and `color` and re-scopes the role tokens for everything inside it, so the shared utilities and every token-based child adapt without per-component overrides.

| Class | Canvas | Used on |
|---|---|---|
| `.tone-brand` | Deep blue `#024C96` | Feature bands: the home seating finder |
| `.tone-navy` | Navy `#062C61` | The footer |
| `.tone-azure` | Vivid blue `#0167D3` | Photo heroes (the `/products` hero) and the showroom sections (`/contact`, `/quote`, the `/services` hero); white text only |
| `.tone-light` | White | A white island inside a band; restores the default roles (the seating-finder arch photo stage, the `/contact` and `/quote` form panels) |

Inside a band `--color-page` is the band colour and `--color-surface` a neighbouring blue. `--color-text` is white and `--color-text-muted` sky-light `#C3E1F9` (white in azure). `--color-brand` and `--color-focus` are yellow (white in azure). `--color-selected` is yellow with ink text, so the step numbers on the quote page are yellow discs with ink numerals. `--color-control` and `--color-placeholder` are sky `#A2CAEF`, and `--color-border` is a lighter blue hairline.

- A band takes the tone class in place of `bg-[var(--color-surface)]` and its hairline border; do not add both. The footer's 4px yellow top rule is decoration, not a hairline.
- A product photo stage inside a band must carry `.tone-light`: photos are multiplied onto their stage, so the stage has to be light.
- On `.tone-brand` and `.tone-navy` yellow is a valid text and accent colour. On `.tone-azure` sky and yellow fall below 4.5:1, so supporting text, the accent role and the focus outline are white.

### Contrast (calculated from token values, WCAG 2.x)

| Pair | Ratio |
|---|---|
| Ink text on white / surface / stage | 17.19 / 14.68 / 15.73 |
| Supporting text on white / surface / stage | 10.78 / 9.20 / 9.87 |
| Blue (links, eyebrow, outline, focus) on white / surface / stage | 5.41 / 4.62 / 4.95 |
| White on blue (selected category, open menu button, azure section text) | 5.41 |
| Ink on yellow / hover yellow | 11.90 / 11.11 |
| Control outline and placeholder on white / surface | 4.62 / 3.94 |
| Error on white / surface | 6.57 / 5.61 |
| Yellow on white (decoration only) | 1.44 |
| `.tone-brand`: white / supporting / yellow / control / hairline on deep blue | 8.48 / 6.24 / 5.87 / 4.94 / 1.91 |
| `.tone-navy`: white / supporting / yellow / control / hairline on navy | 13.63 / 10.03 / 9.43 / 7.94 / 2.02 |
| `.tone-azure`: white / yellow on vivid blue | 5.41 / 3.74 |

Yellow on white is 1.44:1, so on the white canvas yellow is never text, an icon or a control's only outline. There it is the primary-button fill with ink text, or decoration that carries no meaning: the tick before every eyebrow, the footer's top rule and `::selection`. On `.tone-brand` and `.tone-navy` yellow is also the accent and selected colour; on `.tone-azure` it is 3.74:1, so text and accents there are white. Fields have a page-colour fill, so placeholder text sits on white (4.62:1), not on the surface tint. Decorative dividers and band hairlines are intentionally faint and must not be the only boundary of a control.

## State language

| State | Treatment |
|---|---|
| Category selector | Bordered 6px-radius links; hover: blue border + surface fill; current (`aria-current="page"`): blue fill, white semibold text |
| Finder choices (`aria-pressed`) | Same chip style on the deep-blue band (white text, sky outline; hover: yellow border); pressed = yellow fill, ink semibold text |
| Header / drawer current page | Desktop: semibold brand blue text with a 28px line-drawn office chair (blue frame, yellow seat) standing under it on the header's bottom line; the item pointed at or focused turns brand blue and the chair rolls to it. No track, block or box behind the items. Mobile menu: yellow on the deep-blue menu. `aria-current="page"` in both. No underline |
| Text links | Semibold in brand blue, no underline; deeper blue on hover. On the deep-blue and navy bands: yellow text, white on hover. Underlines were removed on 2026-12-30 at the client's request; the one exception is a link inside a running sentence ("Ask our team" on the product page), which keeps its underline so it does not rely on colour alone |
| Primary button | Yellow fill, ink text in every tone; hover/active deeper yellow. Press scale .98 in CSS only until the motion runtime starts; after that a spring hover lift and press (both button classes, see [Motion](#motion)) |
| Secondary button | White fill, 1px blue border, blue text; hover surface fill. On a band: band-colour fill, white border and text |
| Keyboard focus | 2px blue outline, 3px offset (2px on fields) everywhere; yellow on the deep-blue and navy bands, white on the azure hero |
| Product tile hover (fine pointer only) / focus-visible | Photo lifts 3px over 180ms; reveal line fades in; name turns blue on hover |
| Gallery thumbnail selected | Blue 2px frame + ✓ badge |
| Mobile menu open | Button turns from blue with white text to yellow with ink text, reads "Close" and shows two inward corners |
| Invalid field | Error-red outline after interaction (`:user-invalid`) plus the browser's message |
| Selected models in enquiry | Surface panel with a blue left rule |

## Product photography

The 32 originals are JPEGs on opaque white with very different baked-in margins (the chair fills 45–98% of the frame height; bottom margins range 0–23%). Fitting them directly into identical tiles gave mismatched sizes and floating bases.

- [scripts/frame-product-photos.swift](../../scripts/frame-product-photos.swift) (macOS, not part of the build) crops each photo to its non-white content box plus a 1.5% margin at native resolution, without resampling, recolouring or rotating, and writes it under the same name to `public/product-display/`. Originals in `public/products images/` are untouched and still feed metadata/JSON-LD. Re-run after adding or replacing a photo.
- Display surfaces use `.product-stage` (`#F2F5FA`, a pale blue-white) with `mix-blend-mode: multiply`, so the photos' white backgrounds take the stage tone. Dark chairs, light-grey/white chairs (ZOOM HB, OSLO HB, METRO SOFA) and chrome legs were checked as discernible on the earlier `#F4F4F4` grey stage; that check has not been repeated on the blue-white stage. An element that creates its own blend group (opacity/transform layers in the gallery) must carry the stage background itself, and a stage inside a blue band must carry `.tone-light` (see [Tone scopes](#tone-scopes)).
- Tiles: 4:5 stage, `object-fit: contain`, `object-position: center bottom`, padding 10% top/sides and 8% bottom, so every base sits on one baseline. Tall executive chairs fill the height; wide sofas fill the width and still sit on the baseline (checked together with a training chair; the catalogue has no stool).
- The seating-finder arch sits in the deep-blue `.tone-brand` band, so it carries `.tone-light` and a white stage: the photo still multiplies onto a light surface and the arch shape reads against the blue.
- Known source limit: "Visitor 3 Seater Sofa" is a 307×207 original and looks soft when enlarged.

## Reference images

The palette was sampled on 2026-12-30 from three pictures supplied by the client: dominant-colour clustering of each image's blue-hue and yellow-hue pixels, plus point samples. The [palette primitives](#palette-primitives) table records the image each value came from.

| Image | File | Size | Shows | Displayed on |
|---|---|---|---|---|
| 1 | [showroom-hero.png](../../public/images/showroom-hero.png) | 1672×941 | A large mesh task chair on a white plinth at left, four smaller chairs at right, blue wall, yellow swoosh | Home hero, site and home Open Graph image |
| 2 | [lounge-collection.png](../../public/images/lounge-collection.png) | 1774×887 | Five upholstered chairs (grey, blue, yellow, charcoal, tan) on a lit dark-navy stage | Home "Big plans" card |
| 3 | [task-chair-banner.png](../../public/images/task-chair-banner.png) | 1774×887 | One mesh task chair at the far right, flat vivid blue field at left, yellow wave bottom-right | `/products` hero |

A fourth picture, [office-sofas-showroom.jpg](../../public/images/office-sofas-showroom.jpg) (1920×1080), is not a client reference: [scripts/compose-showroom-image.mjs](../../scripts/compose-showroom-image.mjs) cuts the three catalogue sofa models (Visitor 3 Seater Sky Sofa, METRO SOFA, Visitor 3 Seater Sofa) out of their white studio photos and places them on a drawn blue wall, yellow sweep and white plinths in the palette above. It shows real NWS models, unlike the three reference pictures, and is no longer displayed: the `/services` hero now shows three transparent cutouts of catalogue photos (`public/images/seating-cutouts/`, generated by [scripts/cut-out-seating.mjs](../../scripts/cut-out-seating.mjs)) in [SeatingShowcase](../../components/SeatingShowcase.tsx). To compose another scene, edit the `scene` object in the script (photo files, sizes, positions, plinths) and re-run it.

The files are the client's pictures, copied unmodified. They are illustrative only: alt text describes the picture plainly, and nothing on the site may call the chairs in them NWS products or the scenes a delivered NWS project. `public/images/nws-hero.png`, the workspace photo they replace, is kept on disk but no longer displayed.

The home page opens with the picture alone: a full-bleed hero that fills the first screen below the sticky header (`h-[calc(100svh-var(--header-height))]`, minimum 420px), with no visible headline, paragraph or button. The page's `h1` is visually hidden (`sr-only`) so assistive technology and search engines still get a top-level heading. Portrait screens crop sideways onto the large chair (`object-[20%_50%]`); landscape screens centre the picture. The info card sits below the picture on small screens and over its bottom-right corner at lg, aligned to the page container.

`/contact`, `/quote` and the `/services` hero share a drawn backdrop based on images 1 and 3, [ShowroomSection](../../components/ShowroomSection.tsx): a deep-to-bright blue gradient with darker blue curves and a yellow sweep, all from role tokens. Keep the yellow and the lighter blues away from the white text: right of the text column when the content is side by side, below the text when it is stacked. `layout="photo"` (services) switches to two columns at md and moves the sweep further right for its wider text column.

Contact person (Lokesh, no role line): the name is always bold in `--color-brand` (blue on white, yellow on the navy footer and the mobile menu). On `/contact` the person and the email address are rows of one compact white `.tone-light` panel (name 20px, 22px from sm) with WhatsApp and Call buttons on the right; keep it modest beside the page heading and the form.

## Catalogue layout

- **Hero** (`/products`): full-bleed, shallow (188px phone, 240px sm, 300px md, 340px lg), a `.tone-azure` section with a white heading and paragraph. The photo (`task-chair-banner.png`) is anchored to the right edge: the right 66% from md up, capped at 860px; full width on phones up to a 420px cap (540px from sm), cropped `object-[100%_45%]` / `md:object-[100%_60%]` so the chair stays whole. `.catalogue-hero-fade` fades the azure canvas out over the photo so the heading sits on flat blue: below md the canvas stays solid across the first 55% of the photo box (the text ends there and the chair starts at about 57%), from md up it ramps out over the first 46%. One-line introduction; the image is decorative (`alt=""`).
- **Selector**: "Seating" heading, a polite model count, and the category links wrapping in one or two rows.
- **Groups**: All shows every category under an h3 with its count and a hairline; a category shows only its group. 40–64px between groups; 28px between rows; 16px columns (20px at xl).
- **Grid** (`.catalogue-grid`): fixed column counts so every section shares the same tracks: 2 (< 480px), 3 (480), 4 (640), 5 (768), 6 (1024), 8 (1280+). Measured tile widths: 169px at 390, 131px at 768, 149px at 1024, 147.5px at 1440. Short groups fill slots from the left and never stretch.
- **Tile** (`ProductCard`, `.product-tile`): one link per product (`id="p-<slug>"`), stage, name directly below (13px semibold, wraps with `overflow-wrap: anywhere`), then a reveal line that is always laid out (opacity only) so hover never moves neighbours. Reveal text is the verified catalogue style when it adds information ("High Back", "Medium Back", "Mesh Chair"), otherwise "View details", followed by a blue →. Hover rules apply only under `(hover: hover) and (pointer: fine)`; touch taps navigate immediately. Focus-visible shows the same lift and reveal. Reduced motion removes the lift.
- **Detail page**: back link + breadcrumb; gallery (square stage) beside category link, model name, style, Enquire (primary) and Call (secondary), a two-cell verified-features list and description. Phones stack the gallery first with the name and actions directly after. Then a specification table and "More …" related models on the catalogue grid.

## Type and composition

- System stack: `Avenir Next`, Avenir, `Segoe UI`, sans-serif; no font download.
- `.display-title`: 44–88px, weight 600, 1.02 line height, -.06em tracking (marketing pages). Catalogue hero h1: 26–56px semibold.
- `.section-title`: 30–50px, weight 500. `.copy`: 16px, 1.8 line height, 60ch, supporting colour. `.eyebrow`: 13px/600 in the brand colour (blue on white, yellow on the deep-blue and navy bands, white on the azure hero), after a small decorative yellow tick.
- `.site-container`: max 1320px, 24px gutters (18px under 640px). `.section-space`: 56–104px.
- Header: sticky white row (72px; 88px from lg) with hairline, blue text brand link, centred plain-text nav with no box around it (lg+; an office chair on the bottom line marks the item in use), the standard primary button "Plan your seating ↗" (sm+, pinned right) and menu button (< lg). The bar never expands: hovering Seating or Contact opens a separate rounded white card (Seating: a product photo per category; Contact: email and phone), 12px below it and centred on the link. Below lg a blue 48px button (8px radius) with a line-drawn office chair and "Menu" (yellow with ink, two inward corners and "Close" while open; no hamburger, dots or cross icon) opens a full-screen deep-blue menu (`.tone-brand`) under the bar, with large rows; tapping Seating or Contact unfolds its photo tiles or contact links in place, and the yellow call to action stays at the bottom. Footer: compact navy band (`.tone-navy`) with a 4px yellow top rule: a one-line heading, on phones followed by the "Let’s plan your seating" button (hidden from sm up, where the sticky header already shows the same action), then brand, category links (two columns) and stacked contact details, then the copyright row. The three groups sit side by side from lg up; from sm to lg the brand takes its own row. Each link keeps a 28px-high target.
- Buttons/fields: 8px radius, 48px minimum height. **One button shape everywhere:** every button, including the header, menu, gallery and other icon-only controls and the icon tiles that act as button-like cues, is a small-radius rectangle (`rounded-lg` where no shared class applies). Use `.button-primary` / `.button-secondary` without overriding radius, height or padding; no pill or circular buttons. `rounded-full` is only for things that are not buttons (step numbers, the selected-thumbnail ✓ badge, drawn icon strokes). Chips: 6px radius, 40px. Tiles: 8px stage radius. Gallery: 16px.

## Brand

Header and footer show **Node Workspace Solutions** as a text link to `/` named "Node Workspace Solutions home". No logo image is rendered and the Organization JSON-LD has no `logo`. The favicon is the default framework icon; the social image is the showroom reference picture (`public/images/showroom-hero.png`, see [Reference images](#reference-images)).

## Interaction utilities

`.button-primary`, `.button-secondary`, `.text-link`, `.field`, `.field-label`, `.filter-chip`, `.product-stage`, `.catalogue-grid`, `.product-tile` (+ `.tile-stage`, `.tile-photo`, `.tile-name`, `.tile-reveal`), `.faq-row` and `.catalogue-hero-fade` are the shared CSS contracts in Tailwind's components layer, alongside the [tone-scope](#tone-scopes) classes. Tailwind handles page layout, spacing and breakpoints. Do not add another styling framework.

### Motion

[Motion](motion.md) owns animation since 2026-12-30: the attribute-driven runtime (`data-reveal`, `data-lift`, `data-press`), the `Tilt`, `Parallax` and `ScrollProgress` components, the first-paint classes (`.intro-rise`, `.intro-settle`) and the JavaScript timing tokens. It replaces the staged-adoption guidance that stood here. Add or change motion from that document; it is implemented but not yet verified.

The CSS facts that belong to this contract:

- **Tokens** in `:root`: `--motion-control` 160ms (colour and border changes on links, buttons, fields, chips and FAQ summaries), `--motion-content` 180ms (tile lift and reveal), `--motion-section` 420ms (`.intro-rise`), `--ease-standard` `cubic-bezier(0.2, 0.8, 0.2, 1)`, `--ease-emphasized` `cubic-bezier(0.22, 1, 0.36, 1)` and `--tilt-perspective` 720px. The two eases mirror `EASE_STANDARD` and `EASE_EMPHASIZED` in [motion-presets.ts](../../components/motion-presets.ts).
- **Product tile hover/focus** (unchanged): the photo lifts 3px and the reveal line fades in over 180ms. Do not change `.tile-photo` or `.tile-reveal`; the e2e suite asserts their exact values.
- **View transition** (unchanged): the React ViewTransition between the tile photo and the gallery runs for 280ms on `--ease-emphasized`; browsers without view transitions navigate normally. The gallery's own zoom and photo cross-fade (200ms) are Tailwind transitions in ProductGallery.
- **Button press**: the CSS `scale(0.98)` on `:active` now applies only under `html:not([data-motion])`, that is before the runtime starts or where it cannot run. Once the runtime sets `data-motion` on `<html>`, its springs own the button transform, so do not add another CSS transform to `.button-primary` / `.button-secondary`.
- **Reduced motion**: the stylesheet collapses animation and transition durations, removes the tile lift, forces `.tilt-layer` and `.parallax-layer` to `transform: none` and zeroes view-transition animations. The JavaScript side is described in [Motion](motion.md#accessibility).

## Reference research

The user-supplied showroom screenshot set the target for catalogue density, base alignment, white space and category grouping; no assets, names or branding were copied from it. The 2026-12-30 palette comes from the client's three [reference images](#reference-images), which are displayed on the site. [Herman Miller office seating](https://www.hermanmiller.com/products/seating/office-chairs/) and [Steelcase office chairs](https://www.steelcase.com/products/office-chairs/) informed earlier category-first exploration.

Reviewed [Anthropic frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) for intentional composition and [Vercel agent-skills](https://github.com/vercel-labs/agent-skills) for frontend quality. No skill package, runtime dependency or external asset was installed.

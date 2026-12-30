# Motion

How animation works on the NWS site, where each page uses it, and the rules to follow when adding more. Motion is built on the `motion` package (the current name of Framer Motion; `motion/react` is its React API).

> **Verification status (2026-12-30):** implemented without running lint, type-check, build, unit tests, e2e or a browser check. Treat every behaviour described here as intended until the verification pass records results in [Testing](testing-and-validation.md).

## Goals

1. The site should feel alive: content arrives as you scroll, products turn towards the pointer, buttons and cards answer a hover or press with a spring.
2. Motion must never cost content: the server-rendered HTML is complete and visible, so search engines, visitors without JavaScript and the first paint all get the full page.
3. Motion must never cost speed: Server Components stay Server Components, the engine behind `m` components is code-split, and JavaScript animates only `opacity` and `transform`.
4. Visitors who ask for reduced motion get a still site.

## The three layers

| Layer | What it does | Where it lives | Runs when |
|---|---|---|---|
| **Launch loader** | A seating mark assembles, then a curtain lifts to reveal the page | [AppLoader](../../components/AppLoader.tsx) + its CSS module | First load in a browser session; pure CSS |
| **CSS first paint** | Hero text rises, hero photo settles | `.intro-rise`, `.intro-settle` in [globals.css](../../app/globals.css) | As the loader lifts (or from the first frame when there is no loader), no JavaScript |
| **Motion runtime** | Scroll reveals, entrances for content added later, page entrance, hover lift and press springs | [motion-runtime.ts](../../components/motion-runtime.ts), started by [MotionProvider](../../components/MotionProvider.tsx) | After hydration; pages opt in with `data-*` attributes |
| **Motion components** | Product tilt, hero parallax, scroll progress bar | [Tilt](../../components/Tilt.tsx), [Parallax](../../components/Parallax.tsx), [ScrollProgress](../../components/ScrollProgress.tsx) | Client components using `m` + motion values |

Why a runtime with attributes instead of wrapping sections in `motion.div` with `initial`/`whileInView`: that pattern needs a Client Component around every animated section and renders the hidden starting state into the server HTML, so content is invisible until JavaScript runs. Here a page only adds an attribute; the runtime hides an element only if it is below the fold at that moment, then reveals it as it scrolls in.

### Provider

[MotionProvider](../../components/MotionProvider.tsx) is rendered once in [app/layout.tsx](../../app/layout.tsx) and wraps the skip link, header, main and footer.

- `LazyMotion` with `strict`: only `m` components are allowed (`import * as m from "motion/react-m"`). The full `motion.*` component throws inside it. The engine ([motion-features.ts](../../components/motion-features.ts), `domAnimation`) is loaded with a dynamic import after the first paint.
- `MotionConfig reducedMotion="user"`.
- Starts the runtime in an effect and stops it on unmount.
- Plays the page entrance (fade plus a 12px rise on `<main id="main-content">`) when a client navigation lands on a top-level page in a different section (for example Seating → Workspace services). Arriving on a product page, from the catalogue or the home page, is left to the existing shared-element view transition on the product photo. The entrance is internal to the runtime; there is no attribute for it.
- Renders `ScrollProgress`.

### Package entry points in use

| Import | Used for |
|---|---|
| `motion/react` | `LazyMotion`, `MotionConfig`, `domAnimation`, `useScroll`, `useSpring`, `useTransform`, `useReducedMotion` |
| `motion/react-m` | `m.div`, `m.span` (the small component, features supplied by `LazyMotion`) |
| `motion/mini` | `animate` — Web Animations API, runs off the main thread |
| `motion` | `spring` — spring easing for `animate` |

## Attribute contract (runtime)

Add these to any element, including in Server Components. They are inert without the runtime.

| Attribute | Effect |
|---|---|
| `data-reveal` or `data-reveal="up"` | Fade in while rising 72px and growing from 96%, landing on a spring with a small overshoot |
| `data-reveal="fade"` | Fade only. **Use this on anything whose position tests measure** (catalogue tiles) |
| `data-reveal="scale"` | Fade in while growing from 82%, on the spring |
| `data-reveal="left"` / `"right"` | Fade in from 64px to the left / right, on the spring |
| `data-reveal="slide"` | Rise 40px on the spring, **no fade**. Use for content a click swaps in (finder result, enquiry review, mobile menu) |
| `data-reveal-delay="120"` | Extra delay in milliseconds |
| `data-lift` or `data-lift="6"` | Spring lift on hover (default 10px, growing 2%) and a soft press. For whole-card links |
| `data-press` | Press spring only |

Automatic, no attribute needed: `.button-primary` and `.button-secondary` lift 4px and grow 4% on hover and compress to 93% on press, with a visible bounce; `.filter-chip` compresses on press; arrows inside buttons and text links step 6px forward on hover (CSS). Enter (and Space on buttons) gives the same press pulse.

How a reveal decides what to do:

| Element is… | On first load | Added after the visitor acts (navigation, filter, swap) |
|---|---|---|
| Below the fold | Hidden, revealed when it scrolls in | Same |
| On screen | Left exactly as rendered — or, when the launch loader is showing, travels into place **without a fade** as the loader lifts | Animates in at once |
| Above the viewport | Left as rendered | Left as rendered |

"After the visitor acts" means after the first click, key press or Back/Forward. Content that only streams in while the page is loading is treated as first load, so nothing on screen fades during load.

Elements revealed by scrolling in the same moment are staggered 100ms apart in reading order (top to bottom, then left to right), up to eight steps; elements added together after the visitor acts are staggered in document order. A reveal starts when 60% of a short element, or a slice equal to 14% of the viewport of a tall one, is on screen, so the last elements on a page always qualify; an element taller than four screens is revealed as soon as it appears.

`slide` has no fade, so a `slide` element below the fold is not hidden while it waits; it simply rises once when it scrolls in.

Rules:

- Put `data-reveal` on a wrapper that React does not style with `opacity` or `transform`; the runtime sets and then clears those inline.
- Do not combine `data-reveal` with `.intro-rise`, `data-lift`, `.button-*` or `Tilt` on the same element. Nest them instead.
- Do not put a transform variant on a `.product-tile` or its list item.

## Components

### Tilt — product rotation on hover

`<Tilt>` wraps a product photo inside its stage. It turns the photo towards the pointer in 3D (up to 28° left/right, 14° up/down) and zooms it 12%, on springs, so the piece swings round as the pointer crosses it and sways back to rest when the pointer leaves.

```tsx
<Link data-tilt-root className="product-tile" href="…">
  <span className="tile-stage product-stage block">
    <Tilt>
      <Image fill className="tile-photo" … />
    </Tilt>
  </span>
  …
</Link>
```

- It listens on the nearest ancestor with `data-tilt-root` (the whole tile, so hovering the name also turns the photo); without one it uses its parent.
- The parent stage must be positioned and clip (`relative`, `overflow-hidden`). The stylesheet gives any element that directly contains a `.tilt-layer` the viewing distance `--tilt-perspective`.
- The layer repaints the stage background (`background: inherit`), which keeps `mix-blend-mode: multiply` photos blending into the stage tone while transformed. Do not remove it.
- Mouse and pen only. Keyboard focus gives a fixed turn. Disabled under reduced motion.
- Props: `max` (degrees, default 28), `className`.

**What it cannot do.** The catalogue has one photograph per product. A flat photo can be turned part of the way and still read as the object turning; past roughly 25° it looks like a card, and the back of the piece does not exist. A true all-round rotation needs a spin set: 24–36 photographs of each product taken on a turntable at equal steps, same camera and lighting.

**Upgrade path to full 360°.** With spin sets in `public/product-spin/<slug>/01.jpg … 36.jpg`: add a `spin` frame count to the product in [catalogue.ts](../../app/products/catalogue.ts); add a `ProductSpin` client component that preloads the frames on first hover, maps pointer x (or a drag) to a frame index through `useSpring`, and draws the frame; render it in place of `Tilt` when `spin` is set. Nothing else in this document changes.

### Parallax — hero depth

`<Parallax className="…frame classes…">` replaces the frame `div` around a hero photo. The photo sits in a layer that drifts down (default 140px) and zooms (default 1.18) as the frame scrolls away. The frame needs `relative overflow-hidden` and a height; the photo uses `next/image` with `fill`. Props: `distance`, `zoom`, `className`.

### ScrollProgress

A 4px blue-to-yellow bar fixed to the top of the viewport that fills as the page scrolls. Decorative (`aria-hidden`, no pointer events). Rendered by the provider; do not render it elsewhere.

## CSS-only pieces

| Class / rule | Effect |
|---|---|
| `.intro-rise` | Rises 56px over 0.9s. Delay with `style={{ "--intro-delay": "120ms" }}`. Transform only. Waits for the launch loader when it is showing (`--intro-start`) |
| `.intro-settle` | Photo eases from 116% to 100% over 1.8s. The parent must clip. Waits for the loader in the same way |
| Arrows | `<span aria-hidden="true">` directly inside `.text-link`, `.button-primary` or `.button-secondary` steps 6px forward on hover |
| `.chip-glider`, `[data-glide]` | Gliding selection pill for a chip group (seat finder). `data-glide` is set by script only after the pill is positioned; until then the chip's own selected style shows |
| `.site-header` | Header gains a soft shadow over the first 160px of scroll (scroll-driven animation, where supported) |
| `.faq-row` | `<details>` rows open and close smoothly where `interpolate-size` is supported |
| `html[data-motion]` | Set by the runtime. Until then buttons keep their CSS press scale |
| Product tile hover | Unchanged: photo lifts 3px, detail line fades in ([design system](design-system.md)) |
| Product photo navigation | Unchanged: shared-element view transition between tile and product page |

## Seat finder switch

[SeatFinder](../../components/SeatFinder.tsx) ("Where will your next chair go?") choreographs its own switch with `animate` from `motion/mini`, in one layout effect that runs before paint. State still updates synchronously on click; the animation is layered on top and only when `motionAllowed()` is true.

| Part | What happens on a choice | Timing |
|---|---|---|
| Selection pill (`.chip-glider`) | Glides from the old chip to the new one, across rows if the chips wrap | spring 380 / 28 |
| Outgoing chair | Drifts 14% of the stage width towards the edge opposite the direction of travel, leaning 3°, and **fades out as soon as it moves** | 0.32s; hidden after 0.2s |
| Incoming chair | Drifts in the same short distance from the other side, fading in, and glides to rest upright | 0.75s after 120ms; solid after 0.32s |
| Floor disc | Shrinks as the old chair leaves, springs back as the new one lands | 0.8s |
| Title, paragraph | Rise their own height inside a clipping mask, staggered 80ms, **never faded** | 0.6s, emphasised ease |
| Links | Rise 24px, not clipped so focus rings stay whole | 0.6s, emphasised ease |

- **A moving chair must never be cut by the arch edge.** The earlier version rolled solid chairs the full width of the stage, so each was sliced where the white arch meets the blue band; the client found that awkward and asked for a chair to be hidden once it starts moving (2026-12-30). This replaces the previous "no fade" rule. Keep the travel short and the photo transparent at its far end.
- **Nothing below moves.** Each text slot (title, paragraph, links) also lays out all four options invisibly in the same grid cell, so it is always as tall as the longest at that width. The hidden options are drawn from `data-text` by CSS, so they are not in the page text.
- **Phones:** choices (two by two), then the stage (250px), then the text, so a tap and the chair it changes are on screen together. From 1024px the stage is the right-hand column.
- All four photos are rendered stacked in the stage; only the selected one is visible and exposed (the others are `invisible`, `aria-hidden`, empty alt). This is what lets two chairs be on screen during a switch without extra React state or `AnimatePresence`.
- The live region stays mounted, so screen readers still announce the new suggestion.
- A switch made while another is in flight carries on from where the photos are; nothing can be left stuck visible.
- Timings are local constants at the top of the component.

## Launch loader

[AppLoader](../../components/AppLoader.tsx) is a Server Component rendered first in `<body>` by [app/layout.tsx](../../app/layout.tsx). It draws the NWS seating mark — a side-view task chair on a showroom plinth, in brand blue with a yellow cushion and plinth glow — as inline SVG and assembles it part by part with CSS keyframes in [AppLoader.module.css](../../components/AppLoader.module.css): plinth, castors, base, gas lift, the seat-and-back sweep, armrest, then the cushion drops in. Assembly ends at 1.2s; the white panel holds until `--loader-hold` (1.5s) and then lifts like a curtain over `--loader-exit` (0.7s), ending `visibility: hidden`.

- **Pure CSS**, so it cannot get stuck waiting for JavaScript, and it is in the server HTML so it shows with the first frame.
- **Once per browser session.** A one-line inline script at the top of `<body>` sets `sessionStorage["nws:intro"]`; on later full loads it puts `data-intro="skip"` on `<html>`, which hides the loader and removes the wait from `.intro-rise` / `.intro-settle`. Client-side navigation never replays it.
- **Choreography.** `.intro-rise` and `.intro-settle` start 150ms into the lift (`--intro-start`). The runtime starts on-screen `data-reveal` elements at the same moment, travelling only (no fade), if it is running before the lift; if hydration is later than that, those elements are simply left as rendered.
- **It covers, it does not hide.** The page beneath is complete, visible to assistive technology and interactive (`pointer-events: none` on the overlay) the whole time.
- Do not set `--loader-hold` below about 1200ms (the lift would start mid-assembly) and keep it in milliseconds.
- Not rendered under `prefers-reduced-motion: reduce`.

## Tokens

[motion-presets.ts](../../components/motion-presets.ts) is the single source for JavaScript timing; the CSS variables in `globals.css` mirror the eases.

| Token | Value | Use |
|---|---|---|
| `EASE_EMPHASIZED` | `0.22, 1, 0.36, 1` | Reveals, entrances |
| `EASE_STANDARD` | `0.2, 0.8, 0.2, 1` | Small state changes |
| `SPRING_REVEAL` | stiffness 120, damping 14, mass 1 | Everything that travels into place: reveals, entrances, swaps |
| `DURATION.reveal` | 0.9s | Fade-only reveals (catalogue tiles) |
| `DURATION.page` | 0.6s | Page entrance |
| `DURATION.showcase` | 0.9s | Services hero slideshow |
| `DURATION.swap` | 0.5s | Eased click swaps |
| `STAGGER` | 100ms × up to 8 | Neighbours revealed together |
| `SPRING_PRESS` | stiffness 420, damping 18, mass 0.8 | Buttons, chips, cards |
| `SPRING_TILT` | stiffness 150, damping 12, mass 0.7 | Product tilt |
| `SPRING_SCROLL` | stiffness 160, damping 28 | Progress bar |
| `GESTURE` | lift 4px / 10px, hover scale 1.04 / 1.02, press 0.93 / 0.97 | Hover and press amounts (button / card) |
| `TILT` | 28°, scale 1.12 | Product tilt |
| `--tilt-perspective` | 600px | Viewing distance for tilt |
| `--loader-hold` | 1500ms | Launch loader covers the page until then. **Milliseconds only**: the runtime parses it |
| `--loader-exit` | 700ms | Length of the loader's curtain lift |

## Motion map

| Area | First paint | On scroll | On hover / press | On change |
|---|---|---|---|---|
| Every page | Launch loader on the first load of a session; on-screen `data-reveal` blocks travel in as it lifts | Progress bar; header shadow | Buttons lift, grow and press; chips press; arrows step forward | Page entrance between top-level sections |
| Header | — | Shadow | Buttons; an office chair rolls along the bottom line to the navigation item pointed at or focused, swivelling to face its direction of travel, and rolls back to the current page (`SPRING_MENU`, transform only); Seating and Contact cards spring in on hover (`AnimatePresence`), their tiles landing in turn | Mobile menu opens as a circle from its button; rows, tiles and the call to action spring up in turn (transform only, so text never fades); the button's word rolls from Menu to Close and its chair redraws itself as two inward corners (SVG path morph) |
| Footer | — | Call to action and columns slide up (`slide`: no fade, because a scan or reader can reach the footer straight after a click) | Button (phones only) | — |
| Home hero | Photo settles; card rises (250ms delay) | Photo parallax | — | — |
| Home "A seat for every setting" | — | Heading rises; each card's photo, title and label rise in turn | Cards lift; photos tilt | — |
| Home "Worth a closer look" | — | Heading rises; the row of four tiles fades in as one | Photos tilt (via `ProductCard`) | — |
| Home "Big plans" card | — | Card scales in | Button | — |
| Home FAQ | — | Heading and rows rise | Rows open smoothly | — |
| Seat finder | — | Eyebrow, heading and photo stage rise | Chips press; product photo tilts | See [Seat finder switch](#seat-finder-switch): the selection pill glides, the old chair drifts and fades out, the new one drifts and fades in, the floor disc pulses, the text rises behind a mask |
| Catalogue hero | Heading block rises; banner settles | — | — | — |
| Catalogue grid | — | Group headings rise; tiles fade in, staggered | Photo tilts; existing lift and detail line | Newly shown headings and tiles fade in after a filter change |
| Product page | — (stays still for the photo's view transition) | Specifications and related products reveal; related tiles fade | Related photos tilt; buttons | Product photo view transition (existing) |
| Services | Hero text rises; three seating cutouts take turns every 3s (0.9s slide and fade) | Second section's heading block and FAQ list rise | Buttons; FAQ rows open smoothly | — |
| About | Hero text rises; photo settles | — (single section) | Buttons | — |
| Contact | Hero text column rises | — | Buttons | — |
| Quote | Heading column rises (the form does not move) | — | Buttons | Enquiry review slides in (`slide`) |

## Accessibility

- **Reduced motion.** The runtime skips every reveal, entrance, lift and press when `prefers-reduced-motion: reduce` is set, and un-hides anything waiting if the setting changes. `Tilt` does not attach, `Parallax` and `ScrollProgress` stop easing, and the stylesheet forces `.tilt-layer` and `.parallax-layer` to `transform: none` and collapses CSS animation durations.
- **No content depends on motion.** Nothing is hidden in server HTML (the launch loader covers the page; it does not hide or remove anything). Text hidden while waiting for a scroll reveal stays in the accessibility tree.
- **Click-swapped content never fades** (`slide`), so text is not caught at partial opacity.
- **Focus.** Motion never moves focus or changes tab order. Focus rings are untouched.
- **Launch loader.** Decorative (`aria-hidden`, no text), never blocks the page (`pointer-events: none`), runs once per session, and is not rendered for visitors who prefer reduced motion.
- **One autoplaying element:** the services hero slideshow ([SeatingShowcase](../../components/SeatingShowcase.tsx)), which has a pause button (hidden at the client's request until it receives keyboard focus) and starts paused under reduced motion. Nothing else loops by itself and nothing flashes. Apart from that slideshow and the 2.2s launch loader, nothing moves for longer than 1.8s without the visitor acting.

## Performance

- JavaScript animates only `opacity` and `transform` (one exception: the seat finder's selection pill also animates its `width` and `height`, one small element); reveals and springs run on the Web Animations API. Two CSS exceptions: the header shadow (`box-shadow`, scroll-driven) and FAQ row height (`block-size`). JavaScript exceptions, all in the header and only in answer to the visitor: the mobile menu's opening circle (`clip-path`) and unfolding sections (`height`), and the menu button's icon (SVG path).
- The runtime uses one `IntersectionObserver`, one `MutationObserver` and one set of delegated pointer listeners for the whole site. Each `Tilt` adds its own pointer and focus listeners on its tile and three springs; `Parallax` and `ScrollProgress` each track scroll through `useScroll`.
- `will-change` is set for the length of a reveal and cleared after; inline styles are removed when an animation ends.
- Only the `m` engine (`domAnimation`) is a separate chunk loaded after first paint. The `m` component, the hooks, `animate` from `motion/mini`, `spring` and the runtime are part of the layout's client code on every route. The added size has not been measured.
- Largest Contentful Paint elements (hero photos, headings) are never hidden: first-paint entrances are transform-only.

## Rules that keep the tests valid

| Do not | Because |
|---|---|
| Add a wrapper between `<main>` and a page's sections | e2e uses `main > section` |
| Transform a `.product-tile`, its list item, or change `.tile-photo` / `.tile-reveal` CSS | e2e compares tile rectangles and asserts the exact hover transform and opacity |
| Put `.intro-rise` on product-page content above the fold | e2e measures those positions straight after load |
| Fade content that appears in place after a click (menu, review panel, finder result) | The accessibility scans run immediately after the click. Two accepted exceptions fade after a click: the page entrance and tiles shown by a catalogue filter change; no scan follows either today |
| Rely on the runtime or `LazyMotion` in a component's own logic | Unit tests render components without the provider; jsdom has no `IntersectionObserver` or Web Animations |
| Use `motion.div` (the full component) | `LazyMotion strict` throws |
| Wrap content in `AnimatePresence` with `mode="wait"` | It delays the new content; tests and visitors expect it at once |

## Recipes

Reveal a section's heading and cards:

```tsx
<div data-reveal>…heading…</div>
<ul className="grid …">
  {items.map((item) => (
    <li key={item.id} data-reveal>…</li>
  ))}
</ul>
```

A whole-card link that lifts, with a product photo that turns:

```tsx
<Link href="…" data-lift data-tilt-root className="group …">
  <span className="product-stage relative block overflow-hidden …">
    <Tilt><Image fill … /></Tilt>
  </span>
  …
</Link>
```

Content swapped by a click:

```tsx
<div key={selection} data-reveal="slide">…</div>
```

Hero heading and photo on first paint:

```tsx
<div className="intro-rise">…h1 and intro…</div>
<Image fill className="intro-settle object-cover" … />
```

## Removed

`components/ScrollReveal.tsx` and `components/PageTransition.tsx` (hand-rolled, never mounted) were deleted on 2026-12-30; the runtime replaces both.

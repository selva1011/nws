# Performance evidence and measurement

Source/build review **2026-11-18**; motion section added **2026-12-30** from source only. No Lighthouse, field telemetry, profiler or Core Web Vitals benchmark was run. Do not claim measured speed improvements.

## Implemented structure

- All page entries are Server Components. Quote renders per request because it resolves selected slugs from searchParams; the remaining marketing pages prerender, alongside 32 product details.
- Focused clients: Header, SeatFinder, CatalogueBrowser, ProductGallery and ContactForm, plus the root MotionProvider and the `Tilt` / `Parallax` leaves (see [Motion cost and rules](#motion-cost-and-rules)). Company/services no longer ship client navigation/hover handlers.
- Catalogue data contains 32 records; All renders every tile (prerendered in the static fallback). Category filtering is a URL change rendered locally; no data request is required.
- All mounted photos use next/image with sizes and stable frames. Tiles, gallery and home/finder/about images use framed copies in `public/product-display/` (3.7 MB, native resolution, JPEG q 0.85); originals stay for metadata. The header loads no image. Catalogue hero, home hero and detail leading images use preload. Additional product photos are not fabricated.
- System fonts have no download dependency. No icon/data-fetch packages or analytics were added. Since 2026-12-30 the `motion` animation package is in use and the root layout mounts one provider, MotionProvider (animation only, no shared state).
- ImageCarousel and Experience remain unmounted; ScrollReveal and PageTransition were deleted on 2026-12-30. Tile hover, the gallery and the product view transition are CSS/React-native; all other motion runs through the motion runtime and components. Both respect reduced motion.
- The default Turbopack build passed on 2026-11-19. It has not been run since the 2026-12-30 palette and motion changes. Build/start validation and browser limitations live in [Testing](testing-and-validation.md).

## Motion cost and rules

Added 2026-12-30 from source review. No build, bundle inspection, profiler or browser check has been run on the motion work, so nothing here is a measurement. [Motion](motion.md#performance) owns the detail.

What it costs:

- Every route loads client code for MotionProvider, the motion runtime and ScrollProgress (`motion/react`, `motion/react-m`, `motion/mini`, and `spring` from `motion`). Only the `domAnimation` engine is deferred: a separate chunk requested by a dynamic `import()` after hydration. Chunk sizes are not measured.
- The runtime keeps one IntersectionObserver, one MutationObserver (the whole `body` subtree) and one set of delegated pointer and key listeners for the site. Each `Tilt` adds its own pointer and focus listeners and three springs on top of that, one set per product photo. `Parallax` and ScrollProgress each follow scroll through `useScroll`.

Rules:

- Animate `opacity` and `transform` only. The two existing exceptions are CSS, feature-gated and not to be extended: the header shadow (`box-shadow`, scroll-driven) and FAQ rows (`block-size`).
- Use the one runtime and its attributes. Do not add another observer, scroll listener or per-element effect to reveal content.
- Keep the engine lazy: use `m` from `motion/react-m`, never `motion.*`, and never import `motion-features` statically.
- Never hide a Largest Contentful Paint candidate (hero photo, hero heading). First-paint entrances (`.intro-rise`, `.intro-settle`) are transform-only, and the runtime hides only elements that are below the fold when it registers them.
- Server HTML stays complete and visible, and pages stay Server Components.

## Measurement procedure

1. Use a production build and record route, viewport, device and commit. Do not use dev timing as a production baseline.
2. Inspect image transfer sizes, decode/layout costs, preload usefulness and LCP on home/products/detail.
3. Observe layout shifts during image arrival and catalogue Suspense hydration. Stable frames do not prove zero CLS.
4. Profile category switching, the All view (32 tiles), tile hover, gallery zoom/swipe, mobile menu and form draft preparation on representative hardware.
5. Verify reduced motion, touch targets and keyboard interactions alongside performance.
6. Inspect bundles with existing tooling before proposing dependencies or optimizations. Record methodology and repeated measurements.
7. For motion, record the root layout's client chunk and the engine chunk sizes, LCP on home/products with the runtime running, and scroll and hover smoothness on the All view (32 tiles, each with a tilting photo according to the [Motion map](motion.md#motion-map)).

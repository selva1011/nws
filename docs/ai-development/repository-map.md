# Repository map

Task → document → source. Paths are repository-relative below; open the affected implementation and its callers, not every file. [Bootstrap](../../AGENTS.md).

| Task / concept | Source files | Responsibility / related document |
|---|---|---|
| Shell, shared metadata, global styles | [app/layout.tsx](../../app/layout.tsx), [app/globals.css](../../app/globals.css) | Root HTML, the only Header/Footer/MotionProvider mounts, Tailwind import; [Architecture](architecture.md), [Design system](design-system.md) |
| Navigation, calls, mobile menu | [components/Header.tsx](../../components/Header.tsx) | `links`, `menuPath`, pathname styling, mobile Escape recovery; [Registry](component-registry.md) |
| Footer/contact text | [components/Footer.tsx](../../components/Footer.tsx) | Category navigation, call/email links, enquiry CTA |
| Home categories and CTAs | [app/page.tsx](../../app/page.tsx) | Server hero, five category anchors, SeatFinder and featured ProductCards; [Data flow](data-flow.md) |
| Catalogue/query/category groups | [app/products/page.tsx](../../app/products/page.tsx), [CatalogueView](../../app/products/CatalogueView.tsx), [CatalogueBrowser](../../app/products/CatalogueBrowser.tsx) | Hero, Suspense fallback, URL category, grouped grid, ProductCard tiles; [Data flow](data-flow.md) |
| Product details/gallery | [detail page](../../app/products/[slug]/page.tsx), [gallery](../../app/products/[slug]/ProductGallery.tsx), [back link](../../app/products/[slug]/BackToCatalogue.tsx), [catalogue](../../app/products/catalogue.ts) | Static details, metadata, image zoom, facts and product-to-quote link |
| Seating finder | [SeatFinder](../../components/SeatFinder.tsx) | Home work-setting selection → category suggestions |
| Animation / motion | [MotionProvider](../../components/MotionProvider.tsx), [motion-runtime.ts](../../components/motion-runtime.ts), [motion-presets.ts](../../components/motion-presets.ts), [motion-features.ts](../../components/motion-features.ts), [Tilt](../../components/Tilt.tsx), [Parallax](../../components/Parallax.tsx), [ScrollProgress](../../components/ScrollProgress.tsx), the Motion block in [app/globals.css](../../app/globals.css) | Root provider, attribute-driven runtime (`data-reveal`, `data-lift`, `data-press`), timing tokens, lazy engine, product tilt, hero parallax, progress bar. Added 2026-12-30, not yet verified; [Motion](motion.md) |
| Quote request | [app/quote/page.tsx](../../app/quote/page.tsx) | Server resolves models query; ContactForm prepares email draft |
| Contact submission | [app/contact/page.tsx](../../app/contact/page.tsx), [components/ContactForm.tsx](../../components/ContactForm.tsx), [app/api/contact/route.ts](../../app/api/contact/route.ts) | Page → form → local draft/mailto/copy; legacy endpoint has no UI caller; [Data flow](data-flow.md), [Security](security.md) |
| Service content/process | [app/services/page.tsx](../../app/services/page.tsx) | Hero with the seating slideshow, four native service disclosures, quote CTA |
| Secondary about page | [app/about/page.tsx](../../app/about/page.tsx) | Brand introduction linking to the collection; [Routes](routes-and-features.md) |
| Sitemap / robots investigation | [app/sitemap.ts](../../app/sitemap.ts), [app/robots.ts](../../app/robots.ts) | Production-domain sitemap and crawl rules; [Routes](routes-and-features.md) |
| Existing unused UI | [components/ImageCarousel.tsx](../../components/ImageCarousel.tsx), [components/Experience.tsx](../../components/Experience.tsx) | Check registry limitations before reuse. `ScrollReveal.tsx` and `PageTransition.tsx` were deleted on 2026-12-30 |
| Toolchain/scripts | [package.json](../../package.json), [package-lock.json](../../package-lock.json), [next.config.ts](../../next.config.ts), [tsconfig.json](../../tsconfig.json), [eslint.config.mjs](../../eslint.config.mjs), [postcss.config.mjs](../../postcss.config.mjs) | Approval rules in bootstrap; [Testing](testing-and-validation.md) |
| Automated tests | [tests/unit/](../../tests/unit/), [tests/e2e/](../../tests/e2e/), [vitest.config.mts](../../vitest.config.mts), [playwright.config.ts](../../playwright.config.ts) | Vitest + Testing Library (jsdom; `tests/unit/setup.tsx` stubs React `ViewTransition`), Playwright + axe against a production build on :3100; [Testing](testing-and-validation.md) |
| AI guidance | [AGENTS.md](../../AGENTS.md), [CLAUDE.md](../../CLAUDE.md), this directory | Canonical bootstrap, Claude pointer, task-specific references |

## Assets and placement

| Existing path | Contents / usage |
|---|---|
| [public/logo.png](../../public/logo.png) | Unreferenced since 2026-11-19 (header/footer/JSON-LD use the text brand name); original file kept |
| [public/products images/](<../../public/products images/>) | 32 original JPEGs; preserve filename case and spaces; used for metadata/JSON-LD and as the framing source |
| [public/product-display/](../../public/product-display/) | Framed display copies (same file names) used by tiles, gallery, home categories, finder and about; generated by [scripts/frame-product-photos.swift](../../scripts/frame-product-photos.swift) (macOS, run manually) |
| [public/images/showroom-hero.png](../../public/images/showroom-hero.png), [lounge-collection.png](../../public/images/lounge-collection.png), [task-chair-banner.png](../../public/images/task-chair-banner.png) | Client-supplied reference pictures (2026-12-30), illustrative only: home hero plus the site/home Open Graph image; home "Big plans" card; `/products` hero. Rules and palette sampling: [Design system](design-system.md#reference-images) |
| [public/images/office-sofas-showroom.jpg](../../public/images/office-sofas-showroom.jpg) | 1920×1080 showroom picture composed on 2026-12-30 from the three real sofa photos in `public/product-display/` on a drawn backdrop in the site palette; generated by [scripts/compose-showroom-image.mjs](../../scripts/compose-showroom-image.mjs) (`node scripts/compose-showroom-image.mjs`, not part of the build). Displayed as the `/services` page hero |
| [public/banner_1.jpg](../../public/banner_1.jpg), [banner_2.jpg](../../public/banner_2.jpg), [banner_3.jpg](../../public/banner_3.jpg), [public/images/nws-hero.png](../../public/images/nws-hero.png) | nws-hero.png (the earlier workspace photo) is kept on disk but no longer displayed since 2026-12-30; banners remain unused |
| [app/favicon.ico](../../app/favicon.ico) | Metadata favicon; still the default framework triangle, not an NWS mark |
| `public/*.svg` | Starter assets; no current app/components references |

New pages belong in `app/<route>/page.tsx`; reused components in flat `components/`; page-local helpers stay with their page; assets in `public/`. New routes, folder restructuring, data extraction, and environment variables require authorization under AGENTS.md. No `src/`, `lib/`, `hooks/` or `providers/` directory, proxy/middleware, or tracked CI/deployment configuration exists in this snapshot; do not send agents searching for them. The one provider is `components/MotionProvider.tsx`, and tests live in `tests/`.

Generated/ignored paths (`.next/`, `node_modules/`, `next-env.d.ts`, `*.tsbuildinfo`) are not application source. Read installed framework guides deliberately; exclude generated code from general indexing. Never read environment values for documentation.

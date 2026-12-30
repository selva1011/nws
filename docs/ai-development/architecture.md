# Architecture

Source verified **2026-11-18**; the motion boundary was added on **2026-12-30** from source and no check has been run on it yet. One Next.js App Router application with a shared root shell, local catalogue and focused client interactions. [Routes](routes-and-features.md) owns route details; [Data flow](data-flow.md) owns state; [Motion](motion.md) owns animation.

```mermaid
flowchart TD
  Layout[Root layout / Server] --> Motion[MotionProvider / Client]
  Motion -->|children| Header[Header / Client]
  Motion -->|children| Pages[Page shells / Server]
  Motion -->|children| Footer[Footer / Server]
  Pages --> Home[Home]
  Home --> Finder[SeatFinder / Client]
  Pages --> Products[Products / Suspense]
  Products --> Catalogue[CatalogueBrowser / Client]
  Pages --> Detail[Static product details]
  Detail --> Gallery[ProductGallery / Client]
  Pages --> Enquiry[Quote and Contact]
  Enquiry --> Form[ContactForm / Client]
  Form --> Draft[Local draft / mailto or clipboard]
```

## Rendering boundaries

- Root layout owns global CSS, the single main landmark, skip link, metadata, Organization JSON-LD, MotionProvider, Header and Footer. Pages must not remount the shell.
- All page entry files are Server Components. Home uses SeatFinder; products uses query-aware CatalogueBrowser inside Suspense; detail uses ProductGallery; contact/quote use ContactForm.
- `/quote` reads awaited searchParams and renders on demand to resolve selected catalogue slugs. Other fixed pages prerender; all 32 product routes use generateStaticParams with dynamicParams=false.
- ProductCard and CatalogueView are hook-free and server-safe: the products page prerenders CatalogueView as the Suspense fallback, and CatalogueBrowser renders it client-side for the URL category. The detail page adds a small client BackToCatalogue link. The only provider is MotionProvider (animation configuration, no application state); no global stores, server actions, CMS or remote content fetches exist.
- ImageCarousel and Experience remain unmounted. ScrollReveal and PageTransition were deleted on 2026-12-30; the motion runtime replaces them.
- The legacy POST contact endpoint is independent of the current UI. It validates and answers 501; it is not a delivery service.

## Motion boundary

Added 2026-12-30; implemented, verification pending. Contract, tokens and rules: [Motion](motion.md). Reasons: [decision log](decision-log.md).

- **One client boundary at the root.** [MotionProvider](../../components/MotionProvider.tsx) is a Client Component rendered once by the root layout around the skip link, Header, main and Footer. They reach it as `children`, so page shells and Footer are still rendered on the server; no page entry file became a Client Component.
- **Code-split engine.** The provider's `LazyMotion` loads the `domAnimation` engine through a dynamic `import()` of [motion-features.ts](../../components/motion-features.ts). The provider, the runtime and ScrollProgress load with the root layout's client code on every route.
- **Attribute-driven runtime.** [motion-runtime.ts](../../components/motion-runtime.ts) is a DOM module, not a React tree. The provider starts it after hydration; it serves every `data-reveal`, `data-lift` and `data-press` element with one IntersectionObserver, one MutationObserver and delegated listeners on `document` and `window`. A Server Component opts in by adding an attribute and needs no `"use client"`; server HTML never contains a hidden starting state.
- **Leaf components.** [Tilt](../../components/Tilt.tsx) and [Parallax](../../components/Parallax.tsx) are small Client Components that a Server Component renders around a photo.

## Styles and infrastructure

Tailwind v4 through PostCSS plus shared global CSS utilities/tokens. No font download, CSS framework, icon library or extra configuration was introduced. `motion` (`14.14.0`), installed on 2026-11-30 alongside Next/React/React DOM, has been imported by the mounted motion provider, runtime and components since 2026-12-30. TypeScript is strict; direct imports use `@/` or relative paths.

All mounted images use next/image and local public assets. No new remote image configuration is required. System typography avoids a font-network dependency. Content ownership stays in page-local markup and app/products/catalogue.ts.

There is no app auth, database, persistent draft store, automatic email integration, analytics or tracked deployment/CI configuration. Vercel remains the stated target; hosting was not changed. No cache tags, ISR settings or speculative next.config options were added.

The request-driven quote boundary is intentional: selected product names are validated on the server before passing to the client form. Personal enquiry fields stay local until the visitor explicitly uses an email/clipboard action. See [Security](security.md) and [decision log](decision-log.md).

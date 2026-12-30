# Routes and features

All routes are public and use the root Header/Footer. Source and default build verified **2026-11-18**.

| URL | Source | Rendering / experience |
|---|---|---|
| `/` | [Home](../../app/page.tsx) | Static server shell; full-screen client-supplied showroom reference image with a visually hidden `h1` (no visible intro headline or buttons), five categories, interactive seating finder, featured models, FAQs |
| `/products` | [Products](../../app/products/page.tsx) | Static metadata, shallow hero, grouped showroom grid (static "All" fallback) plus URL category filter (`?type=`, legacy `?category=`) |
| `/products/[slug]` | [Detail](../../app/products/[slug]/page.tsx) | 32 generated pages; back-to-catalogue link, gallery with zoom, verified catalogue fields/spec table, enquiry/call and related models; unknown slugs 404 |
| `/services` | [Services](../../app/services/page.tsx) | Static server page; hero on the showroom backdrop and four native service disclosures (supply, repair, spare parts, bulk orders) |
| `/quote` | [Quote](../../app/quote/page.tsx) | Dynamic server shell resolves `models` query slugs; client email-draft form |
| `/contact` | [Contact](../../app/contact/page.tsx) | Static server shell; email/phone and client email-draft form |
| `/about` | [About](../../app/about/page.tsx) | Static brand introduction linking to the collection; existing route retained |
| `/api/contact` | [POST](../../app/api/contact/route.ts) | Legacy logging-only endpoint; no current UI caller |
| `/sitemap.xml` | [Sitemap](../../app/sitemap.ts) | Main marketing pages and all product URLs |
| `/robots.txt` | [Robots](../../app/robots.ts) | Allows public pages, blocks /api/, references sitemap |

Header links to seating, services, contact and quote; its Seating card links to each category (`/products?type=`) and its Contact card to `/contact?highlight=email#contact-email` and `/contact?highlight=phone#contact-phone`, where [ContactMethods](../../app/contact/ContactMethods.tsx) frames the chosen method. Footer links to all categories and the quote page (its call to action); the "Discover NWS" page links and the "Prepare an enquiry" link were removed on 2026-12-30 at the client's request, so services and contact are reached from the header. About remains a secondary direct-access route and is omitted from the existing sitemap. The `/company` ("Our story") page was removed on 2026-12-30 at the client's request; the URL now returns 404.

Animation per route (added 2026-12-30, not yet verified) is listed in the [Motion map](motion.md#motion-map), not here. Category aliases, precedence and local-state behavior are documented in [Data flow](data-flow.md). Quote’s models query contains catalogue slugs only. Unknown IDs are ignored; personal enquiry data is not placed in site URLs.

All six fixed page files now export page-specific metadata/canonicals. Product details retain generated metadata and Product/BreadcrumbList JSON-LD. Catalogue retains ItemList and all-product fallback links. Root metadata uses the intended domain and Organization JSON-LD. No prices, reviews, certifications, stock or delivery promises are invented in structured data.

Sitemap, crawling declarations and local builds do not prove production indexing or deployment health. See [Testing](testing-and-validation.md).

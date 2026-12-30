# Known issues and verification limits

Source reviewed **2026-11-19**; automated suites added the same day. K03, K20–K27, K29 and U06 were resolved on **2026-12-30** and removed; K30 was added that day with the motion system. These are current limitations, not invented requirements. [Testing](testing-and-validation.md) owns executed checks.

| ID | Priority | Current finding | Next action |
|---|---|---|---|
| K01 | Business decision | Enquiries open WhatsApp or an email draft. Visitors must press send; no automatic delivery, confirmation, notification from the site or durable lead storage exists | Confirm the desired delivery provider/workflow before adding an integration |
| K02 | Low | `/api/contact` is still public with no UI caller. Since 2026-12-30 it validates input, logs nothing and answers 501, because it cannot deliver. It has no rate limit | Remove it, or implement delivery with an agreed provider; [Security](security.md) |
| K11 | Low | Automated suites exist (Vitest, Playwright, axe) but no tracked CI runs them | Add a CI workflow (`npm ci`, `npx playwright install --with-deps`, lint, tsc, build, `npm test`, `npm run test:e2e`) in an authorized task |
| K12 | Low | One existing raw-img lint warning in unmounted ImageCarousel | Fix if this component is to be used; no suppression added |
| K13 | Low | Unmounted ImageCarousel has missing default/fallback assets; Experience contains unverified stats. PageTransition (undefined transition-fade class, empty callback) and ScrollReveal were deleted on 2026-12-30 | Validate or remove the remaining two in a specifically scoped cleanup; neither is mounted |
| K14 | Low | Favicon is still the default framework triangle, not an NWS mark. `public/logo.png` is kept but unreferenced since the logo artwork was removed | Owner decides on a favicon/brand mark and whether to delete the old logo file |
| K15 | Content | No product has more than one verified photo, so the gallery thumbnails and swipe ship unused; they were exercised only with temporary local data | Add verified `extraPhotos` (and re-run the framing script) to enable them |
| K16 | Content | No product has verified dimensions, materials, adjustments, finishes or warranty; the hover reveal can only use the catalogue style, so many neighbours share "Medium Back" or "View details" | Add verified `specs` per model; the spec table renders them automatically |
| K17 | Low | "Visitor 3 Seater Sofa" original is 307×207px and looks soft on the detail gallery | Obtain a higher-resolution photo |
| K19 | Low | `scripts/frame-product-photos.swift` needs macOS (ImageIO); there is no cross-platform equivalent or build step | Run manually on macOS after photo changes, or replace with an approved tool |
| K28 | Low | The mailto link can reach ~9,300 characters (1,500 non-ASCII characters encode to 6 bytes each, plus fields); some mail clients truncate or reject links over ~2,000 characters. The copy fallback still works | Lower the message limit or prefer the copy path for long drafts. Test: contact-form.test.tsx |
| K30 | Content | Product "rotation" on hover is a partial 3D tilt of one flat photo (`Tilt`, up to 18° by default), not an all-round view, because the catalogue has one photograph per product (K15, U03). Turned much further a photo reads as a card, and the back of the piece does not exist | Obtain spin sets (24–36 turntable photographs per product), then follow the upgrade path to full 360° in [Motion](motion.md#tilt--product-rotation-on-hover) |
| U01 | Verification | White showroom checked in Chrome at 1440px and at 1024/768/390px through a same-origin iframe (2026-11-19, before the 2026-12-30 blue/yellow/white palette); no Safari/Firefox, real touch device, zoom or clipboard check. The new palette and its three images have had no automated or browser check yet. One-tap touch navigation is verified by CSS scoping, not on a device | Run the check sequence and focused browser checks for the new palette, then complete cross-browser, real-device, zoom and clipboard checks before launch; see [Testing](testing-and-validation.md) |
| U02 | Verification | No complete WCAG/assistive-technology audit or real-device performance measurement | Validate the actual rendered design; source checks do not certify accessibility |
| U03 | Content | Each product has one supplied photo; dimensions/materials/pricing/availability are unverified | Obtain real extra views and verified model specifications |
| U04 | Content | Phone numbers were supplied by the owner on 2026-12-30; whether the sales number is registered on WhatsApp, and the email address, are not verified | Owner sends a test WhatsApp message and confirms the email address before launch |
| U05 | Operations | Hosted domain/deployment health, logging retention, security controls and dependency advisories were not audited | Inspect actual infrastructure in a separately scoped task |

## Resolved in the redesign

- Removed false “request received”/follow-up success states. Both forms explain the email-draft handoff and preserve editable input.
- Associated all current form labels with controls; added shared visible focus and native required/email validation.
- Contact is present in primary/footer navigation; about is a brand-specific introduction rather than generic placeholder text.
- Company/services are Server Components with page metadata; removed old hover DOM mutations and unverified certification/warranty/installation promises from mounted page copy.
- Replaced old palette and page layouts with the documented design contract. No fabricated alternate product images or missing-photo placeholders.
- 2026-11-19: removed logo artwork from header, footer and JSON-LD; replaced the palette with the white/charcoal/yellow showroom (itself superseded on 2026-12-30 by the blue/yellow/white palette; see [Design system](design-system.md)); rebuilt the catalogue (grouped grid, aligned bases via framed photos, URL category filter, back-to-catalogue link). The narrow-phone thumbnail badge overlap no longer applies (thumbnails only render for multi-photo products).
- The default Turbopack production build passed in this session. Earlier environment failure snapshots are superseded by the current [Testing](testing-and-validation.md) results.

Do not interpret an issue list as authorization for unrelated backend, dependency, security or content changes.

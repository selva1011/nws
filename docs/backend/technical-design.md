# NWS admin dashboard and backend: technical design

**Status: proposed on 2026-12-30, waiting for approval. Nothing in this document is built yet.**
What it does for the user is in [Requirements](requirements.md). This document is for the developer
or agent who builds it.

## Summary

One Next.js application keeps serving the public site and gains a private `/admin` area. Data lives in
a free Supabase project (Postgres, file storage, password check). All database access happens in
server code; the browser never holds a database key. The public pages read the catalogue through one
cached function that falls back to the built-in catalogue when the database is unavailable.

```
Visitor ── public pages ──► getCatalogue() ──► cache ──► Supabase Postgres
   │                              └─ on failure ─► built-in catalogue (32 models)
   ├── enquiry form ──► POST /api/contact ──► enquiries table
   └── page view ─────► POST /api/track ───► visits table

Admin ── /admin/login ──► password check (Supabase Auth) ──► signed session cookie
      ── /admin pages ──► Server Actions ──► Postgres, then refresh the catalogue cache
      ── photo upload ──► POST /api/admin/upload ──► Supabase Storage (public bucket)
```

## Constraints

- Free services only. No price, stock or payment data.
- Same Next.js 16.3 App Router application, npm, TypeScript strict. Vercel is the stated host; a
  Vercel Function accepts at most 4.5 MB per request, which shapes photo upload.
- One admin. No Google login, no sign-up.
- The repository's rules in [AGENTS.md](../../AGENTS.md) apply. This work is the approval for the items
  that file gates: new routes, one dependency, environment variables, a `next.config.ts` option,
  folder changes, and visible form copy.
- No new tests in this task (user decision). Lint, type-check, build and test runs happen in a
  separate session.

## Approaches considered

| | A. Supabase (chosen) | B. Neon Postgres + Vercel Blob | C. MongoDB Atlas + Cloudinary |
|---|---|---|---|
| Accounts to create | 1 | 0 extra (inside Vercel), 2 products | 2 |
| Database | Postgres, 500 MB free | Postgres, about 1 GB free | Document store, 512 MB free |
| Photo storage | Included, 1 GB free | Vercel Blob, about 1 GB on Hobby | Cloudinary free credits |
| Login | Built-in email + password | Must be written by hand | Must be written by hand |
| Main catch | Free project pauses after a week with no database activity | Blob is blocked for 30 days if a monthly free limit is passed; ties storage to Vercel | Two dashboards; no relations between products and categories |

**A is chosen** because it is the only option where one free account gives the database, the photo
storage and a ready password check (not Google), which is what was asked for. Its catch is handled:
every page view writes a visit row, a once-a-day scheduled request touches the database, and the public
site falls back to the built-in catalogue if the project is ever paused.

B is the fallback if a Supabase account is not wanted: the data layer is one file, so swapping the
client later is contained. C was dropped: more accounts and a weaker fit for category → product data.

Dropped early: Firebase (the project must be owned by a Google account, and it is a document
database, a weaker fit for category → product data), SQLite or JSON
files on disk (Vercel's file system is read-only at run time), a headless CMS (a second application to
learn, against the "same Next.js app" requirement).

## Decisions

| Topic | Decision |
|---|---|
| Dependency | Add `@supabase/supabase-js` only. No ORM, no auth library, no UI kit. |
| Database access | Server only, with the Supabase secret key. Row Level Security is enabled on every table with no policies, so the public API cannot read or write anything. |
| Credentials | One user in Supabase Auth (email + password), created by the seed script from `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Public sign-up is switched off in the Supabase project. |
| Session | After Supabase confirms the password, the app sets its own cookie: HMAC-signed with `SESSION_SECRET`, `httpOnly`, `secure`, `sameSite=lax`, 7 days. No token refresh to manage. |
| Guarding | `proxy.ts` redirects logged-out requests under `/admin` to the login page (fast check). Every admin layout, Server Action and admin route handler verifies the cookie again (real check). |
| Mutations | Server Actions for create/update/delete. One route handler for photo upload. |
| Caching | `getCatalogue()` wrapped in `unstable_cache` with tag `catalogue` and a 1-hour safety revalidate. Admin saves refresh the tag, so changes show right away. `cacheComponents` is not enabled. |
| Fallback | Missing environment values or a failed query return the built-in catalogue. The fallback result is not cached. |
| Admin layout | Public pages move into an `app/(site)/` route group that owns Header, Footer, motion and the loader. `/admin` gets its own plain layout. Public URLs do not change. |
| Admin styling | Existing role tokens and utilities from `app/globals.css` (`.field`, `.button-primary`, …). No new styling system, no motion. |

## Data model

Postgres, `public` schema. All tables: `id uuid primary key default gen_random_uuid()` unless noted,
`created_at timestamptz default now()`.

| Table | Columns | Notes |
|---|---|---|
| `categories` | `key` text unique, `name`, `title`, `tagline`, `image_url`, `sort_order` int, `is_visible` bool, `updated_at` | `key` is the `?type=` value in catalogue URLs and never changes after creation. Seed: Executive, Task, Visitor, Sofa, Training. |
| `subcategories` | `category_id` → categories (cascade), `name`, `sort_order` | Unique on (`category_id`, `name`). |
| `products` | `slug` text unique, `name`, `model_number`, `category_id` → categories (restrict), `subcategory_id` → subcategories (set null), `style`, `description`, `is_visible`, `is_featured`, `sort_order`, `updated_at` | `slug` is generated once (same rule as today) and never changes. Seed keeps the 32 current slugs. |
| `product_images` | `product_id` → products (cascade), `url`, `display_url`, `sort_order` | `url` is a site path (`/products images/…`) for seeded photos or a storage URL for uploads. `display_url` holds the framed copy for seeded photos; uploads leave it empty and `url` is shown. Maximum 3 per product, enforced in the action. |
| `enquiries` | `kind` (`contact` \| `quote`), `name`, `email`, `phone`, `company`, `message`, `models` text[], `seats`, `timeline`, `status` (`new` \| `contacted` \| `closed`) | `models` stores product titles as text, so deleting a product never changes an old enquiry. |
| `visits` | `id` bigint identity, `path`, `referrer`, `device`, `country`, `city`, `visitor_hash` | No IP address stored. Index on `created_at`. Rows older than 90 days are deleted by the daily job. |
| `login_attempts` | `id` bigint identity, `ip_hash`, `succeeded` bool | Used for the 5-failures / 15-minutes lock. Old rows deleted by the daily job. |

MVP 2 adds a `settings` table (`key` text primary key, `value` text). It is not created now.

Storage: one public bucket, `catalogue`. Objects are named `products/<uuid>.<ext>` and
`categories/<uuid>.<ext>`. Anyone can read (the photos are public anyway); only the server can write
or delete.

## Routes

| Route | Type | Access | Purpose |
|---|---|---|---|
| `/admin/login` | Page + Server Action | Public | Sign in |
| `/admin` | Page | Admin | Overview counts, latest enquiries |
| `/admin/enquiries`, `/admin/enquiries/[id]` | Pages + Actions | Admin | List, read, set status, delete |
| `/admin/categories`, `/admin/categories/new`, `/admin/categories/[id]` | Pages + Actions | Admin | Category and subcategory management |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Pages + Actions | Admin | Product management |
| `/admin/visitors` | Page | Admin | Visit counts, top pages, recent visits |
| `POST /api/admin/upload` | Route handler | Admin | Receives one photo, stores it, returns its URL |
| `POST /api/contact` | Route handler (existing, rewritten) | Public | Validates and stores an enquiry |
| `POST /api/track` | Route handler | Public | Records one page view |
| `GET /api/cron/daily` | Route handler | Scheduler secret | Keeps the database active, deletes old visits and login attempts |

All `/admin` pages are `noindex`; `robots.ts` disallows `/admin` and `/api`; they are not in the sitemap.

## How the pieces work

### Login and session

1. The login action checks the lock (`login_attempts`), then asks Supabase Auth to verify the email and
   password with a non-persisting server client.
2. On success it writes the signed cookie `{ sub, exp }` and redirects to `/admin`. On failure it
   records the attempt and returns one generic error.
3. `requireAdmin()` (server-only) verifies signature and expiry with a constant-time compare. It is
   called by the admin layout, every Server Action and every admin route handler.
4. Log out deletes the cookie.

### Reading the catalogue on the public site

- `getCatalogue()` returns `{ categories, products }` in the same shape the components use today
  (`slug`, `title`, `highlight`, `display`, `images`, `description`, …), so components change little.
- Client components stop importing catalogue data and receive it as props from their server parents:
  `CatalogueBrowser` / `CatalogueView` (from the products page), `BackToCatalogue` (from the product
  page), `NavPanels` categories (from the site layout through `Header`).
- Product detail keeps `generateStaticParams` (now from the database) and sets `dynamicParams = true`,
  so a newly added model has a working page without a redeploy. Unknown slugs still return 404.
- Home page: category tiles from `categories`; "Worth a closer look" from `is_featured` products,
  filled with the first visible products when fewer than four are ticked.
- `sitemap.ts` and the products metadata count read from the same function.
- Inside a category page, models are grouped under subcategory headings when the category has
  subcategories; models without one are listed after them. The "All" view stays grouped by category.
- `next.config.ts` gains `images.remotePatterns` for the Supabase storage host so `next/image` can
  optimise uploaded photos.

### Photo upload

1. The admin picks a file. The browser draws it to a canvas, scales the longest side to 1600 px and
   encodes JPEG (about 150–400 KB). This keeps requests far below the 4.5 MB function limit and makes
   1 GB of storage enough for a few thousand photos.
2. The file is posted to `/api/admin/upload`. The handler checks the session, the type (JPEG, PNG,
   WebP by content, not by name) and the size (4 MB maximum), stores it under a random name and
   returns the public URL.
3. The product or category form saves that URL with the record. Removing a photo from a record deletes
   the stored object when it is a storage URL. Seeded photos under `public/` are never deleted.

### Enquiry

- `ContactForm` posts JSON to `/api/contact`: `kind`, `name`, `email`, `phone`, `company`, `message`,
  `models`, `seats`, `timeline`, plus a hidden honeypot field.
- The handler validates types, trims, enforces the existing limits (120 characters, message 1,500),
  rejects a filled honeypot, limits one visitor to 5 enquiries an hour, and inserts the row.
- `200` → the form shows the confirmation and clears. Any other outcome → the form keeps the input and
  shows today's email draft / copy flow as the backup.

### Visit log

- A small client component in the site layout sends `{ path, referrer }` to `/api/track` with
  `navigator.sendBeacon` on each page view. It is not mounted under `/admin`.
- The handler skips known bots, derives `device` from the user agent, reads country and city from the
  host's geo headers, and stores `visitor_hash = sha256(ip + user agent + date + SESSION_SECRET)`. The
  hash changes daily and cannot be turned back into an IP address.

## Security

- Secret key and session secret are server-only (`import "server-only"`, no `NEXT_PUBLIC_` prefix).
- RLS on, no policies: a leaked public key would still read nothing.
- Auth is checked in the action or handler itself, never only in `proxy.ts`.
- Server Actions keep Next.js's same-origin protection; the cookie is `sameSite=lax`.
- Upload: session required, content-type sniffed, size capped, random object names.
- Public write endpoints (`/api/contact`, `/api/track`) validate and rate-limit; they never return
  stored data.
- All user text is rendered as text. No HTML from the database is injected.
- The daily job requires the scheduler's secret header.

## Environment variables

| Name | Used by | Value |
|---|---|---|
| `SUPABASE_URL` | Server, `next.config.ts` | Project URL |
| `SUPABASE_SECRET_KEY` | Server | Secret (service-role) key |
| `SESSION_SECRET` | Server | Random string, 32+ characters |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Seed script only | The default login |
| `CRON_SECRET` | Daily job | Random string |

They go in `.env.local` (already git-ignored) and in the host's project settings. No value is committed.

## One-time setup (needs the account owner, about 10 minutes)

1. Create a free Supabase project (region Mumbai, closest to Chennai). Email sign-up works; Google is
   not needed.
2. In Authentication settings, switch off "Allow new users to sign up".
3. Paste `supabase/schema.sql` (delivered with the build) into the SQL editor and run it once.
4. Copy the project URL and secret key into `.env.local` and into the hosting project's settings.
5. Run the seed script: it creates the storage bucket, the admin user, the 5 categories and the 32
   current models with their existing photo paths.

Steps 3 and 5 can be done by the developer if the URL, the secret key and, for step 3, the database
connection string are shared.

## Free plan limits

| Limit | Free allowance | Expected use | When reached |
|---|---|---|---|
| Database size | 500 MB | A few MB for catalogue and enquiries; visits pruned at 90 days | Writes are refused; site falls back to built-in catalogue for reads |
| File storage | 1 GB | About 300 KB per photo, so roughly 3,000 photos | Uploads fail with a clear message |
| Projects | 2 active per account | 1 | — |
| Inactivity | Paused after a week with no database activity | Visits and the daily job keep it active | Site shows built-in catalogue, forms fall back to email, admin shows an error until the project is resumed in Supabase |

One note outside this work: Vercel's free Hobby plan is meant for non-commercial projects. Check which
plan the live site is on.

## Files

New: `proxy.ts`, `lib/` (Supabase client, session, catalogue data, enquiries, visits),
`app/admin/**`, `app/api/admin/upload`, `app/api/track`, `app/api/cron/daily`, `supabase/schema.sql`,
a seed script under `scripts/`, the scheduler entry in the Vercel project configuration.

Changed: `app/layout.tsx` (root shell only), public pages moved under `app/(site)/` with a new site
layout, `app/products/catalogue.ts` split into built-in data and pure helpers, `CatalogueBrowser`,
`CatalogueView`, `BackToCatalogue`, product detail page, products page, home page, quote page,
`sitemap.ts`, `robots.ts`, `Header`, `NavPanels`, `ContactForm`, `app/api/contact/route.ts`,
`next.config.ts`, `package.json`.

Unchanged: design tokens, motion system, SeatFinder, services and about pages, product photos in `public/`.

## Build order

1. Foundation: dependency, environment names, Supabase client, `schema.sql`, seed script.
2. Login: session, `proxy.ts`, login page, admin layout, `(site)` route group.
3. Public read path: `getCatalogue()` with fallback; pages and components read from it.
4. Categories and subcategories, with photo upload.
5. Products.
6. Enquiries: API, form change, admin list.
7. Visitors: tracker, admin page, daily job.
8. Update the repository docs that this changes: AGENTS.md (stack facts, enquiry rule), AI context,
   data flow, routes, architecture, security, decision log, known issues, testing.

Steps 4–7 are independent once 1–3 exist and can be built in parallel.

## Left to the builder

- Exact file names inside `lib/` and `app/admin/`.
- Admin page layout details within the existing tokens.
- Whether the scheduler entry uses Vercel Schedules or the older cron setting (check current Vercel
  docs when building).
- Supabase client and Auth call signatures: verify against the installed package and current Supabase
  docs before writing, not from memory.

## Follow-up outside this task

- Existing unit and e2e tests assert the old behaviour (static catalogue imports, email-draft form,
  page files in their old folders). They need updating in the checking session.
- MVP 2: settings table and page, change password.

## Sources for plan limits (checked 2026-12-30)

- Supabase: <https://supabase.com/pricing>, <https://supabase.com/docs/guides/platform/free-project-pausing>
- Neon: <https://neon.com/pricing>, <https://neon.com/faqs/free-plan-limits-and-quotas>
- Vercel Blob: <https://vercel.com/docs/vercel-blob/usage-and-pricing>
- Next.js 16.3 bundled docs: `node_modules/next/dist/docs/01-app/` (proxy, authentication, revalidateTag, unstable_cache)

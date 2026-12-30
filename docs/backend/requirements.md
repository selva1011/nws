# NWS admin dashboard and backend: requirements

**Status: proposed on 2026-12-30, waiting for approval. Nothing in this document is built yet.**
How it will be built is in [Technical design](technical-design.md).

## Why

Today every product, category and photo on the website is written in the code
([catalogue.ts](../../app/products/catalogue.ts)). Adding one chair needs a developer and a new
deployment. Enquiry forms only prepare an email draft, so NWS has no record of who asked for what.

The goal is a small private dashboard, inside the same Next.js application, where one person at NWS can:

1. See who sent an enquiry.
2. Add and change products, categories and their photos, and see the change on the website.
3. See how many people visited the website.

It must stay small: one login, a free database, no payments, no prices.

## Who uses it

| Person | What they do |
|---|---|
| Website visitor | Browses the catalogue and sends an enquiry. Sees no change except that the form now really sends. |
| NWS admin (one person, one login) | Logs in at `/admin`, reads enquiries, manages categories, products and photos. |

There is only one admin account. No sign-up page, no roles, no Google login.

## MVP 1: what is built now

### 1. Login

- Address: `/admin/login`. Email and password.
- One default account. Its email and password are set once in the private environment file and created
  by the setup script. They are never written in the code or in the repository.
- Stays logged in for 7 days on that browser. A "Log out" button ends it.
- Five wrong passwords in a row locks the login for 15 minutes.
- Every `/admin` page sends a logged-out person to the login page.

### 2. Overview (first page after login)

```
┌──────────────┬──────────────────────────────────────────────────┐
│ NWS Admin    │  Overview                                        │
│              │  ┌────────────┐ ┌────────────┐ ┌───────────────┐ │
│ Overview     │  │ 3 new      │ │ 33 models  │ │ 41 visits     │ │
│ Enquiries  3 │  │ enquiries  │ │ 5 categ.   │ │ today         │ │
│ Products     │  └────────────┘ └────────────┘ └───────────────┘ │
│ Categories   │  Latest enquiries                                │
│ Visitors     │  30 Dec  Priya R.   98765 4…   Quote    New      │
│              │  29 Dec  Arun K.    arun@…     Contact  Contacted│
│ Log out      │                                                  │
└──────────────┴──────────────────────────────────────────────────┘
```

On a phone the menu moves to the top, so the admin can also work from a mobile.

### 3. Enquiries

- When a visitor fills the contact form or the "Plan your seating" form and presses send, the enquiry
  is saved in the database. The visitor sees a "we have your enquiry" message.
- If saving fails (for example the database is unreachable), the visitor gets today's email draft and
  copy option instead, so an enquiry is never lost silently.
- The list shows: date, name, phone, email, company, type (Contact or Quote), chosen models, seat
  count, timing, and status.
- The admin can open an enquiry to read the full message, set its status (New → Contacted → Closed)
  and delete it.
- No email or WhatsApp alert is sent to NWS. The admin checks the dashboard. (Can be added later.)

### 4. Categories and subcategories

The five current categories (Executive, Task, Visitor, Lounge & sofas, Training) are loaded into the
database at setup. After that the admin can:

- Add a category: name, heading (for example "Executive chairs"), a short line shown on the home page,
  one photo, display order, and show/hide.
- Change any of those, including the photo.
- Add, rename, reorder and delete subcategories inside a category (for example Executive → High back).
- Delete a category only when it has no products. Products must be moved or deleted first.

Where it shows on the website: the category photo and name appear in the home page "A seat for every
setting" row and in the header "Seating" menu; the name appears in the catalogue filter.

### 5. Products (models)

The 32 current models and their photos are loaded into the database at setup, with the same web
addresses as today. After that the admin can add, change and delete models.

```
Add model
  Name *            [ JAZZ HB                 ]
  Model number      [ NWS-JZ-01               ]
  Category *        [ Executive            ▾ ]
  Subcategory       [ High back            ▾ ]   list depends on the category
  Style             [ High Back               ]
  Description       [                         ]
  Photos (up to 3)  [ + Upload ]   ▣ main  ▢  ▢
  [x] Show on website      [ ] Show on home page
  [ Save ]   [ Cancel ]
```

| Field | Required | Where it shows on the website |
|---|---|---|
| Name | Yes | Catalogue tile, product page title |
| Model number | No | Product page details |
| Category | Yes | Decides which catalogue group the model is listed in |
| Subcategory | No | Groups models inside a category page |
| Style | No | Under the name on the product page; tile hover line |
| Description | No | Product page. When empty, the current standard sentence is used |
| Photos (1 to 3) | At least 1 | First photo is the tile and main photo; the rest form the gallery |
| Show on website | — | Hidden models stay in the dashboard but not on the site |
| Show on home page | — | Lists the model in the home page "Worth a closer look" row |

Example from the request: Task chairs has 15 models today. The admin picks "Task", adds a 16th model
with a name and photos, saves, and it appears in the Task chairs list on the website.

Photos: JPEG, PNG or WebP. The browser shrinks large photos before upload, so phone photos work.
Photos show as uploaded; a plain light background with the chair centred looks best next to the
existing ones.

### 6. Visitors

A simple visit log, with no personal details:

- Counts for today, the last 7 days and the last 30 days (visits and separate visitors).
- Most viewed pages.
- Recent visits: time, page, where they came from, phone or computer, city and country.
- Kept for 90 days, then removed automatically.

A visitor's name is only known when they send an enquiry; those people are in the Enquiries list.
See open question 1.

### 7. Changes visitors will notice on the public website

- The enquiry forms send the enquiry to NWS instead of only preparing an email draft. Button and help
  text change to match ("Send enquiry").
- A one-line note under the form: details are used only to answer the enquiry.
- Everything else looks the same. Content comes from the database instead of the code.
- Two small side effects: the header menu and the home page use the same photo for a category (today
  they use different ones), and the product page button reads "Enquire about this model" so it also
  fits categories that are not chairs.

## MVP 2: later, not built now

- Settings page: phone numbers, email address, and other contact details used across the site (today
  they are written in 6 files in the code).
- Change the admin password from the dashboard.

## Not included

- Prices, stock, orders, payments, customer accounts. No price or payment data is stored anywhere.
- More than one admin, roles, sign-up, Google or social login, "forgot password" email.
- Editing page text or banners (home hero, services, about). Only products, categories and their photos.
- Extra product specification fields (dimensions, materials, warranty). The product page keeps today's
  "ask our team" line for these.
- Photo editing, background removal or automatic framing of uploaded photos.
- Email/WhatsApp alerts, reports, CSV export, audit history.
- New automated tests. Requested as out of scope; existing tests that check the old behaviour will need
  updating in the separate checking session.

## Rules that must always hold

- The public website must keep working when the database is unreachable or not configured. It then
  shows the built-in catalogue (the 32 current models).
- An enquiry is never dropped silently: it is either saved, or the visitor is told and given the email option.
- Nobody reaches an `/admin` page, a change action or an upload without being logged in.
- Database keys and the admin password never reach the browser or the repository.
- Existing product web addresses (`/products/jazz-hb` and so on) keep working.
- Only free services are used.

## Calls made for you (say if any is wrong)

1. Database: Supabase free plan, one service for the database, photo storage and the password check.
   Reasons and alternatives are in the technical design.
2. Login is email + password with one default account (no Google, no sign-up).
3. After sending, the visitor sees a confirmation; the email draft stays only as the backup when saving fails.
4. Up to 3 photos per model, because the existing gallery is built for 3.
5. "Show on home page" tick box added, so deleting a model can never break the home page row.
6. A product's web address is created from its name once and does not change when the name is edited later.

## Open questions

1. **Visitors list.** "Customers who visited the site" is read as an anonymous visit log (section 6),
   because the site cannot know a visitor's name unless they send an enquiry. If you meant something
   else, for example only the people who filled the form, say so and section 6 is dropped or changed.
2. **Who owns the Supabase account?** It should be an email address NWS controls, since the enquiries
   and photos live there.

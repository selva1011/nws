# Security and trust boundaries

Source review **2026-11-18**; not a penetration test, vulnerability scan, legal review or hosted-settings audit.

## Current frontend

All pages are public. No application authentication, session, account, database, payment or checkout exists.

[ContactForm](../../components/ContactForm.tsx) keeps personal input in local browser fields/state. It prepares a plain-text draft; the visitor explicitly chooses an encoded mailto link or clipboard action. Preparing a draft does not call the legacy API. No analytics or persistence receives these form values. Input is not embedded in site query strings. Clipboard access can fail; a selectable textarea provides the fallback.

[Quote](../../app/quote/page.tsx) reads untrusted `models` query input, resolves the comma-separated IDs against the local catalogue and keeps at most three. Unknown IDs are ignored. Only catalogue-owned names reach the form. JSX renders text safely. JSON-LD uses JSON.stringify and escapes `<`; the presence of structured-data scripts is not arbitrary HTML rendering.

Mounted images are local next/image assets. No new remote image host, font service, provider credential or environment variable was introduced. Existing phone/email ownership remains unverified.

## Legacy endpoint remains public

[POST /api/contact](../../app/api/contact/route.ts) has no UI caller but remains reachable. Since 2026-12-30 it rejects bodies over 20,000 characters, malformed JSON and invalid, oversized or non-string fields with 400, and answers 501 to valid ones. It never logs, stores or sends what was submitted. The size check runs after the body is read, and there is no rate limit or CAPTCHA; hosting protections are unknown. Tests: `tests/unit/contact-api.test.ts`.

## Future integration rules

Agree destination, fields, success meaning and retention before adding a delivery provider. Validate bounded strings on the server; browser constraints are not a security boundary. Preserve input on delivery errors, avoid unnecessary personal-data logging, and verify actual downstream receipt before claiming delivery.

No process.env reads are currently required by app/components. Never copy environment values into docs or client code. Authentication, secret, dependency or hosting changes require their own concrete scope. Generic failures should not expose server internals. Platform headers and dependency advisories remain unverified.

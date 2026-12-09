# Dr. Ayushi HomeoCare

Bilingual (Hindi / English) patient-reach website with online booking, blog, reviews,
SEO and consent-gated analytics. Specs live in [`docs/`](docs/) (BRD, HLD, LLD, Development Plan).

**Stack:** Astro (static-first, on-demand where needed) · Preact islands · Cloudflare Workers + D1 ·
zod · Vitest. Hosting Plan 1 (Cloudflare) by default; the data layer (`src/lib/db`) also has a
SQLite adapter for the cloud-server plans.

## Getting started

```bash
npm install
cp .dev.vars.example .dev.vars          # local secrets, never committed
npm run db:migrate:local                # create the local D1 database
npm run dev                             # http://localhost:4321  (redirects to /hi/)
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` / `npm run preview` | Production build / serve it on the Workers runtime |
| `npm run check` | Type check (Astro + TypeScript) |
| `npm test` | Unit and integration tests (Vitest, in-memory SQLite with real migrations) |
| `npm run db:migrate:remote` | Apply migrations to the production D1 database |

## Layout

```text
migrations/            SQL migrations (D1 / SQLite dialect)
src/lib/slots.ts       Slot engine (IST, fixed +05:30)
src/lib/booking.ts     Availability, create appointment (double-booking guarded by a partial unique index), status changes
src/lib/validate.ts    zod schemas for booking and reviews
src/lib/db/            Db interface + D1 and SQLite adapters
src/i18n/              hi.json / en.json strings (no hard-coded text in components)
src/pages/[lang]/      Public pages, served at /hi/... and /en/...
src/pages/api/         JSON endpoints
src/content/conditions Condition pages in Markdown, one file per language
tests/                 unit/ and integration/ (e2e with Playwright later)
```

> Deviation from LLD section 1: instead of duplicated `pages/hi/` and `pages/en/` trees, one
> `pages/[lang]/` tree generates both languages. URLs are the same (`/hi/...`, `/en/...`).

## Placeholders waiting on the clinic

Search for `PLACEHOLDER` and the `.placeholder` CSS class. Pending: registration number, logo and
photos, real social handles, six condition topics, final domain, default language, fee, review texts.

## Deploying

Deploys run from GitHub Actions (`.github/workflows/deploy.yml`); nobody runs Cloudflare commands by hand.

1. Create a Cloudflare API token from the **Edit Cloudflare Workers** template, adding **Account → D1 → Edit**.
2. Add repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Merge to `main`: CI finds or creates the `ahc-db` D1 database, applies migrations and deploys the Worker.
   Each pull request gets a preview URL as a comment.
4. Runtime secrets, set in Cloudflare → Workers & Pages → dr-ayushi-homeocare → Settings → Variables and Secrets
   (type **Secret**). Booking returns 503 until the first two exist.

   | Name | Value |
   |---|---|
   | `SESSION_SECRET` | Long random string (e.g. `openssl rand -hex 32`) |
   | `TURNSTILE_SECRET` | Secret key of a Turnstile widget (Cloudflare → Turnstile → Add widget). Put its **site key** in GitHub → Settings → Secrets and variables → Actions → **Variables** as `TURNSTILE_SITE_KEY` |
   | `EMAIL_API_KEY`, `EMAIL_FROM` | Resend API key and a sender on a verified domain (optional; without them bookings still work, no email) |
   | `NOTIFY_EMAIL` | Optional override; defaults to `notify_email` in the settings table |
   | `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` | First admin login (password at least 10 characters). Used only while no admin exists; the first successful login creates the account. Delete both afterwards. |

## Analytics (consent-gated)

GA4 and Microsoft Clarity load only after the visitor presses Accept on the banner (cookie `ahc_consent`, 180 days).
Set GitHub repository **variables** `GA_MEASUREMENT_ID` (G-…) and `CLARITY_PROJECT_ID`; with neither set, no banner
and no analytics. Events (LLD 8.2) come from `data-track` attributes and `window.ahcTrack`; params are allow-listed
and page URLs keep only `utm_*`. In GA, mark `booking_submitted`, `whatsapp_click` and `call_click` as key events.
In Clarity, enable masking ("Strict" or "Balanced"); the booking form also carries `data-clarity-mask`.

## Admin

`/admin` (noindex, session-protected): day-by-day booking list with patient details, tap-to-call and WhatsApp,
status buttons (pending → confirmed/cancelled, confirmed → completed/cancelled/no-show), and
`/admin/availability` to block whole days or single slots. Sessions last 12 hours; 5 wrong passwords lock
the account for 15 minutes. For local testing put `.dev.vars` next to `dist/server/wrangler.json` when using `npm run preview`.

## Status

Week 1 foundation: project setup, schema, slot engine and booking service with tests
(T-01 to T-08 from LLD 14.2), bilingual page shell, SEO component, security headers,
`/api/slots` and `/api/availability`, CI.
Next (weeks 2 and 3): real page content and design, booking widget, `POST /api/appointments`
with Turnstile and rate limiting, doctor email.

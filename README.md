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

## Deploying (once the clinic's Cloudflare account exists)

1. `npx wrangler d1 create ahc-db` and put the returned `database_id` in `wrangler.jsonc`.
2. `npm run db:migrate:remote`
3. Set secrets: `npx wrangler secret put SESSION_SECRET` (and email, Turnstile, analytics IDs).
4. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as GitHub secrets and enable the deploy jobs in `.github/workflows/ci.yml`.

## Status

Week 1 foundation: project setup, schema, slot engine and booking service with tests
(T-01 to T-08 from LLD 14.2), bilingual page shell, SEO component, security headers,
`/api/slots` and `/api/availability`, CI.
Next (weeks 2 and 3): real page content and design, booking widget, `POST /api/appointments`
with Turnstile and rate limiting, doctor email.

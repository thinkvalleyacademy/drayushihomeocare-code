# Low-Level Design (LLD)

**Project:** Dr. Ayushi HomeoCare: Patient-Reach Website
**Version:** 1.1 (Draft)  |  **Date:** 7 December 2026
**Inputs:** 01 BRD, 02 HLD  |  **Next:** 04 Development Plan

> Code in this document is design-level guidance (TypeScript and SQL). Library versions and platform limits must be checked at build time.

---

## 1. Project structure

```text
dr-ayushi-homeocare/
├─ src/
│  ├─ pages/
│  │  ├─ index.astro                 # root: language chooser / redirect
│  │  ├─ hi/                         # Hindi pages
│  │  │  ├─ index.astro
│  │  │  ├─ about.astro
│  │  │  ├─ services.astro
│  │  │  ├─ conditions/[slug].astro
│  │  │  ├─ faq.astro
│  │  │  ├─ contact.astro
│  │  │  ├─ book.astro
│  │  │  ├─ blog/index.astro
│  │  │  ├─ blog/[slug].astro
│  │  │  └─ legal/{privacy,terms,disclaimer}.astro
│  │  ├─ en/                         # English pages (same tree)
│  │  ├─ admin/                      # noindex, session-protected
│  │  │  ├─ login.astro
│  │  │  ├─ index.astro              # today's list
│  │  │  ├─ appointments.astro
│  │  │  ├─ posts/ (list, edit)
│  │  │  ├─ reviews.astro
│  │  │  └─ settings.astro
│  │  └─ api/                        # endpoints (section 5)
│  ├─ components/
│  │  ├─ SEO.astro                   # title, meta, canonical, hreflang, OG, JSON-LD
│  │  ├─ Header.astro, Footer.astro, LangSwitch.astro
│  │  ├─ WhatsAppFab.astro, ShareButtons.astro, Disclaimer.astro
│  │  ├─ ConsentBanner.astro
│  │  └─ islands/ BookingWidget.tsx, AdminTable.tsx, ReviewForm.tsx
│  ├─ content/
│  │  └─ conditions/{hi,en}/*.md     # frontmatter + body
│  ├─ i18n/ {hi.json, en.json, index.ts}
│  ├─ lib/
│  │  ├─ db/ {index.ts, d1.ts, sqlite.ts, queries.ts}
│  │  ├─ slots.ts
│  │  ├─ validate.ts
│  │  ├─ auth.ts
│  │  ├─ whatsapp.ts
│  │  ├─ email.ts
│  │  ├─ track.ts                    # browser helper
│  │  └─ security.ts                 # headers, rate limit, turnstile
│  ├─ middleware.ts                  # headers, admin guard, locale
│  └─ styles/
├─ migrations/ 0001_init.sql ...
├─ public/ {fonts/, og/, favicon, robots.txt}
├─ tests/ {unit/, e2e/}
├─ .github/workflows/ ci.yml
├─ astro.config.mjs
├─ wrangler.toml                     # Cloudflare config
└─ README.md
```

## 2. Frontend design

### 2.1 Routing and language

| Rule | Detail |
|---|---|
| URL pattern | `/hi/<page>` and `/en/<page>`; same slugs where possible |
| Root `/` | Redirect to `/hi/` (default language to be confirmed with the doctor); sets `x-default` |
| Language switch | Link to the same page in the other language; fires `language_switch` event |
| Strings | `i18n/hi.json` and `en.json`; no hard-coded text in components |
| Fonts | Latin: system stack. Devanagari: one self-hosted, subset web font with `font-display: swap` |
| Direction and locale | `lang="hi-IN"` or `lang="en-IN"` on `<html>` |

### 2.2 Page templates

| Template | Used by | Sections |
|---|---|---|
| Landing | Home | Hero (promise, Book and WhatsApp buttons), credentials strip, why homeopathy, services, how it works, reviews teaser, FAQ teaser, final call to action |
| Content | About, services, contact, legal | Heading, body, call to action |
| Condition | Six condition pages | What it is, how consultation works, what to prepare, FAQ, Book button, disclaimer |
| Blog list / post | Blog | Cards, categories; post with author, reviewed-by, date, share buttons, related posts, Book box |
| Booking | `/book` | Widget (section 3), disclaimer |
| Admin | Admin pages | Simple table layouts |

Every public page includes: header with language switch, floating WhatsApp button, footer with disclaimer and legal links, consent banner (first visit).

### 2.3 SEO component

```astro
---
// SEO.astro props
interface Props {
  title: string;            // <= 60 chars
  description: string;      // <= 155 chars
  path: string;             // path without language, e.g. "/conditions/skin"
  lang: "hi" | "en";
  image?: string;           // 1200x630
  type?: "website" | "article";
  jsonLd?: object[];
}
const { title, description, path, lang, image = "/og/default.jpg", type = "website", jsonLd = [] } = Astro.props;
const base = "https://drayushihomeocare.pages.dev"; // replace with final domain
const url = `${base}/${lang}${path}`;
const alt = lang === "hi" ? "en" : "hi";
---
<title>{title}</title>
<meta name="description" content={description} />
<link rel="canonical" href={url} />
<link rel="alternate" hreflang={lang === "hi" ? "hi-IN" : "en-IN"} href={url} />
<link rel="alternate" hreflang={alt === "hi" ? "hi-IN" : "en-IN"} href={`${base}/${alt}${path}`} />
<link rel="alternate" hreflang="x-default" href={`${base}/hi${path}`} />
<meta property="og:title" content={title} />
<meta property="og:description" content={description} />
<meta property="og:type" content={type} />
<meta property="og:url" content={url} />
<meta property="og:image" content={`${base}${image}`} />
<meta name="twitter:card" content="summary_large_image" />
{jsonLd.map((o) => <script type="application/ld+json" set:html={JSON.stringify(o)} />)}
```

### 2.4 Structured data templates

Clinic/doctor (home and contact pages). Fill placeholders from the client.

```json
{
  "@context": "https://schema.org",
  "@type": "Physician",
  "name": "Dr. Ayushi HomeoCare",
  "url": "https://<final-domain>/hi/",
  "image": "https://<final-domain>/og/default.jpg",
  "description": "Online homeopathic consultation by Dr. Ayushi Kanojia (BHMS, MD Homeopathy).",
  "telephone": "+91-6390189753",
  "email": "drayushihomoeocare@gmail.com",
  "areaServed": "India",
  "sameAs": ["<instagram>", "<youtube>", "<facebook>", "<google-business>"]
}
```

Also generate: `BlogPosting` (headline, datePublished, author, image), `BreadcrumbList`, and `FAQPage` from the FAQ content.

**Do not** add rating markup (aggregate rating) built from the clinic's own on-site reviews.

### 2.5 Components and behaviour

| Component | Behaviour |
|---|---|
| ConsentBanner | Shown until a choice exists. Buttons: Accept, Reject. Stores `ahc_consent=analytics:1\|0` for 180 days (SameSite=Lax) |
| WhatsAppFab | Link `https://wa.me/916390189753?text=<encoded greeting>`; `data-track="whatsapp_click" data-track-location="fab"` |
| ShareButtons | WhatsApp (`https://wa.me/?text=`), Facebook share URL, copy link; adds UTM parameters (section 8) |
| BookingWidget | Island; steps in section 3.3 |
| ReviewForm | Name, city, rating, comment, consent tick, spam token; posts to `/api/reviews` |

### 2.6 Performance rules

- JavaScript per page under about 100 KB (excluding third-party scripts, which load only after consent).
- Images: AVIF or WebP, explicit width and height, lazy-load below the fold, hero image preloaded.
- One Devanagari font file, subset to needed glyphs.
- No layout shift: reserve space for banner and images.
- Cache: immutable hashed assets for one year; HTML cached at the edge for static pages; blog pages cached with purge on publish.

## 3. Booking design

### 3.1 Configuration (stored in `settings`)

| Key | Default | Meaning |
|---|---|---|
| `window_start` | `15:00` | First slot start (IST) |
| `window_end` | `18:00` | Last slot must end by this time |
| `slot_minutes` | `20` | Slot length |
| `min_lead_minutes` | `120` | Earliest bookable time from now |
| `max_advance_days` | `30` | Latest bookable date |
| `whatsapp_number` | `916390189753` | For message links |
| `notify_email` | doctor's email | Where booking emails go |

### 3.2 Slot generation

IST has no daylight saving, so a fixed +05:30 offset is safe.

```ts
// lib/slots.ts
const IST_MIN = 330;

export const istToUtc = (date: string, hhmm: string): Date => {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - IST_MIN * 60_000);
};

export const todayIst = (now = new Date()): string =>
  new Date(now.getTime() + IST_MIN * 60_000).toISOString().slice(0, 10);

type Cfg = { start: string; end: string; minutes: number; leadMin: number; maxDays: number };

export function generateSlots(
  date: string,
  cfg: Cfg,
  now: Date,
  takenUtcIso: Set<string>,
  blockedDates: Set<string>,
  blockedSlotsUtcIso: Set<string>,
) {
  const today = todayIst(now);
  const last = new Date(istToUtc(today, "00:00").getTime() + cfg.maxDays * 86_400_000);
  if (blockedDates.has(date) || date < today || istToUtc(date, "00:00") > last) return [];

  const slots: { start: string; label: string; available: boolean }[] = [];
  const windowEnd = istToUtc(date, cfg.end).getTime();
  const earliest = now.getTime() + cfg.leadMin * 60_000;

  for (let t = istToUtc(date, cfg.start).getTime(); t + cfg.minutes * 60_000 <= windowEnd; t += cfg.minutes * 60_000) {
    const iso = new Date(t).toISOString();
    const label = new Date(t + IST_MIN * 60_000).toISOString().slice(11, 16); // "HH:MM" IST
    const available = t >= earliest && !takenUtcIso.has(iso) && !blockedSlotsUtcIso.has(iso);
    slots.push({ start: iso, label, available });
  }
  return slots;
}
```

With defaults this yields nine slots: 15:00, 15:20, 15:40, 16:00, 16:20, 16:40, 17:00, 17:20, 17:40.

### 3.3 Booking widget flow

| Step | UI | Calls |
|---|---|---|
| 1 Type | Cards: Video / Audio; New / Follow-up | none |
| 2 Date and time | Month calendar (days with no slots greyed); slot grid | `GET /api/availability?month=YYYY-MM`, `GET /api/slots?date=YYYY-MM-DD` |
| 3 Details | Form with masked inputs; consent tick; spam token | `POST /api/appointments` |
| 4 Confirm | Booking code, summary, WhatsApp message button, add-to-calendar file | none |

Events: `booking_started` (step 1 completed), `booking_submitted` (success), `whatsapp_click` (confirmation button). Event params never contain form values.

### 3.4 Booking code and concurrency

- Format: `AHC-DDMM-HHMM-XX` using the IST date and time of the slot plus two random characters (letters and digits, no look-alikes). Example: `AHC-0912-1620-K7`.
- Double-booking is prevented **in the database** by a partial unique index (section 4). The API inserts and, on a unique-constraint error, returns `409` with a message to pick another slot.

## 4. Database schema (SQLite dialect, compatible with D1)

```sql
-- migrations/0001_init.sql
PRAGMA foreign_keys = ON;

CREATE TABLE appointments (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  booking_code    TEXT NOT NULL UNIQUE,
  slot_start_utc  TEXT NOT NULL,                 -- ISO 8601, e.g. 2026-12-09T10:50:00.000Z
  slot_minutes    INTEGER NOT NULL DEFAULT 20,
  visit_mode      TEXT NOT NULL CHECK (visit_mode IN ('video','audio')),
  patient_type    TEXT NOT NULL CHECK (patient_type IN ('new','followup')),
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','confirmed','completed','cancelled','no_show')),
  lang            TEXT NOT NULL CHECK (lang IN ('hi','en')),
  source          TEXT,                          -- utm_source if available
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- One active booking per slot
CREATE UNIQUE INDEX uq_active_slot
  ON appointments (slot_start_utc)
  WHERE status IN ('pending','confirmed');

CREATE INDEX ix_appt_start ON appointments (slot_start_utc);

CREATE TABLE patient_details (
  appointment_id  INTEGER PRIMARY KEY REFERENCES appointments(id) ON DELETE CASCADE,
  full_name       TEXT NOT NULL,
  phone_e164      TEXT NOT NULL,                 -- +91XXXXXXXXXX
  age             INTEGER NOT NULL CHECK (age BETWEEN 0 AND 120),
  gender          TEXT NOT NULL CHECK (gender IN ('male','female','other')),
  city            TEXT NOT NULL,
  concern         TEXT NOT NULL,
  consent_at      TEXT NOT NULL                  -- when privacy consent was given
);

CREATE TABLE blocked_dates (
  date_ist  TEXT PRIMARY KEY,                    -- YYYY-MM-DD
  reason    TEXT
);

CREATE TABLE blocked_slots (
  slot_start_utc TEXT PRIMARY KEY,
  reason         TEXT
);

CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE blog_posts (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  translation_group TEXT NOT NULL,               -- links Hindi and English versions
  lang              TEXT NOT NULL CHECK (lang IN ('hi','en')),
  slug              TEXT NOT NULL,
  title             TEXT NOT NULL,
  excerpt           TEXT NOT NULL,
  body_md           TEXT NOT NULL,
  cover_image       TEXT,
  category          TEXT,
  author            TEXT NOT NULL DEFAULT 'Dr. Ayushi Kanojia',
  reviewed_by       TEXT,
  status            TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  published_at      TEXT,
  updated_at        TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE (lang, slug)
);

CREATE TABLE reviews (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  city        TEXT,
  rating      INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT NOT NULL,
  tag         TEXT,                              -- e.g. "video consultation"
  consent     INTEGER NOT NULL CHECK (consent = 1),
  status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE admin_users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  failed_logins INTEGER NOT NULL DEFAULT 0,
  locked_until  TEXT,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE sessions (
  token_hash  TEXT PRIMARY KEY,                  -- SHA-256 of the cookie token
  user_id     INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE rate_limits (
  key         TEXT NOT NULL,                     -- e.g. "book:<ip-hash>"
  window_start TEXT NOT NULL,
  count       INTEGER NOT NULL,
  PRIMARY KEY (key, window_start)
);
```

**Retention job:** a scheduled task deletes `patient_details` and related appointments older than the agreed retention period (proposed 24 months) and expired sessions daily.

## 5. API specification

Base path `/api`. JSON in and out. Errors use `{ "error": { "code": "...", "message": "..." } }`.

### 5.1 Public endpoints

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/availability?month=YYYY-MM` | Days that still have free slots | `200 { month, days:[{date, free}] }` | 400 |
| GET | `/slots?date=YYYY-MM-DD` | Slots for a date | `200 { date, slots:[{start, label, available}] }` | 400 |
| POST | `/appointments` | Create booking | `201 { bookingCode, slotStart, visitMode, waLink }` | 400 validation, 409 slot taken, 429 rate limit |
| GET | `/reviews?lang=hi\|en` | Approved reviews | `200 { items, average, count }` | none |
| POST | `/reviews` | Submit review (pending) | `202 { status:"pending" }` | 400, 429 |

`POST /appointments` body:

```json
{
  "slotStart": "2026-12-09T10:50:00.000Z",
  "visitMode": "video",
  "patientType": "new",
  "lang": "hi",
  "fullName": "Rahul S.",
  "phone": "98XXXXXXXX",
  "age": 34,
  "gender": "male",
  "city": "Varanasi",
  "concern": "Short description",
  "consent": true,
  "turnstileToken": "<token>",
  "website": ""
}
```

`website` is a hidden honeypot field and must be empty.

### 5.2 Admin endpoints (session required)

| Method | Path | Purpose |
|---|---|---|
| POST | `/admin/login` | Email and password; sets session cookie |
| POST | `/admin/logout` | Ends session |
| GET | `/admin/appointments?date=YYYY-MM-DD` | List by date (also `?from&to`) |
| PATCH | `/admin/appointments/:id` | Change status |
| POST | `/admin/blocked-dates` | Block a date `{date, reason}` |
| DELETE | `/admin/blocked-dates/:date` | Unblock |
| POST | `/admin/blocked-slots` | Block one slot |
| GET / POST | `/admin/posts` | List, create |
| GET / PUT / DELETE | `/admin/posts/:id` | Read, update, delete |
| POST | `/admin/posts/:id/publish` / `unpublish` | Change status and purge cache |
| GET | `/admin/reviews?status=pending` | Moderation queue |
| PATCH | `/admin/reviews/:id` | Approve or reject |
| GET / PUT | `/admin/settings` | Read or update settings |

Status transitions allowed: `pending → confirmed | cancelled`, `confirmed → completed | cancelled | no_show`. Others return 400.

### 5.3 Validation rules

| Field | Rule |
|---|---|
| `fullName` | 2–80 characters, letters (including Devanagari), spaces, dot, apostrophe, hyphen |
| `phone` | Indian mobile: `^(?:\+91\|91\|0)?[6-9]\d{9}$`; stored as `+91XXXXXXXXXX` |
| `age` | Integer 0–120 |
| `gender` | `male`, `female`, `other` |
| `city` | 2–60 characters |
| `concern` | 5–500 characters, plain text only |
| `consent` | Must be `true` |
| `slotStart` | Must be a valid slot from the slot engine at request time |
| `visitMode`, `patientType`, `lang` | Allowed values only |
| `website` | Must be empty |

```ts
// lib/validate.ts (zod)
import { z } from "zod";
const phone = z.string().regex(/^(?:\+91|91|0)?[6-9]\d{9}$/).transform((p) => "+91" + p.slice(-10));
export const appointmentSchema = z.object({
  slotStart: z.string().datetime(),
  visitMode: z.enum(["video", "audio"]),
  patientType: z.enum(["new", "followup"]),
  lang: z.enum(["hi", "en"]),
  fullName: z.string().trim().min(2).max(80),
  phone,
  age: z.number().int().min(0).max(120),
  gender: z.enum(["male", "female", "other"]),
  city: z.string().trim().min(2).max(60),
  concern: z.string().trim().min(5).max(500),
  consent: z.literal(true),
  turnstileToken: z.string().min(1),
  website: z.string().max(0),
});
```

### 5.4 Create-appointment algorithm

1. Check origin and content type; apply rate limit (for example 5 requests per 15 minutes per IP hash).
2. Verify spam token; reject if the honeypot has a value.
3. Validate body.
4. Re-run slot generation for the date; reject if the slot is not available.
5. In one transaction: insert appointment, insert patient details.
6. On unique-index violation return `409`.
7. Send email to the doctor (asynchronous; failure is logged and retried, never blocks the response).
8. Return booking code and WhatsApp link.

## 6. Authentication and sessions

| Item | Design |
|---|---|
| Account | One admin user created by a setup script; password chosen by the doctor |
| Password hashing | Slow, salted hash (PBKDF2-SHA256 with a high iteration count on Workers, or scrypt/argon2 on Node; tune to runtime limits) |
| Login | Constant-time compare; 5 failed attempts lock the account for 15 minutes |
| Session | 256-bit random token; only its SHA-256 is stored; cookie `ahc_session` with `HttpOnly; Secure; SameSite=Lax; Path=/`; 12-hour expiry |
| CSRF | State-changing admin calls require same-origin and a custom header; SameSite cookie as a second layer |
| Logout and expiry | Delete session row; daily cleanup |
| Optional enhancement | Two-step login |

Middleware blocks every `/admin/*` page and `/api/admin/*` call without a valid session and adds `X-Robots-Tag: noindex`.

## 7. Notifications

### 7.1 Doctor email (launch version)

Subject: `New booking AHC-0912-1620-K7 – Wed 9 Dec, 4:20 PM (video)`
Body: booking code, date, time, mode, patient type, name, phone, city, concern, link to admin list. Plain text and simple HTML. Sent through the chosen email provider's HTTPS API; three retries with backoff.

### 7.2 WhatsApp link (launch version)

```ts
// lib/whatsapp.ts
export const waLink = (number: string, text: string) =>
  `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

export const bookingMessage = (lang: "hi" | "en", code: string, whenLabel: string) =>
  lang === "hi"
    ? `नमस्ते डॉ. आयुषी, मैंने ${whenLabel} के लिए अपॉइंटमेंट बुक की है। बुकिंग ID: ${code}`
    : `Hello Dr. Ayushi, I have booked an appointment for ${whenLabel}. Booking ID: ${code}`;
```

### 7.3 Reminders (optional enhancement)

Scheduled job every 10 minutes finds appointments starting in about 24 hours and 1 hour and sends a pre-approved WhatsApp utility template (with SMS fallback if configured). Needs WhatsApp provider setup, template approval and, for SMS, DLT registration. Records sent reminders to avoid duplicates.

## 8. Analytics and tracking design

### 8.1 Consent logic

```ts
// lib/track.ts (browser)
const hasConsent = () => document.cookie.includes("ahc_consent=analytics:1");

export function loadAnalytics() {
  if (!hasConsent()) return;
  // 1) GA4 gtag.js with Consent Mode default "denied" updated to "granted"
  // 2) Clarity script
  // Scripts are injected here only; they are not in the static HTML.
}

const ALLOWED = new Set(["location", "platform", "lang", "page_type", "slug"]);

export function track(name: string, params: Record<string, string> = {}) {
  if (!hasConsent() || typeof window.gtag !== "function") return;
  const clean = Object.fromEntries(Object.entries(params).filter(([k]) => ALLOWED.has(k)));
  window.gtag("event", name, clean);
}

document.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
  if (!el) return;
  track(el.dataset.track!, { location: el.dataset.trackLocation ?? "", platform: el.dataset.trackPlatform ?? "" });
});
```

### 8.2 Event catalogue

| Event | When | Parameters |
|---|---|---|
| `booking_started` | Visitor completes step 1 | `lang` |
| `booking_submitted` | Booking saved | `lang` (never name, phone, concern) |
| `whatsapp_click` | Any WhatsApp link | `location` (fab, header, confirmation, footer) |
| `call_click` | Tap-to-call | `location` |
| `social_click` | Social profile link | `platform` |
| `share_click` | Share button | `platform`, `page_type` |
| `language_switch` | Language switch | `lang` (target) |
| `blog_read` | 60% scroll on a post | `slug` |
| `cta_click` | Book buttons | `location` |

Mark each as a key event (conversion) in Google Analytics: `booking_submitted`, `whatsapp_click`, `call_click`.

### 8.3 Privacy controls

- Clarity: add its mask attribute to the booking form wrapper and review form; do not load Clarity or GA on `/admin` or `/api` paths.
- Strip query strings that could carry personal data before sending page URLs.
- Anonymise IP and keep data retention at the shortest sensible setting in each tool.
- Booking details live only in the database.

### 8.4 UTM convention

`?utm_source=<instagram|facebook|youtube|whatsapp|google_business>&utm_medium=<social|bio|share|profile>&utm_campaign=<yyyy-mm-topic>`

The booking API stores `source` (the `utm_source` captured in a first-party session cookie) with the appointment so that bookings can be matched to channels without sending personal data to analytics.

### 8.5 Optional enhancement: first-party dashboard

Table `page_events(id, ts, page, event, lang, source, device_class, city_bucket)` written by `POST /api/events` only after consent; admin charts for visitors, sources, top pages, clicks and booking funnel. City comes from the edge location header, not from storing the IP.

## 9. Reviews design

| Step | Behaviour |
|---|---|
| Submit | Public form; consent tick required; spam token; saved as `pending` |
| Notify | Email to the doctor (optional) |
| Moderate | Admin approves or rejects; edits are not allowed except hiding a name |
| Display | Approved only; average rating computed on the server; no rating markup in structured data |
| Content rule | Admin screen shows a checklist: no cure claims, no guarantees, no before/after statements, no third-party names |

Launch reviews: curated experience-only comments supplied or approved by the doctor with patient consent. Demo placeholders must be removed before go-live.

## 10. Blog design

- Markdown body rendered with a sanitising renderer; raw HTML disabled; images served from the site with required alt text.
- Slug unique per language; Hindi and English versions linked by `translation_group` and shown as alternates.
- Publish sets `published_at`, updates the sitemap source and purges cached blog URLs.
- Reading time and table of contents generated at render time.
- Each post ends with a Book box and the medical disclaimer.

## 11. Security implementation

### 11.1 Headers (middleware)

| Header | Value (summary) |
|---|---|
| Content-Security-Policy | `default-src 'self'`; scripts from self plus Google Tag Manager/Analytics, Clarity and Turnstile domains; images self plus data URIs and analytics pixels; frames only Turnstile; `object-src 'none'`; `base-uri 'self'`; `frame-ancestors 'none'` |
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | Deny camera, microphone, geolocation, payment unless needed |
| X-Robots-Tag | `noindex` on `/admin` and `/api` |

### 11.2 Other controls

| Threat | Control |
|---|---|
| Injection | Parameterised queries only; schema validation on every input |
| XSS | Output encoding; sanitised Markdown; strict CSP |
| Spam and abuse | Spam token, honeypot, rate limits, optional blocklist |
| Brute force | Login lockout and rate limit |
| Data exposure | Admin-only endpoints; error messages without internals; logs exclude personal fields |
| Dependency risk | Lockfile, automated vulnerability alerts, update monthly |
| Secrets | Platform secret store; `.env` files git-ignored |

## 12. Error handling and logging

| Case | User sees | System does |
|---|---|---|
| Validation error | Field-level message in the selected language | `400`, no personal data logged |
| Slot taken | "This slot was just booked. Please choose another." and refreshed slots | `409` |
| Rate limited | "Too many attempts. Try again in a few minutes." | `429` |
| Server error | Friendly message with WhatsApp contact link | `500`, error id logged |
| Email failure | Booking still succeeds | Retry; alert if all retries fail |

Logs: timestamp, route, status, error id, anonymised IP hash. Never log names, phone numbers or concern text.

## 13. Configuration and secrets

| Variable | Purpose |
|---|---|
| `SITE_URL` | Canonical base URL |
| `DB` (binding) or `DATABASE_PATH` | Database connection |
| `SESSION_SECRET` | Signing and hashing pepper |
| `EMAIL_API_KEY`, `EMAIL_FROM`, `NOTIFY_EMAIL` | Email provider |
| `TURNSTILE_SECRET`, `TURNSTILE_SITE_KEY` | Spam protection |
| `GA_MEASUREMENT_ID`, `CLARITY_PROJECT_ID` | Analytics IDs |
| `BACKUP_BUCKET` and credentials | Nightly backup target |

## 14. Testing design

### 14.1 Test levels

| Level | Tool (suggested) | Coverage |
|---|---|---|
| Unit | Vitest | Slot generation, phone normalisation, validation, booking code, status transitions |
| API integration | Vitest plus a test database | All endpoints, including concurrent booking of the same slot |
| End-to-end | Playwright | Booking flow in both languages, admin flow, language switch, consent banner |
| Accessibility | axe (automated) plus manual keyboard pass | All templates |
| Performance | Lighthouse CI | Home, condition page, booking, blog post |
| SEO checks | Crawler plus Search Console inspection | Titles, canonicals, alternates, sitemap, structured data |
| Security | Manual OWASP-style checklist | Headers, auth, validation, rate limits |
| UAT | Scripted by doctor | Section 14.3 |

### 14.2 Key test cases

| ID | Case | Expected |
|---|---|---|
| T-01 | Request slots for a normal day | Nine slots, in order, IST labels |
| T-02 | Slot within minimum lead time | Shown as unavailable |
| T-03 | Date in the past or beyond max advance | No slots |
| T-04 | Blocked date | No slots |
| T-05 | Two simultaneous bookings for one slot | One `201`, one `409` |
| T-06 | Cancel booking then rebook same slot | Allowed; new booking code |
| T-07 | Invalid phone number | `400` with message |
| T-08 | Consent not ticked | `400` |
| T-09 | Honeypot filled | Rejected silently |
| T-10 | Six rapid submissions from one IP | Rate limit `429` |
| T-11 | Admin pages without login | Redirect to login or `401` |
| T-12 | Five wrong passwords | Account locked 15 minutes |
| T-13 | Reject consent banner | No analytics requests in network log |
| T-14 | Accept consent, click WhatsApp | `whatsapp_click` event with no personal data |
| T-15 | Approve a review | Appears on site; rejected one does not |
| T-16 | Publish a post | Appears in blog list and sitemap; unpublish removes it |
| T-17 | Language switch on each template | Lands on same page in other language |
| T-18 | Hindi rendering on Android Chrome and iOS Safari | Correct conjuncts and vowel marks |
| T-19 | Lighthouse thresholds | Meet BRD targets |
| T-20 | Backup restore | Restored data matches source |

### 14.3 UAT script (doctor)

1. Book a video slot for tomorrow in Hindi; check the email arrives.
2. Book the same slot from a second phone; confirm it is refused.
3. Log in, mark one booking confirmed and one cancelled; block a day.
4. Write and publish a short post; open it on the phone; share it on WhatsApp and check the preview card.
5. Submit and approve a test review.
6. Accept and reject the cookie banner; confirm behaviour.

## 15. Build, release and operations

### 15.1 CI/CD

| Stage | Steps |
|---|---|
| Pull request | Lint, type check, unit and integration tests, build, preview deployment, Lighthouse CI |
| Merge to main | Same checks, then deploy to production after manual approval |
| Rollback | Redeploy previous release; database changes are additive where possible |

### 15.2 Database migrations

Numbered SQL files in `migrations/`, applied in order by CI or a command; never edited after release. A new migration is needed for each schema change.

### 15.3 Backups

Nightly job exports the database to private storage, retained 30 days; restore tested before go-live and quarterly after.

### 15.4 Monitoring

Uptime check on the home page and booking API every 5 minutes with email or WhatsApp alert; error tracking on a free tier; monthly review of Search Console and analytics.

### 15.5 Hosting configuration checklist (scope of the one-time ₹5,000 hosting setup)

Applies to every hosting plan unless marked. This work is separate from development and is invoiced at go-live.

| # | Task | Plan 1 (Cloudflare) | Plans 2 and 3 (cloud server) |
|---|---|---|---|
| 1 | Create hosting account in the clinic's name; add developer as a collaborator, not the owner | Yes | Yes |
| 2 | Connect the final domain; DNS records; www and non-www redirect | Yes | Yes |
| 3 | HTTPS certificate and automatic renewal; HSTS | Yes (automatic) | Yes (reverse proxy handles renewal) |
| 4 | Create the production database; apply migrations; create the admin account | Yes (D1) | Yes (SQLite file on the server's storage) |
| 5 | Store secrets (session secret, email key, spam-protection key) in the platform's secret store | Yes | Yes (environment file with restricted permissions, not in the repository) |
| 6 | Email sending: verify sender domain; send a test booking email | Yes | Yes |
| 7 | Daily backup job; test one restore | Yes (export to storage) | Yes (cron job to object storage) |
| 8 | Uptime monitor and alert contact | Yes | Yes |
| 9 | Security settings: headers, rate limits, bot protection | Yes | Yes |
| 10 | Server build: Ubuntu LTS, Node.js LTS, process manager (systemd), reverse proxy (Caddy or Nginx) | n/a | Yes |
| 11 | Server hardening: key-only SSH, firewall allowing only ports 80, 443 and SSH, automatic security updates, non-root app user, log rotation | n/a | Yes |
| 12 | Deployment pipeline from GitHub to production (platform integration or SSH deploy with a restricted key) | Yes | Yes |
| 13 | Update schedule and alert rules documented (monthly patch window; who is notified) | Yes | Yes |
| 14 | Admin guide: how to log in, add blocked days, publish a post, approve a review; what to do if the site is down | Yes | Yes |

Plans 2 and 3 need ongoing patching, backup checks and monitoring; these are covered by the Basic maintenance plan or higher, not by the one-time setup.

## 16. Traceability

| BRD requirement group | LLD section |
|---|---|
| FR-PUB | 1, 2 |
| FR-BKG | 3, 4, 5, 7 |
| FR-BLG | 4, 10 |
| FR-SEO | 2.3, 2.4, 2.6 |
| FR-SOC | 2.5, 8.4 |
| FR-ANL | 8 |
| FR-REV | 9 |
| FR-ADM | 5.2, 6 |
| NFR | 2.6, 11, 12, 14, 15 |

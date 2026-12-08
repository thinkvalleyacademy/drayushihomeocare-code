# High-Level Design (HLD)

**Project:** Dr. Ayushi HomeoCare: Patient-Reach Website
**Version:** 1.1 (Draft)  |  **Date:** 7 December 2026
**Inputs:** 01 BRD  |  **Next:** 03 LLD, 04 Development Plan

---

## 1. Purpose and scope

This document describes the overall architecture that meets the BRD: components, how they interact, technology choices, deployment, security and cost. Detailed schemas, APIs and code-level design are in the LLD.

## 2. Architecture goals

| Goal | Meaning for design |
|---|---|
| Reach | Fast, crawlable, shareable pages; SEO and social cards built in |
| Low cost | Free tiers wherever possible; no server to manage by default |
| Simplicity | One codebase, one deployment, small team, AI-assisted build |
| Privacy | Collect the minimum; no health data in analytics; consent first |
| Portability | Runs on Cloudflare by default and can move to a cloud server (OCI free tier or a paid server) with small changes |
| Maintainability | Standard tools, clear folder structure, documented |

## 3. System context

```mermaid
flowchart LR
  V[Patient / Visitor] -->|HTTPS| CDN[Cloudflare CDN and WAF]
  A[Doctor / Clinic staff] -->|HTTPS| CDN
  CDN --> APP[Website and API<br/>Astro hybrid app]
  APP --> DB[(SQL database<br/>SQLite-compatible)]
  APP --> MAIL[Transactional email service]
  V -.->|after consent| GA[Google Analytics]
  V -.->|after consent| CL[Microsoft Clarity]
  V -->|click-to-chat| WA[WhatsApp]
  V --> SM[Instagram / YouTube / Facebook]
  G[Google Search and Business Profile] -->|crawl and listing| CDN
```

## 4. Logical architecture

```mermaid
flowchart TB
  subgraph Client[Browser]
    UI[Public pages: Hindi and English]
    BW[Booking widget]
    AD[Admin screens]
    TR[Consent and tracking helper]
  end
  subgraph App[Application]
    PG[Page rendering: static and on-demand]
    API[REST endpoints]
    AU[Auth and sessions]
    SL[Slot engine]
    BL[Blog service]
    RV[Review service]
    NT[Notification service]
  end
  subgraph Data[Data]
    DB[(Database)]
    BK[Nightly backup storage]
  end
  UI --> PG
  BW --> API
  AD --> API
  API --> AU
  API --> SL
  API --> BL
  API --> RV
  API --> NT
  SL --> DB
  BL --> DB
  RV --> DB
  AU --> DB
  DB --> BK
  TR --> GA2[GA4 and Clarity]
```

### Component responsibilities

| Component | Responsibility |
|---|---|
| Public pages | Home, about, services, condition pages, FAQ, contact, legal, blog; bilingual; SEO tags and structured data |
| Booking widget | Choose type, date, slot; submit patient form; show confirmation |
| Admin screens | Login, today's list, status updates, blocked days, blog editor, review moderation, settings |
| Slot engine | Generates available slots from working window, blocked days, existing bookings and lead-time rules |
| Auth and sessions | Single-role admin login, session cookie, rate-limited |
| Blog service | CRUD for posts (Markdown), publish state, cache refresh |
| Review service | Store submissions, moderation state, approved list |
| Notification service | Email to the doctor on new booking; builds WhatsApp message links |
| Consent and tracking helper | Cookie consent; loads GA4 and Clarity only after consent; sends allow-listed events |

## 5. Technology choices (decision records)

| ID | Decision | Reason | Alternative |
|---|---|---|---|
| ADR-1 | **Astro** in hybrid mode (static pages plus on-demand pages) with small **Preact** islands for the booking widget and admin tables | Ships very little JavaScript, which helps speed and SEO; strong i18n and sitemap support | Next.js (heavier, more to learn for a small site) |
| ADR-2 | **API as Astro endpoints** in the same app | One codebase and one deployment; fewer moving parts | Separate Node API (more to host and secure) |
| ADR-3 | **SQLite-compatible SQL** behind a small data-access interface | Works with Cloudflare D1 and with a SQLite file on a VM; simple, cheap | Postgres (more power than needed at this scale) |
| ADR-4 | **Default hosting: Cloudflare** (Pages and Workers plus D1) | Free tier is enough for one clinic; no server patching | **Cloud server**: OCI free-tier VM (Plan 2) or paid cloud server (Plan 3); see section 9 for trade-offs |
| ADR-5 | **No patient login in the launch version** | Keeps health data collection minimal and scope within budget | Patient accounts later |
| ADR-6 | **WhatsApp click-to-chat**, not the WhatsApp API, in the launch version | Free and quick; the API adds per-message cost and setup | API with reminders as an optional enhancement |
| ADR-7 | **GA4 plus Clarity**, both consent-gated | Free, covers traffic and click behaviour | First-party dashboard as an optional enhancement |
| ADR-8 | **Transactional email provider with a free tier** for doctor notifications | Reliable delivery without running a mail server | Direct SMTP |
| ADR-9 | **Cloudflare Turnstile** (or similar) for spam protection | Low friction compared with image puzzles | Honeypot only |
| ADR-10 | **Content in Markdown** (condition pages in files, blog in database) | Easy for the developer to author; doctor edits blog in admin | Headless CMS (extra cost and learning) |

## 6. Data architecture (high level)

```mermaid
erDiagram
  APPOINTMENT {
    int id PK
    string booking_code
    datetime slot_start_utc
    string visit_mode
    string patient_type
    string status
  }
  PATIENT_DETAILS {
    int appointment_id FK
    string name
    string phone
    int age
    string gender
    string city
    string concern
  }
  BLOCKED_DATE {
    string date PK
    string reason
  }
  BLOG_POST {
    int id PK
    string slug
    string lang
    string status
  }
  REVIEW {
    int id PK
    int rating
    string status
  }
  ADMIN_USER {
    int id PK
    string email
  }
  SESSION {
    string id PK
    int user_id FK
  }
  APPOINTMENT ||--|| PATIENT_DETAILS : has
  ADMIN_USER ||--o{ SESSION : opens
```

**Data classification**

| Data | Sensitivity | Handling |
|---|---|---|
| Patient name, phone, age, gender, city, concern | High (personal and health-related) | Stored only in the application database; encrypted in transit; admin-only access; never sent to analytics or logs |
| Reviews | Medium | Public only after approval and consent |
| Blog and page content | Public | n/a |
| Analytics events | Low (anonymous, consent-based) | Handled by Google Analytics and Clarity |

## 7. Key flows

### 7.1 Booking

```mermaid
sequenceDiagram
  actor P as Patient
  participant W as Website
  participant API as API
  participant DB as Database
  participant M as Email service
  actor D as Doctor
  P->>W: Choose type, date
  W->>API: GET slots for date
  API->>DB: Read bookings, blocked dates
  DB-->>API: Data
  API-->>W: Available slots
  P->>W: Pick slot, fill form, consent
  W->>API: POST appointment
  API->>DB: Insert (unique slot rule)
  alt Slot already taken
    DB-->>API: Conflict
    API-->>W: 409 slot taken, refresh slots
  else Saved
    API->>M: Email doctor
    API-->>W: Booking code and details
    W-->>P: Confirmation page and WhatsApp link
  end
  D->>API: Open today's list, update status
```

### 7.2 Consent-gated analytics

```mermaid
sequenceDiagram
  actor P as Visitor
  participant B as Browser
  participant GA as GA4 and Clarity
  P->>B: Open page
  B->>B: Read consent cookie
  alt No choice yet
    B-->>P: Show banner
    P->>B: Accept or Reject
  end
  alt Accepted
    B->>GA: Load scripts, send page view
    P->>B: Click WhatsApp or Book
    B->>GA: Send event (no personal data)
  else Rejected
    B->>B: Load nothing
  end
```

### 7.3 Blog publish and share

```mermaid
sequenceDiagram
  actor D as Doctor
  participant A as Admin
  participant API as API
  participant DB as Database
  participant C as CDN cache
  D->>A: Write post (Hindi/English), publish
  A->>API: Save post
  API->>DB: Store as published
  API->>C: Purge cached blog pages
  Note over D,C: Post gets SEO tags, share card and sitemap entry
  D->>D: Share link on WhatsApp, Facebook, Instagram (tagged link)
```

## 8. Integration view

| System | Purpose | When | Method |
|---|---|---|---|
| WhatsApp | Chat and booking messages | Launch | Click-to-chat links |
| Email service | Doctor notifications | Launch | HTTPS API or SMTP |
| Google Analytics | Traffic and conversions | Launch | Script after consent |
| Microsoft Clarity | Heatmaps and click maps | Launch | Script after consent |
| Google Search Console | Indexing and search data | Launch | Verification tag and sitemap |
| Google Business Profile | Local listing and reviews | Launch | Manual setup guidance |
| Meta Business Suite | Free scheduling for Facebook and Instagram | Launch | Used manually by client |
| WhatsApp Business API and SMS gateway | Automatic reminders | Optional | Provider API and scheduled job |
| Meta Graph API | Auto-publish | Optional | App review required |
| Payment gateway | UPI payments | Optional | Provider checkout |

## 9. Deployment architecture

The client chooses one of three hosting plans. The application is the same in all three; only where it runs changes.

### Plan 1 (default, recommended): Managed hosting on Cloudflare

```mermaid
flowchart LR
  U[Users] --> E[Cloudflare edge: DNS, CDN, WAF, TLS]
  E --> P[Pages and Workers: Astro app]
  P --> D1[(D1 database)]
  P --> ST[(Storage for nightly exports)]
  GH[GitHub repository] -->|CI/CD| P
```

### Plans 2 and 3: Cloud server (OCI free tier, or a paid cloud server)

```mermaid
flowchart LR
  U[Users] --> E[Cloudflare DNS and proxy]
  E --> N[Reverse proxy on VM: TLS, headers]
  N --> NODE[Node.js: Astro app]
  NODE --> S[(SQLite file on block storage)]
  S --> BK[(Nightly backup to object storage)]
  GH[GitHub Actions] -->|SSH deploy| NODE
```

| Factor | Plan 1: Managed (Cloudflare) | Plan 2: Cloud server, free plan (OCI) | Plan 3: Paid cloud server |
|---|---|---|---|
| Hosting cost | ₹0 per year | ₹0 within free limits (confirm current allowance) | About ₹500–1,500 per month (estimate; confirm with chosen provider) |
| Server upkeep (patches, firewall, backups) | None | Needed | Needed |
| Maintenance plan | Optional | Basic recommended | Basic or higher |
| Scaling | Automatic | Manual, limited by free allowance | Manual; resize server as needed |
| Main risk | Provider limits on free tier | Free-tier account or capacity issues; single machine failure | Single machine failure; recurring cost |
| Best for | One clinic starting out | Clinic that wants its own server at no server cost | Higher traffic, or no free-plan limits |

**Hosting configuration scope (one-time ₹5,000, same for every plan):** account in the clinic's name; domain connection and HTTPS; database; booking-email alerts; daily backups; uptime alerts; security settings (firewall and key-only access on server plans); update schedule; admin guide. Detailed checklist in LLD section 15.5.

Free-plan limits and server prices change; confirm them when the plan is chosen.

Environments: local, preview (per pull request), production. A separate staging site is optional.

## 10. Security architecture

| Layer | Control |
|---|---|
| Transport | HTTPS only; HSTS |
| Edge | WAF rules, bot and rate limiting, DDoS protection |
| Application | Input validation on every endpoint; output encoding; spam token and honeypot; rate limits on booking, review and login |
| Authentication | Admin password hashed with a slow hash; random session token in an HttpOnly, Secure cookie; short session life; login lockout |
| Authorisation | Admin endpoints require a valid session; public endpoints return only what the page needs |
| Browser | Content Security Policy that allows only needed domains; frame, referrer and content-type headers |
| Data | Minimal fields; no health data in logs or analytics; daily backups; retention and deletion process |
| Secrets | Stored in platform secret storage, never in the repository |
| Dependencies | Pinned versions; automated vulnerability alerts |

**Privacy by design:** consent-gated analytics, masked booking form in Clarity, Clarity disabled on admin pages, privacy policy linked from the form.

## 11. SEO and discoverability architecture

| Area | Design |
|---|---|
| URL structure | `/hi/...` and `/en/...` with readable slugs; root page chooses default language |
| Language signals | Alternate-language tags for each page pair, plus a default |
| Rendering | Core pages pre-built (fast and crawlable); blog rendered on demand with edge caching and purge on publish |
| Metadata | Page-specific title, description, canonical, preview image |
| Structured data | Clinic/doctor details, blog posts, breadcrumbs. Reviews on the clinic's own site are **not** marked up with rating schema because search engine guidelines treat self-published review markup as self-serving |
| Crawl files | Sitemap with language alternates; robots rules that block admin and API paths |
| Speed | Image optimisation, one subset Hindi web font, minimal JavaScript, caching headers |
| Local | Google Business Profile and a service-area statement (online care, serves patients across India) |
| Content engine | Blog and condition pages written for patient questions in Hindi and English; internal links to Book |

Note: rich-result displays for FAQ markup are limited by search engines, so FAQ markup is helpful for understanding but should not be promised as a visible benefit.

## 12. Analytics and visitor information architecture

| Question the clinic asks | Source |
|---|---|
| How many visitors, from where (city), on which device? | Google Analytics |
| Which pages and buttons get clicks? | Clarity heatmaps and GA events |
| Which channel brings patients (Google, Instagram, WhatsApp share)? | Tagged links plus GA source reports |
| How many started and finished booking? | Events: booking started and submitted, plus actual bookings in the database |
| Which pages lose visitors? | Clarity recordings (masked) and GA page reports |

Event naming and allowed fields are in the LLD. No names, phone numbers or health text are ever sent.

## 13. Non-functional design

| Attribute | Approach |
|---|---|
| Performance | Static-first pages, CDN caching, small JavaScript, optimised images |
| Scalability | Traffic for one clinic is small; the edge platform scales automatically; the database is only used for bookings, blog and reviews |
| Availability | CDN-backed; uptime monitor; database backups; rollback by redeploying the previous version |
| Observability | Platform logs, uptime alerts, error tracking on a free tier, weekly check of Search Console |
| Backup and recovery | Nightly database export retained 30 days; restore tested before go-live; target recovery within one business day |
| Accessibility | Semantic HTML, labels, contrast, keyboard support, tested with an automated checker and manual pass |

## 14. Cost view

| Category | Item | Cost |
|---|---|---|
| Development (one-time, developer) | Launch version | ₹49,700 (142 hours at ₹350/hr); the ₹50,000 budget covers development only |
| Hosting-related (separate) | Configuration and maintenance setup | ₹5,000 one-time |
| Hosting-related (client, provider) | Plan 1 / Plan 2 / Plan 3 | ₹0 / ₹0 within free limits / about ₹500–1,500 per month |
| Hosting-related (client, registrar) | Domain | About ₹700–1,500 per year |
| Hosting-related (developer, optional) | Maintenance plan | ₹2,000 / ₹5,000 / ₹10,000 per month |
| Reachability enhancements (optional) | Reminders, dashboard, auto-publish, reschedule, newsletter, payments, extra pages, monthly search plan | Priced separately (see BRD section 6.3) |
| Third party (client) | WhatsApp, SMS, payment fees, ads | Usage-based; re-check rates at signup |
| Free | Analytics, Clarity, Search Console, Business Profile | ₹0 |

Any other extra work is quoted first and charged at ₹350 per hour after written approval.

## 15. Risks and open design points

| Item | Note |
|---|---|
| Free-tier limits change | Re-check Cloudflare, OCI and email limits at build time; keep the app portable |
| Server plans need upkeep | Plans 2 and 3 need patching, firewall and backup care; recommend the Basic maintenance plan or higher |
| Email delivery | Use a provider with a free tier and verify the sending domain to avoid spam folders |
| Meta review for auto-publish | Timing is outside the team's control; keep it as an optional enhancement |
| Health-data regulation | Legal review of privacy policy and consent wording before launch |
| Single admin account | Acceptable for one clinic; add two-step login as an optional enhancement |

## 16. Traceability to BRD

| BRD area | Covered by |
|---|---|
| Public site, language | Sections 4, 5 (ADR-1), 11 |
| Booking | Sections 4, 6, 7.1 |
| Blog and SEO | Sections 7.3, 11 |
| Analytics and visitor information | Sections 7.2, 12 |
| Social | Sections 8, 11 |
| Reviews and admin | Sections 4, 6, 10 |
| Non-functional | Sections 10, 13 |

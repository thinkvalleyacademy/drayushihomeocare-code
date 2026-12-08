# Business Requirements Document (BRD)

**Project:** Dr. Ayushi HomeoCare: Patient-Reach Website
**Client:** Dr. Ayushi Kanojia, BHMS, MD (Homeopathy), NIH Kolkata; Resident Medical Officer, Government of Uttar Pradesh
**Version:** 1.1 (Draft for client review)
**Date:** 7 December 2026
**Prepared by:** [Developer / Agency name]
**Related documents:** 02 HLD, 03 LLD, 04 Development Plan

| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 07-Dec-2026 | [Name] | First draft from demo review and client discussions |
| 1.1 | 07-Dec-2026 | [Name] | Cost model split into development, hosting-related and reachability enhancements; ₹50,000 confirmed as development only; hosting plans (including cloud server) and ₹5,000 hosting setup added; later-phase items renamed optional enhancements |

---

## 1. Purpose

This document defines **what** the client needs from the new website and **why**. It is the agreed baseline for design, development, testing and change control. Technical design is in the HLD and LLD.

## 2. Background

Dr. Ayushi Kanojia offers online homeopathic consultations (audio and video) for children, adults and elders, between **3 PM and 6 PM**. A demo site exists at `https://drayushihomeocare.pages.dev` (bilingual Hindi/English, booking and reviews shown as sample screens).

| Item | Value |
|---|---|
| Phone / WhatsApp | +91 63901 89753 |
| Email | drayushihomoeocare@gmail.com |
| Consultation window | 3 PM to 6 PM (IST) |
| Mode | Online only (audio and video call) |
| Reference site studied | homeopathyheals.in (features only, no content copied) |

## 3. Business problem and goal

**Problem:** Patients mostly find clinics through Google, Instagram, YouTube and word of mouth, then check reviews before calling. Today the clinic has no measurable online presence, bookings need phone calls, and there is no visibility into who visits.

**Main goal (client's stated priority): increase customer reach.** Every design decision is judged against this goal.

## 4. Business objectives and success measures

| ID | Objective | How it is measured | Target |
|---|---|---|---|
| BO-1 | Be found on Google and social media | Search impressions and clicks (Search Console); visits by source | Baseline in first 30 days; targets agreed after baseline |
| BO-2 | Turn visitors into booked consultations | Bookings ÷ unique visitors; WhatsApp and call clicks | Baseline in first 30 days; targets agreed after baseline |
| BO-3 | Build trust before the first call | Credentials, approved reviews, clear doctor profile | Live at launch |
| BO-4 | Reduce phone back-and-forth | Share of bookings made through the site | Baseline in first 30 days |
| BO-5 | Understand visitors and improve the site | Monthly report: visits, cities, devices, top pages, clicks | Delivered monthly |

> Numeric targets are intentionally left open until real data exists. Nobody can honestly promise search rankings or patient numbers; SEO results build over months with regular content.

## 5. Stakeholders

| Role | Name | Responsibility |
|---|---|---|
| Client / approver | Dr. Ayushi Kanojia | Content, credentials, approvals, UAT sign-off |
| Developer / delivery lead | [Name] | Design, build, testing, deployment, handover |
| Designer (part-time) | [Name or same as developer] | UI design |
| QA (part-time) | [Name or same as developer] | Test execution |
| Clinic assistant (if any) | [Name] | Day-to-day booking list use |

## 6. Scope

### 6.1 In scope: development (launch version; fixed price ₹49,700 within the ₹50,000 development budget, 6 weeks)

1. Bilingual public website (Hindi and English) with SEO-ready structure
2. Online booking (slot selection, patient form, confirmation, doctor's booking list, day blocking)
3. Blog with a simple editor, plus three launch posts
4. Technical SEO, Google Business Profile guidance, Search Console setup
5. Analytics: Google Analytics, Microsoft Clarity heatmaps, click and conversion tracking, consent banner
6. Social media connection: profile links, share buttons, preview cards, tagged links, 30-day content calendar
7. Curated patient reviews section with moderation of new submissions
8. Production release, training, handover documents, two weeks of post-launch fixes

> **Commercial model.** The ₹50,000 budget covers **development only**. Hosting configuration and running costs (section 6.2) and reachability enhancements (section 6.3) are priced separately, and any other extra work is quoted first and charged at ₹350 per hour after written approval.

### 6.2 Hosting-related scope and cost (separate from development)

| Item | Cost | Notes |
|---|---|---|
| Hosting configuration and maintenance setup (one-time) | **₹5,000** | Hosting account in the clinic's name; domain connection and HTTPS; database; booking-email alerts; daily backups; uptime alerts; security settings; update schedule; admin guide. Same charge for any hosting plan |
| Hosting plan (client chooses one, see below) | ₹0 to about ₹1,500 per month | Paid to the provider |
| Domain name | About ₹700–1,500 per year | Paid to the registrar |
| Maintenance plan (optional; recommended for server plans) | ₹2,000 / ₹5,000 / ₹10,000 per month | Paid to the developer |

**Hosting plans**

| Plan | Description | Hosting cost | Upkeep |
|---|---|---|---|
| **Plan 1: Managed hosting** (recommended) | Cloudflare free plan; no server to manage | ₹0 per year | None needed |
| **Plan 2: Cloud server, free plan** | Server on Oracle Cloud (OCI) free tier | ₹0 within free limits | Needed (updates, security, backups); Basic maintenance recommended |
| **Plan 3: Paid cloud server** | Dedicated cloud server with no free-plan limits | About ₹500–1,500 per month (estimate; confirmed when a provider is chosen) | Needed; Basic maintenance or higher |

**Maintenance plans**

| Plan | Includes | Price |
|---|---|---|
| Basic | Monitoring, backups, security updates, 2 hours of content changes per month | ₹2,000 per month |
| Standard | Basic plus 8 hours per month and a monthly visitors and bookings report | ₹5,000 per month |
| Growth | Standard plus 16 hours per month, blog posts and search work | ₹10,000 per month |

The first two weeks after launch are free. Free plans have limits; if the clinic outgrows one, the provider charges at actual cost and the client is told first.

### 6.3 Website reachability enhancements (optional, priced separately)

| Enhancement | Helps reach by | One-time cost |
|---|---|---|
| Automatic WhatsApp/SMS reminders | Fewer missed appointments, more follow-ups | ₹12,000 |
| Built-in visitor dashboard | Shows visitors, cities, top pages, clicks, bookings | ₹5,600 |
| Auto-publish to Facebook and Instagram | Write once, post everywhere | ₹9,800 |
| Patient self-service reschedule and cancel | Easier rebooking | ₹4,200 |
| Newsletter sign-up | Keeps patients engaged | ₹2,800 |
| UPI payment and receipts | Convenience at booking | ₹10,000 |
| Extra condition or service pages (Hindi and English) | More topics for search engines to show | ₹1,500 per page |
| Monthly search and content plan (2–4 posts and a report) | Steady growth in search and social reach | ₹3,500–6,000 per month |
| Paid ads management (Google, Instagram, Facebook) | Faster reach for new services | Management fee on request; ad budget paid by the clinic to the platform |

Suggested first add-ons: reminders plus dashboard (₹17,600). The five main add-ons together (reminders, dashboard, auto-publish, reschedule, newsletter) come to ₹34,400, plus ₹10,000 if online payments are added.

### 6.4 Out of scope

Patient login or health records, e-prescriptions, in-site video calling (video links go over WhatsApp), pharmacy or medicine sales, paid advertising management (unless added as an enhancement), native mobile apps, and any content writing beyond the three launch posts and the agreed pages.

## 7. Users and journeys

| Persona | Needs | Key journey |
|---|---|---|
| New patient (adult, 25–50) | Find a trustworthy doctor, book quickly | Google search → condition page → Book → choose slot → confirm → WhatsApp message |
| Parent of a child | Gentle care, clear answers | Instagram post → blog or FAQ → WhatsApp chat → book |
| Elder's family member | Simple, Hindi-first, low data | Hindi page → audio call slot → confirmation |
| Follow-up patient | Fast rebooking | Home → Book → Follow-up → slot |
| Doctor / clinic staff | See today's list, block days, publish posts, approve reviews | Login → today's list → change status |

## 8. Functional requirements

**Priority:** M = Must, S = Should, C = Could (MoSCoW).

### 8.1 Public website

| ID | Requirement | Pri |
|---|---|---|
| FR-PUB-01 | Home page with hero, credentials strip, services, how it works, FAQ teaser, Book and WhatsApp calls to action | M |
| FR-PUB-02 | About page: doctor's qualifications, experience, registration number (when provided) | M |
| FR-PUB-03 | Services page: online consultation, children's health, adult and elder care, follow-up | M |
| FR-PUB-04 | Six condition pages from one template: what it is, how consultation works, what to prepare, Book button, disclaimer. No cure claims | M |
| FR-PUB-05 | FAQ page | M |
| FR-PUB-06 | Contact page with phone, WhatsApp, email, timing | M |
| FR-PUB-07 | Privacy policy, terms, medical disclaimer pages; disclaimer line in the footer of every page | M |
| FR-PUB-08 | Hindi and English versions on separate URLs with a language switch on every page | M |
| FR-PUB-09 | Floating WhatsApp button on all pages | M |
| FR-PUB-10 | Tap-to-call on mobile | S |

### 8.2 Booking

| ID | Requirement | Pri |
|---|---|---|
| FR-BKG-01 | Patient chooses consultation type (video or audio) and patient type (new or follow-up) | M |
| FR-BKG-02 | Patient sees a calendar and available 20-minute slots between 3 PM and 6 PM IST | M |
| FR-BKG-03 | The same slot can never be booked twice | M |
| FR-BKG-04 | Booking form: full name, WhatsApp number, age, gender, city, short concern, privacy consent tick | M |
| FR-BKG-05 | Confirmation page showing booking ID, date, time and mode | M |
| FR-BKG-06 | Email notification to the doctor for each new booking | M |
| FR-BKG-07 | Prefilled WhatsApp message link so the patient can message the clinic with the booking ID | M |
| FR-BKG-08 | Doctor's list of bookings with statuses: pending, confirmed, completed, cancelled, no-show | M |
| FR-BKG-09 | Doctor can block full days and individual slots | M |
| FR-BKG-10 | Configurable minimum lead time and maximum advance days | S |
| FR-BKG-11 | Spam protection on the form | M |

### 8.3 Blog and content

| ID | Requirement | Pri |
|---|---|---|
| FR-BLG-01 | Blog list and detail pages in both languages | M |
| FR-BLG-02 | Admin can create, edit, publish and unpublish posts using a Markdown editor | M |
| FR-BLG-03 | Each post shows author, "reviewed by", date, and a disclaimer | M |
| FR-BLG-04 | Categories and tags | S |
| FR-BLG-05 | Share buttons on every post | M |
| FR-BLG-06 | Three launch posts (AI-drafted, reviewed by the doctor) | M |

### 8.4 SEO

| ID | Requirement | Pri |
|---|---|---|
| FR-SEO-01 | Unique page title and meta description per page | M |
| FR-SEO-02 | Canonical URLs and language alternate tags (Hindi/English) | M |
| FR-SEO-03 | Structured data for the clinic/doctor, blog posts and breadcrumbs | M |
| FR-SEO-04 | XML sitemap and robots.txt | M |
| FR-SEO-05 | Social preview cards (Open Graph) for every page | M |
| FR-SEO-06 | Fast mobile loading (targets in section 9) | M |
| FR-SEO-07 | Google Search Console verified; Google Business Profile guidance delivered | M |
| FR-SEO-08 | Clean, readable URLs and image alt text | M |

### 8.5 Social media

| ID | Requirement | Pri |
|---|---|---|
| FR-SOC-01 | Links to the clinic's Instagram, YouTube, Facebook, WhatsApp and Google reviews (real handles from the client) | M |
| FR-SOC-02 | Share buttons: WhatsApp, Facebook, copy link | M |
| FR-SOC-03 | Tagged (UTM) links so social traffic is identifiable in analytics | M |
| FR-SOC-04 | 30-day content calendar with post ideas and captions | S |
| FR-SOC-05 | Auto-publish from admin to Facebook/Instagram (optional enhancement) | C |

### 8.6 Analytics and visitor information

| ID | Requirement | Pri |
|---|---|---|
| FR-ANL-01 | Google Analytics installed, loading only after consent | M |
| FR-ANL-02 | Microsoft Clarity heatmaps and click tracking, loading only after consent | M |
| FR-ANL-03 | Consent banner with Accept and Reject; choice remembered | M |
| FR-ANL-04 | Tracked events: booking started, booking submitted, WhatsApp click, call click, social click, language switch, share click, blog read | M |
| FR-ANL-05 | No personal or health data sent to analytics tools; booking form masked in Clarity | M |
| FR-ANL-06 | Monthly report: visits, cities, devices, sources, top pages, clicks, bookings | S |
| FR-ANL-07 | Built-in visitor dashboard in admin (optional enhancement) | C |

### 8.7 Reviews

| ID | Requirement | Pri |
|---|---|---|
| FR-REV-01 | Display approved reviews with rating summary | M |
| FR-REV-02 | Visitors can submit a review; it stays hidden until the doctor approves | M |
| FR-REV-03 | Reviews describe experience and service only; no cure or result claims | M |
| FR-REV-04 | Link to leave a Google review | S |

### 8.8 Admin

| ID | Requirement | Pri |
|---|---|---|
| FR-ADM-01 | Secure login for the doctor/clinic staff | M |
| FR-ADM-02 | Dashboard with today's appointments | M |
| FR-ADM-03 | Blog management | M |
| FR-ADM-04 | Review moderation | M |
| FR-ADM-05 | Settings: slot length, working window, blocked days, WhatsApp number | S |

## 9. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Largest Contentful Paint under 2.5 s on mid-range mobile over 4G; Lighthouse mobile scores of 90 or more for Performance, Accessibility, Best Practices and SEO on key pages |
| Availability | Hosted on a CDN-backed platform; target 99.5% monthly uptime; uptime monitoring with alerts |
| Security | HTTPS only, security headers, input validation, rate limiting, hashed admin password, no card data stored |
| Privacy | Consent for analytics; minimum data collected; no health details in analytics; privacy policy |
| Accessibility | Aim for WCAG 2.1 AA: contrast, keyboard use, labels, alt text |
| Compatibility | Latest Chrome, Safari (iOS), Edge, Samsung Internet; screens from 360 px wide |
| Localisation | Complete Hindi and English; Indian date and time (IST); Devanagari text renders correctly |
| Backup | Daily database backup; restore tested once before go-live |
| Maintainability | Documented code, README, deployment guide, content editing guide |

## 10. Business rules

1. Consultations run 3 PM to 6 PM IST in 20-minute slots (nine per day). *(Slot length to be confirmed.)*
2. A slot is held as soon as a booking is created and released if the booking is cancelled.
3. All times are shown in IST.
4. Every page footer and the booking page carry the line that the site is for general information, is not a substitute for medical advice, and is not for emergencies.
5. The site must not claim cures, guarantees or before/after results.
6. Reviews appear only after the doctor approves them, and only with the patient's consent.
7. Patients are told not to stop or change prescribed medicines without their treating doctor.
8. Booking data is kept for a period agreed with the doctor (proposed: 24 months) and deleted on valid request.

## 11. Compliance and legal considerations

The client's legal advisor or professional council should confirm final wording. Items to check:

- India's digital personal data protection law (consent, purpose, deletion, security of health-related details)
- Rules on advertising and testimonials for doctors and AYUSH practitioners (including the Drugs and Magic Remedies (Objectionable Advertisements) Act and applicable council regulations)
- Telemedicine guidelines that apply to the doctor's practice
- Website disclaimer, privacy policy and terms (drafts supplied by the developer; not legal advice)

## 12. Assumptions, constraints and dependencies

**Assumptions**
- One doctor, one consultation window per day, online only.
- Client provides content, photos, logo, credentials and real social handles within agreed dates.
- Client replies to review requests within 48 hours.
- Hindi is proofread by a Hindi speaker (preferably the doctor).

**Constraints**
- Development fee ₹49,700 within a ₹50,000 development-only budget, and 6 weeks.
- Hosting setup, hosting and maintenance, and reachability enhancements are priced separately; any other extra work is charged at ₹350 per hour after written approval.
- Third-party service charges are separate and paid by the client.

**Dependencies**
- Domain access, Google account for Analytics, Search Console and Business Profile, social accounts, and a hosting account in the clinic's name (client chooses hosting plan 1, 2 or 3 by the end of week 4).
- For optional enhancements: WhatsApp Business and SMS provider setup, Meta app review, payment gateway KYC.

## 13. Budget summary

### 13.1 Development (one-time, paid to the developer)

| Item | Amount |
|---|---|
| Planning and design | ₹6,300 |
| Hindi and English website | ₹9,800 |
| Online booking system | ₹8,400 |
| Blog with easy editor | ₹4,200 |
| Search (SEO) setup | ₹4,200 |
| Visitor and click tracking | ₹2,800 |
| Social media connection | ₹2,800 |
| Patient reviews section | ₹2,100 |
| Testing and quality checks | ₹3,500 |
| Launch, training and handover (production release, training, guides, 2 weeks of fixes) | ₹2,800 |
| Project management and revisions | ₹2,800 |
| **Total development (142 hours at ₹350/hr)** | **₹49,700** |

### 13.2 Hosting-related (separate)

| Item | Amount | Paid to |
|---|---|---|
| Hosting configuration and maintenance setup (one-time) | ₹5,000 | Developer |
| Plan 1 managed hosting (Cloudflare free plan) | ₹0 per year | Provider |
| Plan 2 cloud server, free plan (OCI) | ₹0 within free limits | Provider |
| Plan 3 paid cloud server | About ₹500–1,500 per month (estimate) | Provider |
| Domain | About ₹700–1,500 per year | Registrar |
| Maintenance plan (optional) | ₹2,000 / ₹5,000 / ₹10,000 per month | Developer |

Estimated yearly running cost (hosting and domain; with Basic maintenance in brackets): Plan 1 ₹700–1,500 (₹24,700–25,500); Plan 2 ₹700–1,500 (₹24,700–25,500); Plan 3 ₹6,700–19,500 (₹30,700–43,500).

### 13.3 Reachability enhancements (optional, separate)

See section 6.3. Third-party usage charges (WhatsApp and SMS messages, SMS registration, payment gateway fees, ad budgets) are paid directly by the client at actual cost. Analytics, Clarity, Search Console, Business Profile and Meta Business Suite scheduling are free.

Rates for third-party services change often and must be re-checked at signup. All amounts exclude GST.

**Development payment milestones (on ₹49,700):** 30% at start (₹14,910), 30% at the working booking demo at the end of week 3 (₹14,910), 40% at go-live (₹19,880). The ₹5,000 hosting setup is invoiced at go-live. Enhancements are invoiced as agreed in writing.

## 14. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Content or approvals arrive late | Delay | Content checklist with dates; weekly follow-up |
| Review or advertising wording challenged | Rework | Safe wording rules; legal check before launch |
| Health data handling | Legal and trust risk | Minimal data, consent, no health data in analytics, privacy policy |
| SEO expectations too high | Disappointment | Set expectations; monthly content plan |
| Meta review delays auto-publishing | Enhancement delay | Use free scheduling tools first |
| Scope creep inside fixed budget | Overrun | Change-request process |

## 15. Acceptance criteria

The development scope is accepted when:

1. All **Must** requirements pass UAT in both languages on desktop and mobile.
2. Two slots cannot be booked at once (tested with simultaneous attempts).
3. A booking appears in the doctor's list and an email reaches the doctor.
4. Analytics events appear only after consent and carry no personal or health data.
5. Lighthouse targets (section 9) are met on the home page, a condition page, the booking page and a blog post.
6. Sitemap is submitted in Search Console and the site is indexable.
7. Backup restore has been tested and handover documents delivered.

## 16. Open questions for the doctor

1. Consultation fee, and whether to show it on the site?
2. Confirm 20-minute slots; days off; minimum notice (proposed 2 hours) and maximum advance booking (proposed 30 days).
3. Registration number and any awards or certificates to display.
4. Real Instagram, YouTube, Facebook, Google Business links; logo and photos.
5. Final list of six condition pages for launch.
6. Default language for visitors (Hindi or English)?
7. Will patient reviews be collected, and who approves them?
8. Preferred payment method if UPI payments are added (UPI QR, payment link, none).
9. Data retention period for booking records.
10. Which hosting plan (1 managed, 2 cloud server free plan, 3 paid cloud server) and which maintenance plan (none, Basic, Standard, Growth)?
11. Which reachability enhancements, if any, should be quoted after launch?

## 17. Sign-off

| Name | Role | Signature | Date |
|---|---|---|---|
| Dr. Ayushi Kanojia | Client | | |
| [Name] | Developer / delivery lead | | |

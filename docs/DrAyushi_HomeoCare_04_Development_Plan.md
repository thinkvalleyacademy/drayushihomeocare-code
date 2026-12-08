# Development Plan

**Project:** Dr. Ayushi HomeoCare: Patient-Reach Website
**Version:** 1.1 (Draft)  |  **Date:** 7 December 2026
**Inputs:** 01 BRD, 02 HLD, 03 LLD

---

## 1. Summary

| Item | Plan |
|---|---|
| Scope | Development scope as defined in the BRD (section 6.1) |
| Duration | 6 weeks (about 1.5 months) |
| Indicative start | Monday 14 December 2026 |
| Indicative go-live | Friday 22 January 2027 |
| Post-launch support | 2 weeks free fixes (to 5 February 2027) |
| Effort | 142 hours |
| Rate | ₹350 per hour |
| Development fee | **₹49,700** (the ₹50,000 budget covers development only) |
| Hosting configuration and maintenance setup | **₹5,000** one-time, separate (about 14 hours, same for every hosting plan) |
| Hosting plans (client chooses) | Plan 1 managed (Cloudflare) ₹0; Plan 2 cloud server on free plan ₹0 within limits; Plan 3 paid cloud server about ₹500–1,500 per month; domain about ₹700–1,500 per year |
| Maintenance plans (optional) | ₹2,000 / ₹5,000 / ₹10,000 per month |
| Reachability enhancements | Optional, priced separately (section 13) |
| Any other extra work | Quoted first; ₹350 per hour after written approval |
| Third-party costs | Separate, paid by the client at actual cost |
| Delivery approach | AI-assisted development with human review; weekly milestones |

Dates assume kickoff on 14 December and timely client input. Festival and public holidays in the period (including late December and mid-January) can move dates; the plan should be re-dated at kickoff.

## 2. Team and responsibilities

| Role | Who | Responsibilities | Approx. share |
|---|---|---|---|
| Delivery lead and developer | [Name] | Planning, architecture, build, deployment, handover | Most of the 142 hours |
| Designer | [Name or same person] | Design system, screens from the demo | Included in design hours |
| QA | [Name or same person] | Test plan, execution, regression | Included in QA hours |
| Client / approver | Dr. Ayushi Kanojia | Content, credentials, approvals, UAT | About 3–4 hours per week of her time |
| Hindi proofreader | Doctor or nominee | Final Hindi check | Weeks 2–5 |

**Responsibility matrix (R = does, A = approves, C = consulted, I = informed)**

| Activity | Developer | Doctor |
|---|---|---|
| BRD and scope | R | A |
| Design | R | A |
| Content and credentials | C | R/A |
| Build and testing | R/A | I |
| Hindi text | R | A |
| UAT | C | R/A |
| Go-live decision | R | A |

## 3. Work breakdown and effort

| # | Work package | Main tasks | Hours | Cost |
|---|---|---|---|---|
| 1 | BRD and SEO plan | Workshop with doctor, BRD sign-off, keyword list (Hindi and English), sitemap | 8 | ₹2,800 |
| 2 | Design | Reuse demo screens; type, colours, components; mobile first; Hindi and English checks | 10 | ₹3,500 |
| 3 | Public site | Layouts, language switch, home, about, services, six condition pages, FAQ, contact, legal pages | 28 | ₹9,800 |
| 4 | Technical SEO | SEO component, structured data, sitemap, robots, speed work, Search Console, Business Profile guidance | 12 | ₹4,200 |
| 5 | Blog | Blog data model, editor in admin, list and post pages, three launch posts | 12 | ₹4,200 |
| 6 | Booking MVP | Slot engine, API, widget, confirmation, doctor email, admin list, status, day blocking | 24 | ₹8,400 |
| 7 | Analytics | Consent banner, GA4, Clarity, event tracking, masking, test of events | 8 | ₹2,800 |
| 8 | Social | Profile links, share buttons, preview cards, tagged links, 30-day content calendar | 8 | ₹2,800 |
| 9 | Reviews | Curated section, submission form, moderation screen | 6 | ₹2,100 |
| 10 | QA and testing | Test cases, e2e tests, accessibility, performance, device checks, security checklist | 10 | ₹3,500 |
| 11 | Production release and handover | Production release through the pipeline, release checks, 90-minute training, user and content guides, handover pack | 8 | ₹2,800 |
| 12 | Project management and buffer | Meetings, status updates, small rework | 8 | ₹2,800 |
|   | **Total** |   | **142** | **₹49,700** |

The buffer is thin by design to meet the budget. Anything beyond one revision round per milestone, or new features, goes through change control (section 12).

### Hosting configuration and maintenance setup (separate from development)

| Item | Detail |
|---|---|
| Price | ₹5,000 fixed, one-time, same for every hosting plan |
| Effort | About 14 hours, scheduled in weeks 5–6 alongside testing, so go-live dates do not move |
| Scope | Account in the clinic's name, domain and HTTPS, database, email alerts, daily backups, uptime alerts, security settings, deployment pipeline, update schedule, admin guide; server build and hardening for plans 2 and 3 (full checklist in LLD section 15.5) |
| Depends on | Client choosing the hosting plan and creating accounts by the end of week 4 |
| Invoiced | At go-live, separately from the development milestones |
| Not included | Ongoing patching, backups checks and monitoring (covered by a maintenance plan), provider charges |

## 4. Weekly schedule

| Week | Dates (indicative) | Goal | Hours |
|---|---|---|---|
| 1 | 14–18 Dec | Requirements locked, design approved, project set up | 19 |
| 2 | 21–25 Dec | Site shell, language support and main pages | 24 |
| 3 | 28 Dec – 1 Jan | Condition pages, legal pages; **booking working end to end** | 27 |
| 4 | 4–8 Jan | Admin booking list, blog, analytics and social basics | 29 |
| 5 | 11–15 Jan | Reviews, SEO polish, testing round 1, doctor review of staging | 28 |
| 6 | 18–22 Jan | Fixes, testing round 2, go-live, training, handover | 15 |

### Week-by-week detail

| Week | Tasks (hours) | Deliverable | Client action |
|---|---|---|---|
| 1 | BRD and SEO plan (8), design (7), repo, CI and environments (2), management (2) | Signed BRD, approved design, repo and preview site live | Sign BRD; send logo, photos, registration number, social links, fee and slot decisions; give domain and Google account access |
| 2 | Design finish (3), site shell, language, home, about, services (20), management (1) | Preview with main pages in Hindi and English | Review wording; proofread Hindi |
| 3 | Condition, FAQ, contact, legal pages (8), booking: database, slot engine, API, widget, confirmation, doctor email (16), SEO component and sitemap (2), management (1) | **Milestone 2: booking demo** (patient books, booking is stored, doctor gets email) | Test the booking demo; approve six condition topics |
| 4 | Admin list, status changes, day blocking (8), blog build (10), analytics and consent (4), social (3), SEO (3), management (1) | Admin area, blog, tracking working on preview | Approve first blog posts; confirm social handles |
| 5 | Blog finish (2), analytics checks (4), social and content calendar (5), reviews (6), SEO (4), QA (5), management (2) | Staging site complete; test report 1 | Provide review texts with patient consent; start UAT |
| 6 | SEO and Search Console (3), QA (5), production release and training (6), management (1); hosting setup runs in parallel (separate, about 14 h) | **Milestone 3: live site**, handover pack | Sign UAT; approve go-live |

## 5. Milestones and payments

| Milestone | When | Acceptance | Payment |
|---|---|---|---|
| M1 Kickoff | Week 1 start | Scope and BRD agreed | 30% (₹14,910) |
| M2 Booking demo | End of week 3 | Patient can book a slot; booking stored; doctor receives email | 30% (₹14,910) |
| M3 Go-live | End of week 6 | UAT passed; site live on final domain | 40% (₹19,880) |

Amounts are shares of the ₹49,700 development fee. The ₹5,000 hosting setup is invoiced separately at go-live. Optional enhancements are invoiced as agreed in writing. Add GST if applicable.

## 6. Client inputs and deadlines

| Input | Needed by |
|---|---|
| Signed BRD and answers to open questions (BRD section 16) | End of week 1 |
| Logo, doctor photo, clinic images | End of week 1 |
| Registration number, awards, certificates | End of week 1 |
| Real social handles and Google Business access | End of week 1 |
| Domain registrar access (or purchase) | End of week 1 |
| Choice of hosting plan (1, 2 or 3) and maintenance plan; hosting account created in the clinic's name | End of week 4 |
| Content approval and Hindi proofreading for main pages | End of week 2 |
| Six condition topics approved | End of week 3 |
| Launch blog posts reviewed | End of week 4 |
| Review texts with patient consent (or decision to launch without) | Start of week 5 |
| UAT completed | Mid week 6 |

Each day of late input moves go-live by about the same amount.

## 7. Environments and workflow

| Item | Setup |
|---|---|
| Source control | Git repository with a protected `main` branch |
| Branching | Short-lived feature branches, pull request per task |
| Environments | Local, preview (automatic per pull request), production |
| CI | Lint, type check, tests, build, performance and accessibility checks |
| Release | Manual approval to production; previous version kept for rollback |
| Tracking | Simple board (To do, In progress, Review, Done) with tasks from section 3 |
| Documentation | README, deployment guide, content guide for the doctor, runbook |

## 8. AI-assisted development approach

| Use AI for | Keep human control over |
|---|---|
| Project scaffolding and repetitive components | Architecture and data design decisions |
| First drafts of Hindi and English copy, condition pages and blog posts | Final medical wording, claims and Hindi accuracy (doctor approves) |
| Test case and test code generation | Security-sensitive code: login, booking, validation, headers |
| SEO metadata drafts and structured data | Legal pages (draft only; legal advisor to confirm) |
| Documentation drafts | Final review of all merged code |

**Rules**
1. No real patient data, passwords or API keys are ever pasted into AI tools.
2. Every AI-generated change is reviewed and tested before merging.
3. Dependencies are checked (maintenance status, licence, known issues) and versions pinned.
4. Medical content is never published without the doctor's written approval.
5. The estimate assumes AI roughly halves repetitive coding and writing; it does not shorten client waiting time, device testing or security review.

## 9. Quality plan

| Gate | Check | Owner |
|---|---|---|
| Definition of done (per task) | Meets requirement; reviewed; tests written and passing; works in Hindi and English; works on mobile; no console errors | Developer |
| End of week 3 | Booking demo test cases T-01 to T-10 pass | Developer |
| End of week 5 | Full regression: test cases T-01 to T-20; accessibility and Lighthouse targets | Developer / QA |
| UAT | Doctor runs the script (LLD section 14.3) | Doctor |
| Pre-launch | Go-live checklist (section 10) complete | Developer |

**Defect handling:** blockers fixed immediately; major issues before go-live; minor issues logged and fixed in the two-week support window.

Device and browser checks: a low-end Android phone, a recent Android phone, an iPhone, desktop Chrome and Edge, and Samsung Internet. Hindi text is checked on each.

## 10. Go-live checklist

**Technical**
- [ ] Final domain connected, HTTPS working, www and non-www redirect correctly
- [ ] Production database created and migrated; admin account created; default passwords removed
- [ ] Email sending domain verified; test booking email received
- [ ] Spam protection keys set for the final domain
- [ ] Security headers and consent banner verified
- [ ] Backup job running; restore tested
- [ ] Uptime monitor and alerts active
- [ ] Demo placeholders, sample reviews and sample social handles removed

**SEO and analytics**
- [ ] Search Console verified; sitemap submitted
- [ ] Robots rules allow public pages and block admin and API
- [ ] Titles, descriptions, canonical and language tags checked on every template
- [ ] Structured data validated
- [ ] Social preview cards tested on WhatsApp and Facebook
- [ ] GA4 events appear only after consent; key events marked
- [ ] Clarity running with form masking
- [ ] Google Business Profile claimed and linked to the site

**Content and compliance**
- [ ] Doctor approved all pages, posts and reviews
- [ ] Disclaimer in footer and on booking page
- [ ] Privacy policy, terms and disclaimer reviewed by the doctor (and legal advisor if available)
- [ ] No cure claims or guarantees anywhere
- [ ] Contact details and registration number correct

**Handover**
- [ ] Repository, deployment guide and runbook delivered
- [ ] Admin and content guide (Hindi and English) delivered
- [ ] 90-minute training given; recording shared
- [ ] Access to hosting, domain, analytics and email moved to client-owned accounts; credentials shared through a password manager, not email or chat

## 11. Post-launch and maintenance

| Period | What happens |
|---|---|
| Days 1–14 | Free fixes and daily check of bookings, uptime and errors |
| Day 7 | First analytics and Search Console review |
| Day 30 | Baseline report; agree numeric targets (BRD section 4) |
| After day 14 | Hosting and optional maintenance plan continue (section 11.1) |

| Plan | Includes | Suggested price |
|---|---|---|
| Basic | Monitoring, backups, security updates, 2 hours of content changes per month | ₹2,000 per month |
| Standard | Basic plus 8 hours per month, monthly visits and bookings report | ₹5,000 per month |
| Growth | Standard plus 16 hours per month, blog posts and SEO work | ₹10,000 per month |

### 11.1 Hosting running costs (client pays providers)

| Plan | Hosting | Domain | Estimated yearly total (with Basic maintenance) |
|---|---|---|---|
| Plan 1: Managed (Cloudflare free plan) | ₹0 | ₹700–1,500 | ₹700–1,500 (₹24,700–25,500) |
| Plan 2: Cloud server, free plan (OCI) | ₹0 within free limits | ₹700–1,500 | ₹700–1,500 (₹24,700–25,500) |
| Plan 3: Paid cloud server | About ₹500–1,500 per month (estimate) | ₹700–1,500 | ₹6,700–19,500 (₹30,700–43,500) |

Server plans (2 and 3) need patching, backup checks and monitoring, so the Basic maintenance plan or higher is recommended. Free plans have limits; if the clinic outgrows one, the provider charges at actual cost and the client is told first. Server prices are estimates, confirmed when a provider is chosen.

Monthly routine: dependency updates, backup restore spot-check, Search Console and analytics review, broken link check, slot and blocked-day review.

## 12. Change control

1. Any request outside the BRD is written down with a description.
2. The developer estimates hours and cost at ₹350 per hour, and any schedule impact.
3. The doctor approves in writing (message or email is enough) before work starts.
4. Approved changes are added to the plan; the rest stay in the backlog.
5. Typical chargeable extras: pages beyond the six condition pages (₹1,500 per page in Hindi and English), content writing beyond the three launch posts, new features, extra languages, extra revision rounds, and any hosting work beyond the setup checklist.

## 13. Optional reachability enhancements (separately quoted)

| Item | Effort | Cost | Needs from client | Notes |
|---|---|---|---|---|
| Built-in visitor dashboard | 16 h | ₹5,600 | Consent wording approved | First-party events, charts in admin |
| Patient self-service reschedule and cancel | 12 h | ₹4,200 | Cancellation rules | Secure link per booking |
| Newsletter sign-up | 8 h | ₹2,800 | Email provider account | Double opt-in |
| Auto-publish to Facebook and Instagram | 28 h | ₹9,800 | Business accounts and app review | Review timing is outside the team's control |
| Automatic WhatsApp/SMS reminders | 34 h | ₹12,000 | WhatsApp provider, template approval, SMS provider and DLT registration | Usage charges are third-party costs |
| UPI payment and receipts | 29 h | ₹10,000 | Payment gateway KYC | Gateway fees are third-party costs |
| Extra condition or service page (Hindi and English) | About 4 h each | ₹1,500 per page | Doctor-approved content | Adds search reach |
| Monthly search and content plan (2–4 posts and a report) | Monthly | ₹3,500–6,000 per month | Doctor review of posts | Search results build over months |
| Paid ads management (Google, Instagram, Facebook) | On request | Management fee on request | Ad budget paid directly to the platform | Not included in any other price |

Suggested order: reminders (fewer no-shows) → dashboard → reschedule → auto-publish → payments → newsletter. Suggested first add-ons: reminders plus dashboard (₹17,600).

## 14. Risk register

| # | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | Late content or approvals | High | Delay | Dated input list; weekly check-in; start with demo content | Developer / Doctor |
| 2 | Tight buffer causes overrun | Medium | Cost | Fixed scope; change control; defer polish items | Developer |
| 3 | Hindi wording errors | Medium | Quality and trust | Native proofreading in weeks 2–5 | Doctor |
| 4 | Review or advertising wording challenged | Medium | Rework, reputation | Safe wording rules; legal check | Doctor |
| 5 | Email lands in spam | Medium | Missed bookings | Verified sender domain; WhatsApp link as second route; test before go-live | Developer |
| 6 | Free-tier limits or terms change | Low | Cost or move | Portable design; re-check limits at build and each quarter | Developer |
| 7 | Account problems (hosting, domain, social) | Medium | Delay | Client creates accounts early | Doctor |
| 8 | Data protection gaps in health details | Medium | Legal and trust | Minimal data, consent, no health data in analytics, privacy policy, retention job | Developer |
| 9 | SEO results slower than hoped | High | Expectations | Set expectations in writing; offer monthly content plan | Developer |
| 10 | Single developer unavailable | Low | Delay | Documented repo and runbook; client-owned accounts | Developer |
| 11 | Hosting plan or accounts not decided by week 4 | Medium | Hosting setup and go-live delay | Default to Plan 1 (managed) if no decision; client creates accounts early | Doctor |
| 12 | Server plans (2 and 3) left without upkeep | Medium | Security and downtime risk | Recommend Basic maintenance or higher; document the patch routine | Developer / Doctor |

## 15. Communication plan

| Item | Frequency | Channel |
|---|---|---|
| Status update (done, next, blockers, hours used) | Weekly, Friday | WhatsApp or email |
| Demo and feedback call | End of weeks 1, 3, 5 (30 minutes) | Video call |
| Quick questions | As needed, reply within one working day | WhatsApp |
| Approvals | In writing (message or email) | WhatsApp or email |

## 16. Assumptions

- Scope is exactly as in the BRD; changes follow section 12.
- Rate of ₹350 per hour; amounts exclude GST and third-party charges.
- The ₹50,000 budget is for development only; hosting setup (₹5,000), hosting and maintenance, and reachability enhancements are priced separately, and any other extra work is charged at ₹350 per hour after written approval.
- One revision round per milestone.
- Doctor responds within 48 hours.
- Free tiers of hosting, analytics and email are sufficient for one clinic and will be re-checked at build time.
- Legal and regulatory wording is confirmed by the client's own advisor; the developer's drafts are not legal advice.

## 17. Sign-off

| Name | Role | Signature | Date |
|---|---|---|---|
| Dr. Ayushi Kanojia | Client | | |
| [Name] | Developer / delivery lead | | |

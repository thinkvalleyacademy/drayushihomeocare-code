/**
 * Consent banner, consent-gated GA4 + Clarity, and click tracking (LLD section 8).
 * Nothing third-party loads until the visitor presses Accept. Never sends form values.
 */
import { cleanParams, consentCookie, EVENTS, readConsent, safePageUrl, SOURCE_COOKIE, utmSource } from "../lib/analytics";

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
    clarity?: ((...a: unknown[]) => void) & { q?: unknown[] };
    ahcTrack?: (name: string, params?: Record<string, string>) => void;
  }
}

const cfg = document.getElementById("ahc-analytics")?.dataset ?? {};
const GA_ID = cfg.ga ?? "";
const CLARITY_ID = cfg.clarity ?? "";
const secure = location.protocol === "https:";
let loaded = false;

function inject(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

function loadAnalytics() {
  if (loaded) return;
  loaded = true;
  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { page_location: safePageUrl(location.href), allow_google_signals: false, allow_ad_personalization_signals: false });
    inject(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }
  if (CLARITY_ID) {
    const c = function (...a: unknown[]) {
      (c.q = c.q || []).push(a);
    } as NonNullable<Window["clarity"]>;
    window.clarity = c;
    inject(`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`);
    window.clarity("consent");
  }
}

function track(name: string, params: Record<string, string> = {}) {
  if (readConsent(document.cookie) !== "granted" || !EVENTS.has(name) || typeof window.gtag !== "function") return;
  window.gtag("event", name, cleanParams(params));
}
window.ahcTrack = track;

// Remember utm_source for booking attribution (first-party, session cookie, not analytics)
const src = utmSource(location.href);
if (src) document.cookie = `${SOURCE_COOKIE}=${src}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;

// Banner
const banner = document.getElementById("consent-banner");
const choose = (granted: boolean) => {
  document.cookie = consentCookie(granted, secure);
  if (banner) banner.hidden = true;
  if (granted) loadAnalytics();
  else if (loaded) location.reload(); // withdraw: reload so nothing keeps running
};
banner?.querySelector("[data-consent=accept]")?.addEventListener("click", () => choose(true));
banner?.querySelector("[data-consent=reject]")?.addEventListener("click", () => choose(false));
document.querySelectorAll("[data-consent-open]").forEach((el) =>
  el.addEventListener("click", (e) => {
    e.preventDefault();
    if (banner) banner.hidden = false;
  }),
);

const consent = readConsent(document.cookie);
if (consent === "granted") loadAnalytics();
else if (consent === null && banner && (GA_ID || CLARITY_ID)) banner.hidden = false;

// Click tracking via data attributes
document.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
  if (!el) return;
  const d = el.dataset;
  track(d.track!, { location: d.trackLocation ?? "", platform: d.trackPlatform ?? "", lang: d.trackLang ?? "", page_type: d.trackPageType ?? "" });
});

// blog_read at 60% scroll of an article
const article = document.querySelector<HTMLElement>("[data-blog-slug]");
if (article) {
  let sent = false;
  const onScroll = () => {
    const r = article.getBoundingClientRect();
    if (!sent && r.height > 0 && (window.innerHeight - r.top) / r.height >= 0.6) {
      sent = true;
      track("blog_read", { slug: article.dataset.blogSlug ?? "" });
      window.removeEventListener("scroll", onScroll);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
}

// Share: copy link
document.querySelectorAll<HTMLButtonElement>("[data-copy-url]").forEach((b) =>
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copyUrl!);
      const label = b.textContent;
      b.textContent = b.dataset.copied ?? "✓";
      setTimeout(() => (b.textContent = label), 2000);
    } catch {
      prompt("", b.dataset.copyUrl);
    }
  }),
);

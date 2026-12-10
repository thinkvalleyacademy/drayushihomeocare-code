/** Pure analytics helpers (LLD section 8), shared by the browser script and tests. */
export const CONSENT_COOKIE = "ahc_consent";
export const SOURCE_COOKIE = "ahc_src";
export const ALLOWED_PARAMS = new Set(["location", "platform", "lang", "page_type", "slug"]);
export const EVENTS = new Set([
  "booking_started", "booking_submitted", "whatsapp_click", "call_click", "social_click",
  "share_click", "language_switch", "blog_read", "cta_click",
]);

export type Consent = "granted" | "denied" | null;

export const readConsent = (cookie: string): Consent => {
  const m = cookie.match(/(?:^|;\s*)ahc_consent=analytics:([01])/);
  return m ? (m[1] === "1" ? "granted" : "denied") : null;
};

export const consentCookie = (granted: boolean, secure = true) =>
  `${CONSENT_COOKIE}=analytics:${granted ? 1 : 0}; Max-Age=${180 * 86400}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;

/** Only allow-listed keys and short plain values: never form contents or personal data. */
export function cleanParams(params: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(params)) {
    if (!ALLOWED_PARAMS.has(k) || typeof v !== "string" || v === "") continue;
    if (!/^[\w\-./]{1,80}$/.test(v)) continue;
    out[k] = v;
  }
  return out;
}

/** Page URL for analytics with every query parameter removed except utm_*. */
export function safePageUrl(href: string): string {
  const u = new URL(href);
  const keep = new URLSearchParams();
  for (const [k, v] of u.searchParams) if (k.startsWith("utm_")) keep.set(k, v);
  u.search = keep.toString();
  u.hash = "";
  return u.toString();
}

/** utm_source to remember for booking attribution, or null. */
export function utmSource(href: string): string | null {
  const v = new URL(href).searchParams.get("utm_source")?.toLowerCase() ?? "";
  return /^[a-z0-9_-]{1,40}$/.test(v) ? v : null;
}

/** Share link with UTM tags (LLD section 8.4). */
export function taggedUrl(url: string, source: string, medium = "share", campaign?: string): string {
  const u = new URL(url);
  u.searchParams.set("utm_source", source);
  u.searchParams.set("utm_medium", medium);
  if (campaign) u.searchParams.set("utm_campaign", campaign);
  return u.toString();
}

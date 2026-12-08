/**
 * Doctor notification email (LLD section 7.1), sent through a transactional email API.
 * Provider: Resend-compatible HTTPS API (free tier). Swap `sendEmail` to change provider.
 * Booking must never fail because of email: callers run this in the background.
 */
import { istDateOf, istTimeOf } from "./slots";

export type EmailConfig = { apiKey: string; from: string; to: string; siteUrl: string };
export type Mail = { subject: string; text: string; html: string };

export type BookingMailData = {
  bookingCode: string;
  slotStart: string;
  visitMode: "video" | "audio";
  patientType: "new" | "followup";
  fullName: string;
  phone: string;
  city: string;
  age: number;
  gender: string;
  concern: string;
};

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** "Wed 9 Dec, 4:20 PM" in IST */
export function istLabel(slotStartUtc: string): string {
  const [y, m, d] = istDateOf(slotStartUtc).split("-").map(Number);
  const [hh, mm] = istTimeOf(slotStartUtc).split(":").map(Number);
  // Formatted by hand: Intl output differs between Node and the Workers runtime.
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const mon = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
  const day = `${wd} ${d} ${mon}`;
  const h12 = ((hh + 11) % 12) + 1;
  return `${day}, ${h12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
}

export function bookingMail(b: BookingMailData, siteUrl: string): Mail {
  const when = istLabel(b.slotStart);
  const rows: [string, string][] = [
    ["Booking ID", b.bookingCode],
    ["When (IST)", when],
    ["Mode", b.visitMode],
    ["Patient type", b.patientType === "new" ? "New" : "Follow-up"],
    ["Name", b.fullName],
    ["Phone / WhatsApp", b.phone],
    ["Age / Gender", `${b.age} / ${b.gender}`],
    ["City", b.city],
    ["Concern", b.concern],
  ];
  const admin = `${siteUrl.replace(/\/$/, "")}/admin`;
  return {
    subject: `New booking ${b.bookingCode} – ${when} (${b.visitMode})`,
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nOpen the booking list: ${admin}`,
    html:
      `<table cellpadding="6" style="border-collapse:collapse;font-family:sans-serif">` +
      rows.map(([k, v]) => `<tr><th align="left">${esc(k)}</th><td>${esc(v)}</td></tr>`).join("") +
      `</table><p><a href="${esc(admin)}">Open the booking list</a></p>`,
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sends with three retries and backoff. Returns true on success. Never throws. */
export async function sendEmail(
  cfg: EmailConfig,
  mail: Mail,
  opts: { fetchFn?: typeof fetch; retries?: number; backoffMs?: number; log?: (m: string) => void } = {},
): Promise<boolean> {
  const { fetchFn = fetch, retries = 3, backoffMs = 500, log = console.error } = opts;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchFn("https://api.resend.com/emails", {
        method: "POST",
        headers: { authorization: `Bearer ${cfg.apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({ from: cfg.from, to: [cfg.to], subject: mail.subject, text: mail.text, html: mail.html }),
      });
      if (res.ok) return true;
      if (res.status < 500 && res.status !== 429) {
        log(`email: rejected with ${res.status}`);
        return false;
      }
    } catch {
      /* network error: retry */
    }
    if (attempt < retries) await sleep(backoffMs * 2 ** attempt);
  }
  log("email: all retries failed"); // no personal data in logs
  return false;
}

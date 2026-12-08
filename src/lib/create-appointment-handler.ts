/**
 * POST /api/appointments, the full create-appointment algorithm (LLD section 5.4).
 * Pure function of its dependencies so it can be tested without the Workers runtime.
 */
import { createAppointment } from "./booking";
import type { Db } from "./db/types";
import { bookingMail, sendEmail, type EmailConfig } from "./email";
import { ipHash, rateLimit } from "./ratelimit";
import { apiError, json } from "./security";
import { loadSettings } from "./settings";
import type { VerifyTurnstile } from "./turnstile";
import { appointmentSchema, failedFields } from "./validate";

export type Deps = {
  db: Db;
  now: Date;
  ip: string;
  siteOrigin: string; // e.g. https://example.com, for the same-origin check
  pepper: string; // SESSION_SECRET
  verifyTurnstile: VerifyTurnstile;
  email: EmailConfig | null; // null when email is not configured yet
  waitUntil: (p: Promise<unknown>) => void;
  sendEmailFn?: typeof sendEmail;
  rate?: { limit: number; windowSec: number };
};

const UTM_RE = /^[a-z0-9_-]{1,40}$/;

export async function handleCreateAppointment(req: Request, deps: Deps): Promise<Response> {
  // 1. Origin, content type, rate limit
  const origin = req.headers.get("origin");
  if (origin && origin !== deps.siteOrigin) return apiError(403, "bad_origin", "Cross-origin requests are not allowed");
  if (!req.headers.get("content-type")?.includes("application/json")) return apiError(415, "bad_content_type", "Send JSON");

  const { limit, windowSec } = deps.rate ?? { limit: 5, windowSec: 15 * 60 };
  const key = `book:${await ipHash(deps.ip, deps.pepper)}`;
  if (!(await rateLimit(deps.db, key, limit, windowSec, deps.now))) {
    return apiError(429, "rate_limited", "Too many attempts. Try again in a few minutes.");
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError(400, "invalid_json", "Body must be JSON");
  }

  // 2. Honeypot first (silently "accept" bots so they do not retry), then spam token
  if (body && typeof body === "object" && typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website !== "") {
    return json({ status: "ok" }, 200);
  }
  const token = (body as { turnstileToken?: unknown })?.turnstileToken;
  if (typeof token !== "string" || !(await deps.verifyTurnstile(token, deps.ip))) {
    return apiError(400, "spam_check_failed", "Please complete the spam check and try again.");
  }

  // 3. Validate
  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "validation", "Please check the highlighted fields.", { fields: failedFields(parsed.error) });

  // 4 to 6. Slot check, atomic insert, 409 on a taken slot
  const settings = await loadSettings(deps.db);
  const rawSource = req.headers.get("cookie")?.match(/(?:^|;\s*)ahc_src=([^;]+)/)?.[1];
  const source = rawSource && UTM_RE.test(rawSource) ? rawSource : null;
  const result = await createAppointment(deps.db, parsed.data, settings, deps.now, { source });
  if (!result.ok) {
    return apiError(409, result.code, "This slot was just booked. Please choose another.");
  }

  // 7. Email the doctor in the background; failures are logged and never block the booking
  if (deps.email) {
    const send = deps.sendEmailFn ?? sendEmail;
    const cfg = { ...deps.email, to: deps.email.to || settings.notifyEmail };
    deps.waitUntil(send(cfg, bookingMail({ ...parsed.data, bookingCode: result.bookingCode, slotStart: result.slotStart }, cfg.siteUrl)));
  }

  // 8. Booking code and WhatsApp link
  return json(
    { bookingCode: result.bookingCode, slotStart: result.slotStart, visitMode: result.visitMode, waLink: result.waLink },
    201,
  );
}

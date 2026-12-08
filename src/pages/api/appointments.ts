import type { APIRoute } from "astro";
import { env } from "cloudflare:workers";
import { getDb } from "../../lib/db";
import { handleCreateAppointment } from "../../lib/create-appointment-handler";
import { turnstileVerifier } from "../../lib/turnstile";

export const prerender = false;

type Env = {
  SESSION_SECRET?: string;
  TURNSTILE_SECRET?: string;
  EMAIL_API_KEY?: string;
  EMAIL_FROM?: string;
  NOTIFY_EMAIL?: string;
  SITE_URL?: string;
};

/** POST /api/appointments (LLD sections 5.1 and 5.4) */
export const POST: APIRoute = async ({ request, url, locals, clientAddress }) => {
  const e = env as unknown as Env;
  if (!e.SESSION_SECRET || !e.TURNSTILE_SECRET) {
    console.error("appointments: SESSION_SECRET or TURNSTILE_SECRET not configured");
    return new Response(JSON.stringify({ error: { code: "unavailable", message: "Booking is not available right now." } }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });
  }
  const siteUrl = e.SITE_URL ?? url.origin;
  return handleCreateAppointment(request, {
    db: getDb(),
    now: new Date(),
    ip: clientAddress ?? "unknown",
    siteOrigin: url.origin,
    pepper: e.SESSION_SECRET,
    verifyTurnstile: turnstileVerifier(e.TURNSTILE_SECRET),
    email: e.EMAIL_API_KEY && e.EMAIL_FROM
      ? { apiKey: e.EMAIL_API_KEY, from: e.EMAIL_FROM, to: e.NOTIFY_EMAIL ?? "", siteUrl }
      : null,
    waitUntil: (p) => locals.cfContext.waitUntil(p),
  });
};

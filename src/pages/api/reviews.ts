import type { APIRoute } from "astro";
import { getDb } from "../../lib/db";
import { appEnv } from "../../lib/env";
import { ipHash, rateLimit } from "../../lib/ratelimit";
import { approvedReviews, submitReview } from "../../lib/reviews";
import { apiError, json } from "../../lib/security";
import { turnstileVerifier } from "../../lib/turnstile";
import { failedFields, reviewSchema } from "../../lib/validate";

export const prerender = false;

/** GET /api/reviews: approved reviews with average and count */
export const GET: APIRoute = async () =>
  json(await approvedReviews(getDb()), 200, { "cache-control": "public, max-age=300" });

/** POST /api/reviews: saved as pending (202) */
export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  const e = appEnv();
  if (!e.SESSION_SECRET || !e.TURNSTILE_SECRET) return apiError(503, "unavailable", "Reviews are not available right now.");
  if ((request.headers.get("origin") ?? url.origin) !== url.origin) return apiError(403, "bad_origin", "Request rejected");
  const db = getDb();
  const ip = clientAddress ?? "unknown";
  if (!(await rateLimit(db, `review:${await ipHash(ip, e.SESSION_SECRET)}`, 3, 3600, new Date()))) {
    return apiError(429, "rate_limited", "Too many attempts. Try again later.");
  }
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return apiError(400, "invalid_json", "Body must be JSON");
  }
  if (typeof body.website === "string" && body.website !== "") return json({ status: "pending" }, 202); // honeypot
  if (typeof body.turnstileToken !== "string" || !(await turnstileVerifier(e.TURNSTILE_SECRET)(body.turnstileToken, ip))) {
    return apiError(400, "spam_check_failed", "Please complete the spam check and try again.");
  }
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "validation", "Please check the highlighted fields.", { fields: failedFields(parsed.error) });
  await submitReview(db, parsed.data);
  return json({ status: "pending" }, 202);
};

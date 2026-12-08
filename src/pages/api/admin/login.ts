import type { APIRoute } from "astro";
import { login, sessionCookie } from "../../../lib/auth";
import { getDb } from "../../../lib/db";
import { appEnv } from "../../../lib/env";
import { ipHash, rateLimit } from "../../../lib/ratelimit";
import { apiError, json } from "../../../lib/security";
import { readJson } from "../../../lib/admin-api";

export const prerender = false;

export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  if ((request.headers.get("origin") ?? url.origin) !== url.origin) return apiError(403, "bad_origin", "Request rejected");
  const e = appEnv();
  const db = getDb();
  const now = new Date();
  if (!(await rateLimit(db, `login:${await ipHash(clientAddress ?? "unknown", e.SESSION_SECRET ?? "")}`, 10, 900, now))) {
    return apiError(429, "rate_limited", "Too many attempts. Try again in a few minutes.");
  }
  const body = await readJson<{ email?: unknown; password?: unknown }>(request);
  if (typeof body?.email !== "string" || typeof body.password !== "string" || body.password.length > 200) {
    return apiError(400, "validation", "Email and password are required");
  }
  const r = await login(db, body.email, body.password, now, { email: e.ADMIN_EMAIL, password: e.ADMIN_INITIAL_PASSWORD });
  if (!r.ok) {
    return r.code === "locked"
      ? apiError(423, "locked", "Too many wrong passwords. The account is locked for 15 minutes.")
      : apiError(401, "invalid", "Wrong email or password.");
  }
  return json({ ok: true }, 200, { "set-cookie": sessionCookie(r.token, r.expiresAt) });
};

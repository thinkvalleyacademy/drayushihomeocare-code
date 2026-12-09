import type { APIRoute } from "astro";
import { clearSessionCookie, logout, readCookie, SESSION_COOKIE } from "../../../lib/auth";
import { getDb } from "../../../lib/db";
import { guardWrite } from "../../../lib/admin-api";
import { json } from "../../../lib/security";

export const prerender = false;

export const POST: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  await logout(getDb(), readCookie(ctx.request.headers.get("cookie"), SESSION_COOKIE));
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
};

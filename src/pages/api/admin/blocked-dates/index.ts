import type { APIRoute } from "astro";
import { blockDate } from "../../../../lib/admin";
import { cleanReason, guardWrite, readJson } from "../../../../lib/admin-api";
import { getDb } from "../../../../lib/db";
import { apiError, json } from "../../../../lib/security";

export const prerender = false;

export const POST: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const body = await readJson<{ date?: unknown; reason?: unknown }>(ctx.request);
  if (typeof body?.date !== "string" || !(await blockDate(getDb(), body.date, cleanReason(body.reason)))) {
    return apiError(400, "validation", "Use date=YYYY-MM-DD");
  }
  return json({ ok: true }, 201);
};

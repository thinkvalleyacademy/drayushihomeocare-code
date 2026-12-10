import type { APIRoute } from "astro";
import { guardWrite, readJson } from "../../../../lib/admin-api";
import { getDb } from "../../../../lib/db";
import { moderate } from "../../../../lib/reviews";
import { apiError, json } from "../../../../lib/security";

export const prerender = false;

/** PATCH /api/admin/reviews/:id { status: approved|rejected, hideName?: boolean } */
export const PATCH: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const id = Number(ctx.params.id);
  const body = await readJson<{ status?: unknown; hideName?: unknown }>(ctx.request);
  if (!Number.isInteger(id) || (body?.status !== "approved" && body?.status !== "rejected")) return apiError(400, "validation", "Invalid request");
  if (!(await moderate(getDb(), id, body.status, body.hideName === true))) return apiError(404, "not_found", "Not found");
  return json({ ok: true });
};

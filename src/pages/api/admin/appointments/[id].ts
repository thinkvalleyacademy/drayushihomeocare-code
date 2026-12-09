import type { APIRoute } from "astro";
import { isStatus, updateStatus } from "../../../../lib/admin";
import { guardWrite, readJson } from "../../../../lib/admin-api";
import { getDb } from "../../../../lib/db";
import { apiError, json } from "../../../../lib/security";

export const prerender = false;

/** PATCH /api/admin/appointments/:id { status } */
export const PATCH: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const id = Number(ctx.params.id);
  const body = await readJson<{ status?: unknown }>(ctx.request);
  if (!Number.isInteger(id) || !isStatus(body?.status)) return apiError(400, "validation", "Invalid id or status");
  const r = await updateStatus(getDb(), id, body.status);
  if (!r.ok) return r.code === "not_found" ? apiError(404, "not_found", "Not found") : apiError(400, "invalid_transition", "That status change is not allowed");
  return json({ ok: true });
};

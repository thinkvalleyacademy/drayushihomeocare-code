import type { APIRoute } from "astro";
import { blockSlot, unblockSlot } from "../../../../lib/admin";
import { cleanReason, guardWrite, readJson } from "../../../../lib/admin-api";
import { getDb } from "../../../../lib/db";
import { apiError, json } from "../../../../lib/security";

export const prerender = false;

/** POST { slotStart, reason } blocks; DELETE { slotStart } unblocks */
export const POST: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const body = await readJson<{ slotStart?: unknown; reason?: unknown }>(ctx.request);
  if (typeof body?.slotStart !== "string" || !(await blockSlot(getDb(), body.slotStart, cleanReason(body.reason)))) {
    return apiError(400, "validation", "Invalid slotStart");
  }
  return json({ ok: true }, 201);
};

export const DELETE: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const body = await readJson<{ slotStart?: unknown }>(ctx.request);
  if (typeof body?.slotStart !== "string" || Number.isNaN(new Date(body.slotStart).getTime())) return apiError(400, "validation", "Invalid slotStart");
  await unblockSlot(getDb(), body.slotStart);
  return json({ ok: true });
};

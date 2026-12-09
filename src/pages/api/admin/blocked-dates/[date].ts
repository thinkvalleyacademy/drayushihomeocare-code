import type { APIRoute } from "astro";
import { unblockDate } from "../../../../lib/admin";
import { guardWrite } from "../../../../lib/admin-api";
import { getDb } from "../../../../lib/db";
import { json } from "../../../../lib/security";

export const prerender = false;

export const DELETE: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  await unblockDate(getDb(), String(ctx.params.date));
  return json({ ok: true });
};

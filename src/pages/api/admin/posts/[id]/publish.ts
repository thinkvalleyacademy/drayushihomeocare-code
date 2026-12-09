import type { APIRoute } from "astro";
import { guardWrite, readJson } from "../../../../../lib/admin-api";
import { setPublished } from "../../../../../lib/blog";
import { getDb } from "../../../../../lib/db";
import { apiError, json } from "../../../../../lib/security";

export const prerender = false;

/** POST /api/admin/posts/:id/publish { published: boolean } */
export const POST: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const id = Number(ctx.params.id);
  const body = await readJson<{ published?: unknown }>(ctx.request);
  if (!Number.isInteger(id) || typeof body?.published !== "boolean") return apiError(400, "validation", "Invalid request");
  if (!(await setPublished(getDb(), id, body.published))) return apiError(404, "not_found", "Not found");
  return json({ ok: true });
};

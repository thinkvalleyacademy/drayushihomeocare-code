import type { APIRoute } from "astro";
import { guardWrite, readJson } from "../../../../lib/admin-api";
import { adminList, createPost, postSchema } from "../../../../lib/blog";
import { getDb } from "../../../../lib/db";
import { apiError, json } from "../../../../lib/security";
import { failedFields } from "../../../../lib/validate";

export const prerender = false;
const CONFLICT = { slug_taken: "This slug is already used in this language", translation_taken: "That article already has a version in this language", not_found: "Not found" } as const;

/** GET /api/admin/posts: all posts, newest edit first (session checked by middleware). */
export const GET: APIRoute = async () => json({ items: await adminList(getDb()) });

/** POST /api/admin/posts: create a draft. */
export const POST: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const parsed = postSchema.safeParse(await readJson(ctx.request));
  if (!parsed.success) return apiError(400, "validation", `Please check: ${failedFields(parsed.error).join(", ")}`);
  const r = await createPost(getDb(), parsed.data);
  if (!r.ok) return apiError(409, r.code, CONFLICT[r.code]);
  return json({ ok: true, id: r.id }, 201);
};

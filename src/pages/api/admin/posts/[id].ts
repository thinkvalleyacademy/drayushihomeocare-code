import type { APIRoute } from "astro";
import { guardWrite, readJson } from "../../../../lib/admin-api";
import { deletePost, getPost, postSchema, updatePost } from "../../../../lib/blog";
import { getDb } from "../../../../lib/db";
import { apiError, json } from "../../../../lib/security";
import { failedFields } from "../../../../lib/validate";

export const prerender = false;
const CONFLICT = { slug_taken: "This slug is already used in this language", translation_taken: "That article already has a version in this language" } as const;
const idOf = (v: string | undefined) => (/^\d+$/.test(v ?? "") ? Number(v) : null);

export const GET: APIRoute = async (ctx) => {
  const id = idOf(ctx.params.id);
  const post = id === null ? null : await getPost(getDb(), id);
  return post ? json({ post }) : apiError(404, "not_found", "Not found");
};

export const PUT: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const id = idOf(ctx.params.id);
  if (id === null) return apiError(404, "not_found", "Not found");
  const parsed = postSchema.safeParse(await readJson(ctx.request));
  if (!parsed.success) return apiError(400, "validation", `Please check: ${failedFields(parsed.error).join(", ")}`);
  const r = await updatePost(getDb(), id, parsed.data);
  if (!r.ok) return r.code === "not_found" ? apiError(404, "not_found", "Not found") : apiError(409, r.code, CONFLICT[r.code]);
  return json({ ok: true, id });
};

export const DELETE: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const id = idOf(ctx.params.id);
  if (id === null || !(await deletePost(getDb(), id))) return apiError(404, "not_found", "Not found");
  return json({ ok: true });
};

import type { APIRoute } from "astro";
import { guardWrite, readJson } from "../../../../lib/admin-api";
import { renderMarkdown } from "../../../../lib/markdown";
import { apiError, json } from "../../../../lib/security";

export const prerender = false;

/** POST /api/admin/posts/preview { body_md }: the same safe renderer the public page uses. */
export const POST: APIRoute = async (ctx) => {
  const denied = guardWrite(ctx);
  if (denied) return denied;
  const body = await readJson<{ body_md?: unknown }>(ctx.request);
  if (typeof body?.body_md !== "string" || body.body_md.length > 50_000) return apiError(400, "validation", "Invalid request");
  const { html, words } = renderMarkdown(body.body_md);
  return json({ html, words });
};

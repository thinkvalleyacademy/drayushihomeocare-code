/** Shared helpers for /api/admin endpoints. */
import type { APIContext } from "astro";
import { isCsrfSafe } from "./auth";
import { apiError } from "./security";

/** Session is enforced by middleware; this adds the CSRF check for state-changing calls. */
export function guardWrite(ctx: APIContext): Response | null {
  if (!ctx.locals.admin) return apiError(401, "unauthorized", "Please log in");
  if (!isCsrfSafe(ctx.request, ctx.url.origin)) return apiError(403, "csrf", "Request rejected");
  return null;
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    return (await req.json()) as T;
  } catch {
    return null;
  }
}

export const cleanReason = (v: unknown) => (typeof v === "string" ? v.trim().replace(/[<>]/g, "").slice(0, 120) || null : null);

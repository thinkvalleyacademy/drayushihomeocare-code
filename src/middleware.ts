import { defineMiddleware } from "astro:middleware";
import { getSession, readCookie, SESSION_COOKIE } from "./lib/auth";
import { applySecurityHeaders, apiError } from "./lib/security";

const PUBLIC_ADMIN = new Set(["/admin/login", "/api/admin/login"]);
const isAdminPath = (p: string) => p === "/admin" || p.startsWith("/admin/") || p.startsWith("/api/admin/");

// Security headers on every on-demand response; session guard on admin pages and API (LLD section 6).
export const onRequest = defineMiddleware(async (ctx, next) => {
  const path = ctx.url.pathname.replace(/\/$/, "") || "/";
  if (isAdminPath(path) && !ctx.isPrerendered) {
    const { getDb } = await import("./lib/db");
    const admin = await getSession(getDb(), readCookie(ctx.request.headers.get("cookie"), SESSION_COOKIE), new Date());
    if (admin) ctx.locals.admin = admin;
    else if (!PUBLIC_ADMIN.has(path)) {
      const res = path.startsWith("/api/") ? apiError(401, "unauthorized", "Please log in") : ctx.redirect("/admin/login", 302);
      return applySecurityHeaders(res, path);
    }
  }
  const res = await next();
  if (isAdminPath(path)) res.headers.set("cache-control", "no-store");
  return applySecurityHeaders(res, ctx.url.pathname);
});

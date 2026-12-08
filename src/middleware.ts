import { defineMiddleware } from "astro:middleware";
import { applySecurityHeaders } from "./lib/security";

// Security headers on every on-demand response. Admin session guard is added in week 4 (LLD section 6).
export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  return applySecurityHeaders(res, ctx.url.pathname);
});

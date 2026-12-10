import type { APIRoute } from "astro";
import { allPublishedForSitemap } from "../lib/blog";
import { getDb } from "../lib/db";

export const prerender = false;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Published blog posts with hreflang alternates. Listed in sitemap-index.xml through customSitemaps. */
export const GET: APIRoute = async ({ site }) => {
  const base = (site?.toString() ?? "").replace(/\/$/, "");
  const rows = await allPublishedForSitemap(getDb());
  const byGroup = new Map<string, typeof rows>();
  for (const r of rows) byGroup.set(r.translation_group, [...(byGroup.get(r.translation_group) ?? []), r]);
  const loc = (r: (typeof rows)[number]) => `${base}/${r.lang}/blog/${r.slug}`;
  const urls = rows.map((r) => {
    const alts = byGroup.get(r.translation_group)!;
    const links = alts.length > 1
      ? alts.map((a) => `<xhtml:link rel="alternate" hreflang="${a.lang === "hi" ? "hi-IN" : "en-IN"}" href="${esc(loc(a))}"/>`).join("")
      : "";
    return `<url><loc>${esc(loc(r))}</loc><lastmod>${r.updated_at.slice(0, 10)}</lastmod>${links}</url>`;
  });
  const listing = ["hi", "en"].map((l) => `<url><loc>${base}/${l}/blog</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${[...listing, ...urls].join("")}</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=300, s-maxage=3600" } });
};

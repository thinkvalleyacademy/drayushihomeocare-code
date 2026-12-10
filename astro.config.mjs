// @ts-check
import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import preact from "@astrojs/preact";
import sitemap from "@astrojs/sitemap";

// Replace with the final domain before go-live (also set SITE_URL in the environment).
const SITE = process.env.SITE_URL ?? "https://drayushihomeocare.pages.dev";

export default defineConfig({
  site: SITE,
  // Static-first: pages are prerendered unless they opt out with `export const prerender = false`
  output: "static",
  // Images are optimised at build time, so no paid Cloudflare Images binding is needed.
  adapter: cloudflare({ imageService: "compile" }),
  integrations: [
    preact(),
    sitemap({
      filter: (page) => !page.includes("/admin") && !page.includes("/api/"),
      // Blog posts live in D1, so they get their own on-demand sitemap.
      customSitemaps: [`${SITE.replace(/\/$/, "")}/sitemap-blog.xml`],
      i18n: { defaultLocale: "hi", locales: { hi: "hi-IN", en: "en-IN" } },
    }),
  ],
  i18n: {
    locales: ["hi", "en"],
    defaultLocale: "hi", // default language to be confirmed with the doctor (BRD open question 6)
    // Manual: language prefixes come from src/pages/[lang]/. Astro's automatic i18n middleware would
    // 404 every on-demand page without a language prefix, which broke /admin/login and the admin pages.
    routing: "manual",
  },
  trailingSlash: "ignore",
});

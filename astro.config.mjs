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
      i18n: { defaultLocale: "hi", locales: { hi: "hi-IN", en: "en-IN" } },
    }),
  ],
  i18n: {
    locales: ["hi", "en"],
    defaultLocale: "hi", // default language to be confirmed with the doctor (BRD open question 6)
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  trailingSlash: "ignore",
});

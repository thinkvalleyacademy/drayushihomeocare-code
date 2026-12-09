import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Condition pages: file path is <lang>/<slug>.md, so ids are unique per language.
 *  Condition pages (BRD FR-PUB-04): one Markdown file per topic per language. No cure claims. */
const conditions = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/conditions" }),
  schema: z.object({
    title: z.string().max(60),
    description: z.string().max(155),
    lang: z.enum(["hi", "en"]),
    order: z.number().default(0),
    placeholder: z.boolean().default(false),
    icon: z.string().default("leaf"),
  }),
});

export const collections = { conditions };

import { beforeEach, describe, expect, it } from "vitest";
import { adminList, allPublishedForSitemap, createPost, getPost, getPublished, listPublished, postSchema, relatedPosts, setPublished, translations, updatePost } from "../../src/lib/blog";
import { testDb } from "../helpers/db";

let t: ReturnType<typeof testDb>;
const input = (over: Record<string, unknown> = {}) =>
  postSchema.parse({ lang: "en", slug: "first-post", title: "First post", excerpt: "A short summary of the post.", body_md: "## Hello\n\nSome body text here.", ...over });
const create = async (over: Record<string, unknown> = {}) => {
  const r = await createPost(t.db, input(over));
  if (!r.ok) throw new Error(r.code);
  return r.id;
};

beforeEach(() => (t = testDb()));

describe("blog", () => {
  it("seeds three bilingual launch posts as drafts", async () => {
    const all = await adminList(t.db);
    expect(all).toHaveLength(6);
    expect(all.every((p) => p.status === "draft")).toBe(true);
    expect(new Set(all.map((p) => p.translation_group)).size).toBe(3);
    for (const p of all) expect(postSchema.safeParse(p).success).toBe(true);
  });

  it("T-16: drafts are hidden; publishing shows the post; unpublishing hides it again", async () => {
    const id = await create();
    expect(await getPublished(t.db, "en", "first-post")).toBeNull();
    expect(await listPublished(t.db, "en")).toHaveLength(0);
    await setPublished(t.db, id, true);
    const pub = await getPublished(t.db, "en", "first-post");
    expect(pub?.published_at).toBeTruthy();
    expect(await listPublished(t.db, "en")).toHaveLength(1);
    expect(await listPublished(t.db, "hi")).toHaveLength(0);
    await setPublished(t.db, id, false);
    expect(await getPublished(t.db, "en", "first-post")).toBeNull();
    await setPublished(t.db, id, true);
    expect((await getPost(t.db, id))?.published_at).toBe(pub?.published_at); // first publish date is kept
  });

  it("rejects a duplicate slug in the same language but allows it in the other", async () => {
    await create();
    expect(await createPost(t.db, input())).toEqual({ ok: false, code: "slug_taken" });
    expect((await createPost(t.db, input({ lang: "hi" }))).ok).toBe(true);
  });

  it("links translations, allows one per language, and can unlink", async () => {
    const en = await create();
    const group = (await getPost(t.db, en))!.translation_group;
    const hi = await create({ lang: "hi", slug: "pehla-lekh", translation_group: group });
    expect(await createPost(t.db, input({ slug: "second", translation_group: group }))).toEqual({ ok: false, code: "translation_taken" });
    await setPublished(t.db, en, true);
    await setPublished(t.db, hi, true);
    expect(await translations(t.db, group)).toEqual({ en: "first-post", hi: "pehla-lekh" });
    expect((await allPublishedForSitemap(t.db)).filter((r) => r.translation_group === group)).toHaveLength(2);
    await updatePost(t.db, hi, input({ lang: "hi", slug: "pehla-lekh" }));
    expect((await getPost(t.db, hi))!.translation_group).not.toBe(group);
    expect(await translations(t.db, group)).toEqual({ en: "first-post" });
  });

  it("validates slugs and cover images", () => {
    expect(postSchema.safeParse({ ...input(), slug: "Bad Slug" }).success).toBe(false);
    expect(postSchema.safeParse({ ...input(), cover_image: "https://elsewhere.example/a.png" }).success).toBe(false);
    expect(postSchema.safeParse({ ...input(), cover_image: "/blog/cover.webp" }).success).toBe(true);
  });

  it("prefers related posts from the same category", async () => {
    const a = await create({ category: "Skin" });
    const b = await create({ slug: "b-post", category: "Sleep" });
    const c = await create({ slug: "c-post", category: "Skin" });
    for (const id of [a, b, c]) await setPublished(t.db, id, true);
    const rel = await relatedPosts(t.db, (await getPost(t.db, a))!);
    expect(rel[0].id).toBe(c);
    expect(rel.map((r) => r.id)).not.toContain(a);
  });
});

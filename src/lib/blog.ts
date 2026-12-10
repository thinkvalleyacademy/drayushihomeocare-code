/** Blog data access (LLD section 10). Posts live in D1; Hindi and English versions share translation_group. */
import { z } from "zod";
import type { Db } from "./db/types";

export type Post = {
  id: number; translation_group: string; lang: "hi" | "en"; slug: string; title: string; excerpt: string;
  body_md: string; cover_image: string | null; category: string | null; author: string; reviewed_by: string | null;
  status: "draft" | "published"; published_at: string | null; updated_at: string;
};

const opt = (max: number) => z.string().trim().max(max).nullish().transform((v) => (v ? v : null));
export const postSchema = z.object({
  lang: z.enum(["hi", "en"]),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug").max(80),
  title: z.string().trim().min(3).max(110),
  excerpt: z.string().trim().min(10).max(200),
  body_md: z.string().trim().min(20).max(50_000),
  cover_image: opt(300).refine((v) => v === null || /^\/(?!\/)[\w./-]+$/.test(v), "cover_image"),
  category: opt(40),
  author: z.string().trim().min(2).max(80).default("Dr. Ayushi Kanojia"),
  reviewed_by: opt(80),
  translation_group: opt(64),
});
export type PostInput = z.infer<typeof postSchema>;

const COLS = "id, translation_group, lang, slug, title, excerpt, body_md, cover_image, category, author, reviewed_by, status, published_at, updated_at";
const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

export const listPublished = (db: Db, lang: string, limit = 50) =>
  db.all<Post>(`SELECT ${COLS} FROM blog_posts WHERE lang = ? AND status = 'published' ORDER BY published_at DESC LIMIT ?`, [lang, limit]);

export const getPublished = (db: Db, lang: string, slug: string) =>
  db.first<Post>(`SELECT ${COLS} FROM blog_posts WHERE lang = ? AND slug = ? AND status = 'published'`, [lang, slug]);

/** Published translations of a post, keyed by language. */
export async function translations(db: Db, group: string): Promise<Partial<Record<"hi" | "en", string>>> {
  const rows = await db.all<{ lang: "hi" | "en"; slug: string }>("SELECT lang, slug FROM blog_posts WHERE translation_group = ? AND status = 'published'", [group]);
  return Object.fromEntries(rows.map((r) => [r.lang, r.slug]));
}

export const relatedPosts = (db: Db, p: Post, limit = 3) =>
  db.all<Post>(
    `SELECT ${COLS} FROM blog_posts WHERE lang = ? AND status = 'published' AND id != ?
     ORDER BY (category IS NOT NULL AND category = ?) DESC, published_at DESC LIMIT ?`,
    [p.lang, p.id, p.category, limit],
  );

export const adminList = (db: Db) => db.all<Post>(`SELECT ${COLS} FROM blog_posts ORDER BY updated_at DESC`);
export const getPost = (db: Db, id: number) => db.first<Post>(`SELECT ${COLS} FROM blog_posts WHERE id = ?`, [id]);
export const allPublishedForSitemap = (db: Db) =>
  db.all<{ lang: string; slug: string; updated_at: string; translation_group: string }>("SELECT lang, slug, updated_at, translation_group FROM blog_posts WHERE status = 'published'");

const newGroup = () => crypto.randomUUID();

export type SaveResult = { ok: true; id: number } | { ok: false; code: "slug_taken" | "not_found" | "translation_taken" };

/** A translation group holds at most one post per language. */
const groupHasLang = async (db: Db, group: string, lang: string, exceptId = 0) =>
  !!(await db.first("SELECT id FROM blog_posts WHERE translation_group = ? AND lang = ? AND id != ?", [group, lang, exceptId]));

export async function createPost(db: Db, p: PostInput): Promise<SaveResult> {
  if (await db.first("SELECT id FROM blog_posts WHERE lang = ? AND slug = ?", [p.lang, p.slug])) return { ok: false, code: "slug_taken" };
  if (p.translation_group && (await groupHasLang(db, p.translation_group, p.lang))) return { ok: false, code: "translation_taken" };
  const r = await db.run(
    `INSERT INTO blog_posts (translation_group, lang, slug, title, excerpt, body_md, cover_image, category, author, reviewed_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [p.translation_group ?? newGroup(), p.lang, p.slug, p.title, p.excerpt, p.body_md, p.cover_image, p.category, p.author, p.reviewed_by],
  );
  return { ok: true, id: r.lastRowId };
}

export async function updatePost(db: Db, id: number, p: PostInput): Promise<SaveResult> {
  const cur = await getPost(db, id);
  if (!cur) return { ok: false, code: "not_found" };
  if (await db.first("SELECT id FROM blog_posts WHERE lang = ? AND slug = ? AND id != ?", [p.lang, p.slug, id])) return { ok: false, code: "slug_taken" };
  let group = p.translation_group;
  if (group && (await groupHasLang(db, group, p.lang, id))) return { ok: false, code: "translation_taken" };
  if (!group) {
    // "Not linked": keep a group of its own, splitting off if it was shared.
    const shared = await db.first("SELECT id FROM blog_posts WHERE translation_group = ? AND id != ?", [cur.translation_group, id]);
    group = shared ? newGroup() : cur.translation_group;
  }
  await db.run(
    `UPDATE blog_posts SET translation_group = ?, lang = ?, slug = ?, title = ?, excerpt = ?, body_md = ?, cover_image = ?,
       category = ?, author = ?, reviewed_by = ?, updated_at = ${NOW} WHERE id = ?`,
    [group, p.lang, p.slug, p.title, p.excerpt, p.body_md, p.cover_image, p.category, p.author, p.reviewed_by, id],
  );
  return { ok: true, id };
}

export async function setPublished(db: Db, id: number, published: boolean): Promise<boolean> {
  const r = await db.run(
    published
      ? `UPDATE blog_posts SET status = 'published', published_at = COALESCE(published_at, ${NOW}), updated_at = ${NOW} WHERE id = ?`
      : `UPDATE blog_posts SET status = 'draft', updated_at = ${NOW} WHERE id = ?`,
    [id],
  );
  return r.changes > 0;
}

export const deletePost = async (db: Db, id: number) => (await db.run("DELETE FROM blog_posts WHERE id = ?", [id])).changes > 0;

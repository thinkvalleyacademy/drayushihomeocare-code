/** Reviews (LLD section 9): submissions stay pending until the doctor approves them. */
import type { Db } from "./db/types";
import type { ReviewInput } from "./validate";

export type PublicReview = { id: number; name: string; city: string | null; rating: number; comment: string; created_at: string };
export type AdminReview = PublicReview & { status: "pending" | "approved" | "rejected"; tag: string | null };

export async function submitReview(db: Db, r: ReviewInput): Promise<void> {
  await db.run("INSERT INTO reviews (name, city, rating, comment, consent) VALUES (?, ?, ?, ?, 1)", [r.name, r.city || null, r.rating, r.comment]);
}

export async function approvedReviews(db: Db, limit = 50) {
  const items = await db.all<PublicReview>(
    "SELECT id, name, city, rating, comment, created_at FROM reviews WHERE status = 'approved' ORDER BY created_at DESC, id DESC LIMIT ?",
    [limit],
  );
  const agg = await db.first<{ n: number; avg: number | null }>("SELECT COUNT(*) AS n, AVG(rating) AS avg FROM reviews WHERE status = 'approved'");
  const count = agg?.n ?? 0;
  return { items, count, average: count ? Math.round((agg!.avg ?? 0) * 10) / 10 : 0 };
}

export const reviewsByStatus = (db: Db, status: AdminReview["status"]) =>
  db.all<AdminReview>("SELECT id, name, city, rating, comment, tag, status, created_at FROM reviews WHERE status = ? ORDER BY created_at DESC, id DESC LIMIT 200", [status]);

/** "Rahul Sharma" -> "R. S." for patients who prefer not to show their name. */
export const initials = (name: string) =>
  name.trim().split(/\s+/).map((p) => `${[...p][0]?.toUpperCase() ?? ""}.`).join(" ");

/** Approve or reject. The only edit allowed is hiding the name (LLD section 9). */
export async function moderate(db: Db, id: number, status: "approved" | "rejected", hideName = false): Promise<boolean> {
  const row = await db.first<{ name: string }>("SELECT name FROM reviews WHERE id = ?", [id]);
  if (!row) return false;
  await db.run("UPDATE reviews SET status = ?, name = ? WHERE id = ?", [status, hideName ? initials(row.name) : row.name, id]);
  return true;
}

/** Words that suggest a cure or result claim; shown to the doctor as a warning, never auto-rejected. */
const CLAIM_RE = /\b(cure[ds]?|guarantee[ds]?|100\s?%|permanent(ly)?|miracle|completely (gone|healed)|no more)\b|ठीक हो गय|इलाज हो गया|गारंटी|जड़ से/i;
export const looksLikeClaim = (text: string) => CLAIM_RE.test(text);

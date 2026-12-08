import type { Db } from "./db/types";

/** SHA-256 hex digest. */
export async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Anonymised IP: peppered hash, so raw IPs are never stored or logged (LLD section 12). */
export const ipHash = async (ip: string, pepper: string) => (await sha256Hex(`${pepper}:${ip}`)).slice(0, 32);

/**
 * Fixed-window rate limit stored in the `rate_limits` table.
 * Returns true when the request is allowed. Old windows are pruned opportunistically.
 */
export async function rateLimit(db: Db, key: string, limit: number, windowSec: number, now: Date): Promise<boolean> {
  const windowStart = new Date(Math.floor(now.getTime() / (windowSec * 1000)) * windowSec * 1000).toISOString();
  await db.run(
    `INSERT INTO rate_limits (key, window_start, count) VALUES (?, ?, 1)
     ON CONFLICT (key, window_start) DO UPDATE SET count = count + 1`,
    [key, windowStart],
  );
  const row = await db.first<{ count: number }>("SELECT count FROM rate_limits WHERE key = ? AND window_start = ?", [key, windowStart]);
  if (Math.random() < 0.05) {
    await db.run("DELETE FROM rate_limits WHERE window_start < ?", [new Date(now.getTime() - 86_400_000).toISOString()]);
  }
  return (row?.count ?? 0) <= limit;
}

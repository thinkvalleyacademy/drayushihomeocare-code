/**
 * Admin authentication (LLD section 6).
 * PBKDF2-SHA256 via Web Crypto (Workers caps iterations at 100,000). Sessions are random 256-bit
 * tokens; only their SHA-256 is stored. 5 failed logins lock the account for 15 minutes.
 */
import type { Db } from "./db/types";
import { sha256Hex } from "./ratelimit";

export const PBKDF2_ITERATIONS = 100_000;
export const SESSION_HOURS = 12;
export const MAX_FAILED = 5;
export const LOCK_MINUTES = 15;
export const SESSION_COOKIE = "ahc_session";

const enc = new TextEncoder();
const b64 = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = (s: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const b64url = (buf: Uint8Array) => b64(buf).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

async function pbkdf2(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}

/** "pbkdf2$<iterations>$<salt b64>$<hash b64>" */
export async function hashPassword(password: string, iterations = PBKDF2_ITERATIONS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${iterations}$${b64(salt)}$${b64(await pbkdf2(password, salt, iterations))}`;
}

const constantTimeEqual = (a: Uint8Array, b: Uint8Array) => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
};

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, iter, salt, hash] = stored.split("$");
  if (scheme !== "pbkdf2" || !iter || !salt || !hash) return false;
  return constantTimeEqual(await pbkdf2(password, unb64(salt), Number(iter)), unb64(hash));
}

type AdminRow = { id: number; email: string; password_hash: string; failed_logins: number; locked_until: string | null };

export type Bootstrap = { email?: string; password?: string };

export type LoginResult = { ok: true; token: string; expiresAt: string } | { ok: false; code: "invalid" | "locked" };

/** Creates the first admin from ADMIN_EMAIL / ADMIN_INITIAL_PASSWORD when no admin exists yet. */
async function maybeBootstrap(db: Db, email: string, password: string, boot: Bootstrap): Promise<void> {
  if (!boot.email || !boot.password || boot.password.length < 10) return;
  if (email !== boot.email.trim().toLowerCase() || password !== boot.password) return;
  const any = await db.first("SELECT id FROM admin_users LIMIT 1");
  if (any) return;
  await db.run("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)", [email, await hashPassword(password)]);
}

export async function login(db: Db, emailRaw: string, password: string, now: Date, boot: Bootstrap = {}): Promise<LoginResult> {
  const email = emailRaw.trim().toLowerCase();
  await maybeBootstrap(db, email, password, boot);
  const user = await db.first<AdminRow>("SELECT * FROM admin_users WHERE email = ?", [email]);
  if (!user) {
    await verifyPassword(password, `pbkdf2$${PBKDF2_ITERATIONS}$AAAAAAAAAAAAAAAAAAAAAA==$AAAA`); // even out timing
    return { ok: false, code: "invalid" };
  }
  if (user.locked_until && user.locked_until > now.toISOString()) return { ok: false, code: "locked" };

  if (!(await verifyPassword(password, user.password_hash))) {
    const failed = user.failed_logins + 1;
    const lock = failed >= MAX_FAILED ? new Date(now.getTime() + LOCK_MINUTES * 60_000).toISOString() : null;
    await db.run("UPDATE admin_users SET failed_logins = ?, locked_until = ? WHERE id = ?", [lock ? 0 : failed, lock, user.id]);
    return { ok: false, code: lock ? "locked" : "invalid" };
  }

  await db.run("UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE id = ?", [user.id]);
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const expiresAt = new Date(now.getTime() + SESSION_HOURS * 3_600_000).toISOString();
  await db.run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", [await sha256Hex(token), user.id, expiresAt]);
  return { ok: true, token, expiresAt };
}

export async function getSession(db: Db, token: string | undefined, now: Date): Promise<{ userId: number; email: string } | null> {
  if (!token || token.length > 100) return null;
  const row = await db.first<{ user_id: number; email: string }>(
    `SELECT s.user_id, u.email FROM sessions s JOIN admin_users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [await sha256Hex(token), now.toISOString()],
  );
  return row ? { userId: row.user_id, email: row.email } : null;
}

export async function logout(db: Db, token: string | undefined): Promise<void> {
  if (token) await db.run("DELETE FROM sessions WHERE token_hash = ?", [await sha256Hex(token)]);
}

export const sessionCookie = (token: string, expiresAt: string) =>
  `${SESSION_COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Expires=${new Date(expiresAt).toUTCString()}`;
export const clearSessionCookie = () => `${SESSION_COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
export const readCookie = (header: string | null, name: string) =>
  header?.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1];

/** CSRF for state-changing admin calls: same origin plus a custom header (LLD section 6). */
export const isCsrfSafe = (req: Request, origin: string) =>
  req.headers.get("x-ahc-admin") === "1" && (req.headers.get("origin") ?? origin) === origin;

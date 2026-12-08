import { beforeEach, describe, expect, it } from "vitest";
import { blockDate, blockSlot, listAppointments, unblockDate } from "../../src/lib/admin";
import { getSession, hashPassword, login, logout, verifyPassword, isCsrfSafe, readCookie } from "../../src/lib/auth";
import { createAppointment, slotsForDate, updateStatus } from "../../src/lib/booking";
import { loadSettings } from "../../src/lib/settings";
import { appointmentSchema } from "../../src/lib/validate";
import { testDb } from "../helpers/db";

const now = new Date("2026-12-08T03:30:00.000Z");
let t: ReturnType<typeof testDb>;

beforeEach(async () => {
  t = testDb();
  t.raw.prepare("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)").run("doc@clinic.test", await hashPassword("correct horse", 1000));
});

describe("passwords", () => {
  it("hashes with a random salt and verifies", async () => {
    const a = await hashPassword("secret-pass", 1000);
    expect(a).not.toBe(await hashPassword("secret-pass", 1000));
    expect(await verifyPassword("secret-pass", a)).toBe(true);
    expect(await verifyPassword("wrong", a)).toBe(false);
    expect(await verifyPassword("x", "garbage")).toBe(false);
  });
});

describe("login and sessions", () => {
  it("logs in (email case-insensitive), validates and ends the session", async () => {
    const r = await login(t.db, " Doc@Clinic.test ", "correct horse", now);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(await getSession(t.db, r.token, now)).toEqual({ userId: 1, email: "doc@clinic.test" });
    const stored = t.raw.prepare("SELECT token_hash FROM sessions").get() as { token_hash: string };
    expect(stored.token_hash).not.toBe(r.token); // only the hash is stored
    expect(await getSession(t.db, r.token, new Date(now.getTime() + 13 * 3_600_000))).toBeNull(); // 12 h expiry
    await logout(t.db, r.token);
    expect(await getSession(t.db, r.token, now)).toBeNull();
  });

  it("T-11: no session means no access", async () => {
    expect(await getSession(t.db, undefined, now)).toBeNull();
    expect(await getSession(t.db, "made-up-token", now)).toBeNull();
  });

  it("T-12: five wrong passwords lock the account for 15 minutes", async () => {
    for (let i = 0; i < 4; i++) expect(await login(t.db, "doc@clinic.test", "nope", now)).toEqual({ ok: false, code: "invalid" });
    expect(await login(t.db, "doc@clinic.test", "nope", now)).toEqual({ ok: false, code: "locked" });
    expect(await login(t.db, "doc@clinic.test", "correct horse", now)).toEqual({ ok: false, code: "locked" });
    const later = new Date(now.getTime() + 16 * 60_000);
    expect((await login(t.db, "doc@clinic.test", "correct horse", later)).ok).toBe(true);
  });

  it("bootstraps the first admin from environment secrets only when none exists", async () => {
    const fresh = testDb();
    const boot = { email: "Owner@Clinic.test", password: "a-long-initial-pass" };
    expect((await login(fresh.db, "owner@clinic.test", "short", now, boot)).ok).toBe(false);
    expect((await login(fresh.db, "owner@clinic.test", "a-long-initial-pass", now, boot)).ok).toBe(true);
    // a second bootstrap identity is ignored once an admin exists
    expect((await login(fresh.db, "other@x.test", "another-long-pass", now, { email: "other@x.test", password: "another-long-pass" })).ok).toBe(false);
    expect(fresh.raw.prepare("SELECT COUNT(*) AS n FROM admin_users").get()).toEqual({ n: 1 });
  });

  it("CSRF guard needs the custom header and same origin", () => {
    const o = "https://site.test";
    const mk = (h: Record<string, string>) => new Request(`${o}/api/admin/x`, { method: "POST", headers: h });
    expect(isCsrfSafe(mk({ "x-ahc-admin": "1", origin: o }), o)).toBe(true);
    expect(isCsrfSafe(mk({ origin: o }), o)).toBe(false);
    expect(isCsrfSafe(mk({ "x-ahc-admin": "1", origin: "https://evil.test" }), o)).toBe(false);
    expect(readCookie("a=1; ahc_session=abc", "ahc_session")).toBe("abc");
  });
});

describe("admin booking list and blocking", () => {
  it("lists a day's appointments with patient details and changes status", async () => {
    const settings = await loadSettings(t.db);
    const input = appointmentSchema.parse({ slotStart: "2026-12-09T10:50:00.000Z", visitMode: "audio", patientType: "followup", lang: "hi", fullName: "Sita Devi", phone: "9876543210", age: 67, gender: "female", city: "Prayagraj", concern: "Follow-up visit", consent: true, turnstileToken: "t", website: "" });
    await createAppointment(t.db, input, settings, now);
    const list = await listAppointments(t.db, "2026-12-09");
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ full_name: "Sita Devi", status: "pending", visit_mode: "audio" });
    expect(await listAppointments(t.db, "2026-12-10")).toHaveLength(0);
    expect(await updateStatus(t.db, list[0].id, "confirmed")).toEqual({ ok: true });
  });

  it("blocking a day or slot removes availability; unblocking restores it", async () => {
    const settings = await loadSettings(t.db);
    await blockDate(t.db, "2026-12-09", "Holiday");
    expect(await slotsForDate(t.db, "2026-12-09", settings, now)).toEqual([]);
    await unblockDate(t.db, "2026-12-09");
    expect(await slotsForDate(t.db, "2026-12-09", settings, now)).toHaveLength(9);
    await blockSlot(t.db, "2026-12-09T09:30:00.000Z", null);
    expect((await slotsForDate(t.db, "2026-12-09", settings, now))[0].available).toBe(false);
  });
});

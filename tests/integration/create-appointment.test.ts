import { beforeEach, describe, expect, it, vi } from "vitest";
import { handleCreateAppointment, type Deps } from "../../src/lib/create-appointment-handler";
import { testDb } from "../helpers/db";

const now = new Date("2026-12-08T03:30:00.000Z"); // 8 Dec 2026, 09:00 IST
const ORIGIN = "https://site.test";

const body = (over: Record<string, unknown> = {}) => ({
  slotStart: "2026-12-09T10:50:00.000Z", visitMode: "video", patientType: "new", lang: "hi",
  fullName: "Rahul S.", phone: "9876543210", age: 34, gender: "male", city: "Varanasi",
  concern: "Short description", consent: true, turnstileToken: "ok", website: "",
  ...over,
});

const req = (b: unknown, headers: Record<string, string> = {}) =>
  new Request(`${ORIGIN}/api/appointments`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: ORIGIN, ...headers },
    body: JSON.stringify(b),
  });

let t: ReturnType<typeof testDb>;
let deps: Deps;
let pending: Promise<unknown>[];
let sendEmailFn: ReturnType<typeof vi.fn>;

beforeEach(() => {
  t = testDb();
  pending = [];
  sendEmailFn = vi.fn(async () => true);
  deps = {
    db: t.db, now, ip: "203.0.113.7", siteOrigin: ORIGIN, pepper: "pepper",
    verifyTurnstile: async (tok) => tok === "ok",
    email: { apiKey: "k", from: "bookings@site.test", to: "", siteUrl: ORIGIN },
    waitUntil: (p) => void pending.push(p),
    sendEmailFn: sendEmailFn as unknown as Deps["sendEmailFn"],
  };
});

describe("POST /api/appointments", () => {
  it("creates a booking, returns 201 and emails the doctor in the background", async () => {
    const res = await handleCreateAppointment(req(body()), deps);
    expect(res.status).toBe(201);
    const data = (await res.json()) as { bookingCode: string; waLink: string };
    expect(data.bookingCode).toMatch(/^AHC-0912-1620-/);
    expect(data.waLink).toContain("wa.me/916390189753");
    await Promise.all(pending);
    expect(sendEmailFn).toHaveBeenCalledOnce();
    const [cfg, mail] = sendEmailFn.mock.calls[0];
    expect(cfg.to).toBe("drayushihomoeocare@gmail.com"); // falls back to settings.notify_email
    expect(mail.subject).toBe(`New booking ${data.bookingCode} – Wed 9 Dec, 4:20 PM (video)`);
  });

  it("stores utm source from the first-party cookie, ignoring junk", async () => {
    await handleCreateAppointment(req(body(), { cookie: "a=1; ahc_src=instagram" }), deps);
    await handleCreateAppointment(req(body({ slotStart: "2026-12-09T11:10:00.000Z" }), { cookie: "ahc_src=<x>" }), deps);
    expect(t.raw.prepare("SELECT source FROM appointments ORDER BY id").all()).toEqual([{ source: "instagram" }, { source: null }]);
  });

  it("T-05: second booking of the same slot gets 409", async () => {
    const [a, b] = await Promise.all([
      handleCreateAppointment(req(body()), deps),
      handleCreateAppointment(req(body({ phone: "9123456789" })), { ...deps, ip: "198.51.100.1" }),
    ]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
  });

  it("T-07 and T-08: invalid phone or missing consent gives 400 with field names", async () => {
    const r1 = await handleCreateAppointment(req(body({ phone: "123" })), deps);
    expect(r1.status).toBe(400);
    expect(((await r1.json()) as { error: { fields: string[] } }).error.fields).toEqual(["phone"]);
    const r2 = await handleCreateAppointment(req(body({ consent: false })), deps);
    expect(((await r2.json()) as { error: { fields: string[] } }).error.fields).toEqual(["consent"]);
  });

  it("T-09: a filled honeypot is rejected silently (looks OK, nothing stored)", async () => {
    const res = await handleCreateAppointment(req(body({ website: "http://spam" })), deps);
    expect(res.status).toBe(200);
    expect(t.raw.prepare("SELECT COUNT(*) AS n FROM appointments").get()).toEqual({ n: 0 });
  });

  it("T-10: six rapid submissions from one IP hit the rate limit", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await handleCreateAppointment(req(body({ phone: "12" })), deps)).status);
    expect(statuses).toEqual([400, 400, 400, 400, 400, 429]);
    expect((await handleCreateAppointment(req(body()), { ...deps, ip: "198.51.100.9" })).status).toBe(201);
  });

  it("rejects a failed spam check, a cross-origin request and non-JSON", async () => {
    expect((await handleCreateAppointment(req(body({ turnstileToken: "bad" })), deps)).status).toBe(400);
    expect((await handleCreateAppointment(req(body(), { origin: "https://evil.test" }), deps)).status).toBe(403);
    const plain = new Request(`${ORIGIN}/api/appointments`, { method: "POST", headers: { "content-type": "text/plain", origin: ORIGIN }, body: "x" });
    expect((await handleCreateAppointment(plain, deps)).status).toBe(415);
  });

  it("still books when email is not configured", async () => {
    const res = await handleCreateAppointment(req(body()), { ...deps, email: null });
    expect(res.status).toBe(201);
    expect(pending).toHaveLength(0);
  });

  it("never stores the raw IP", async () => {
    await handleCreateAppointment(req(body()), deps);
    const keys = t.raw.prepare("SELECT key FROM rate_limits").all() as { key: string }[];
    expect(keys.every((k) => !k.key.includes("203.0.113.7"))).toBe(true);
  });
});

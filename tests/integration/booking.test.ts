import { beforeEach, describe, expect, it } from "vitest";
import { availabilityForMonth, createAppointment, slotsForDate, updateStatus } from "../../src/lib/booking";
import { loadSettings, type Settings } from "../../src/lib/settings";
import { appointmentSchema, type AppointmentInput } from "../../src/lib/validate";
import { testDb } from "../helpers/db";

const now = new Date("2026-12-08T03:30:00.000Z"); // 8 Dec 2026, 09:00 IST
const slot = "2026-12-09T10:50:00.000Z"; // 9 Dec, 16:20 IST

const input = (over: Partial<Record<string, unknown>> = {}): AppointmentInput =>
  appointmentSchema.parse({
    slotStart: slot, visitMode: "video", patientType: "new", lang: "en",
    fullName: "Rahul S.", phone: "9876543210", age: 34, gender: "male",
    city: "Varanasi", concern: "Short description", consent: true, turnstileToken: "t", website: "",
    ...over,
  });

let t: ReturnType<typeof testDb>;
let settings: Settings;

beforeEach(async () => {
  t = testDb();
  settings = await loadSettings(t.db);
});

describe("settings", () => {
  it("loads defaults from the seed migration", () => {
    expect(settings.slot).toEqual({ start: "15:00", end: "18:00", minutes: 20, leadMin: 120, maxDays: 30 });
  });
});

describe("createAppointment", () => {
  it("stores the appointment and patient details and returns a code and WhatsApp link", async () => {
    const r = await createAppointment(t.db, input(), settings, now, { source: "instagram" });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.bookingCode).toMatch(/^AHC-0912-1620-/);
    expect(r.waLink).toContain("wa.me/916390189753");
    const row = t.raw
      .prepare("SELECT a.status, a.source, p.phone_e164 FROM appointments a JOIN patient_details p ON p.appointment_id = a.id")
      .get();
    expect(row).toEqual({ status: "pending", source: "instagram", phone_e164: "+919876543210" });
  });

  it("T-05: the same slot cannot be booked twice", async () => {
    const results = await Promise.all([
      createAppointment(t.db, input(), settings, now),
      createAppointment(t.db, input({ phone: "9123456789" }), settings, now),
    ]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(results.filter((r) => !r.ok)).toHaveLength(1);
    expect(t.raw.prepare("SELECT COUNT(*) AS n FROM appointments").get()).toEqual({ n: 1 });
  });

  it("T-05: the database index rejects a duplicate even if the slot check is bypassed", () => {
    const ins = t.raw.prepare("INSERT INTO appointments (booking_code, slot_start_utc, visit_mode, patient_type, lang) VALUES (?, ?, 'video', 'new', 'en')");
    ins.run("AHC-0912-1620-AA", slot);
    expect(() => ins.run("AHC-0912-1620-BB", slot)).toThrow(/UNIQUE constraint failed/);
  });

  it("T-06: cancel then rebook the same slot gives a new booking code", async () => {
    const first = await createAppointment(t.db, input(), settings, now);
    if (!first.ok) throw new Error("first booking failed");
    const { id } = t.raw.prepare("SELECT id FROM appointments WHERE booking_code = ?").get(first.bookingCode) as { id: number };
    expect(await updateStatus(t.db, id, "cancelled")).toEqual({ ok: true });
    const again = await createAppointment(t.db, input(), settings, now);
    expect(again.ok).toBe(true);
    if (again.ok) expect(again.bookingCode).not.toBe(first.bookingCode);
  });

  it("rejects a slot that is blocked, outside the window, or not on the grid", async () => {
    t.raw.prepare("INSERT INTO blocked_slots (slot_start_utc) VALUES (?)").run(slot);
    expect(await createAppointment(t.db, input(), settings, now)).toEqual({ ok: false, code: "slot_unavailable" });
    expect(await createAppointment(t.db, input({ slotStart: "2026-12-09T10:55:00.000Z" }), settings, now)).toEqual({ ok: false, code: "slot_unavailable" });
    expect(await createAppointment(t.db, input({ slotStart: "2026-12-09T13:00:00.000Z" }), settings, now)).toEqual({ ok: false, code: "slot_unavailable" });
  });

  it("deleting an appointment removes patient details (retention)", async () => {
    await createAppointment(t.db, input(), settings, now);
    t.raw.prepare("DELETE FROM appointments").run();
    expect(t.raw.prepare("SELECT COUNT(*) AS n FROM patient_details").get()).toEqual({ n: 0 });
  });
});

describe("slots and availability", () => {
  it("shows booked and blocked slots as unavailable, and blocked days as empty", async () => {
    await createAppointment(t.db, input(), settings, now);
    const slots = await slotsForDate(t.db, "2026-12-09", settings, now);
    expect(slots.find((s) => s.start === slot)?.available).toBe(false);
    t.raw.prepare("INSERT INTO blocked_dates (date_ist) VALUES ('2026-12-10')").run();
    expect(await slotsForDate(t.db, "2026-12-10", settings, now)).toEqual([]);
  });

  it("counts free slots per day for a month", async () => {
    await createAppointment(t.db, input(), settings, now);
    const { days } = await availabilityForMonth(t.db, "2026-12", settings, now);
    const free = Object.fromEntries(days.map((d) => [d.date, d.free]));
    expect(free["2026-12-07"]).toBe(0); // past
    expect(free["2026-12-08"]).toBe(9); // today, all after 11:00 IST lead cut-off
    expect(free["2026-12-09"]).toBe(8); // one booked
  });
});

describe("updateStatus", () => {
  it("rejects invalid transitions and unknown ids", async () => {
    const r = await createAppointment(t.db, input(), settings, now);
    if (!r.ok) throw new Error();
    const { id } = t.raw.prepare("SELECT id FROM appointments").get() as { id: number };
    expect(await updateStatus(t.db, id, "completed")).toEqual({ ok: false, code: "invalid_transition" });
    expect(await updateStatus(t.db, 999, "confirmed")).toEqual({ ok: false, code: "not_found" });
  });
});

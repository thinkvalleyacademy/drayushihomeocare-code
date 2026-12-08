import { bookingCode } from "./booking-code";
import { isUniqueViolation, type Db } from "./db/types";
import type { Settings } from "./settings";
import { ACTIVE_STATUSES, canTransition, type AppointmentStatus } from "./status";
import { datesOfMonth, generateSlots, istDateOf, istToUtc, isDateInRange, type Slot } from "./slots";
import type { AppointmentInput } from "./validate";
import { bookingMessage, waLink } from "./whatsapp";

const ACTIVE_SQL = ACTIVE_STATUSES.map((s) => `'${s}'`).join(",");
const DAY = 86_400_000;

/** Slots for one IST date, with taken and blocked slots marked unavailable. */
export async function slotsForDate(db: Db, date: string, settings: Settings, now: Date): Promise<Slot[]> {
  if (!isDateInRange(date, settings.slot, now)) return [];
  const from = istToUtc(date, "00:00").toISOString();
  const to = new Date(istToUtc(date, "00:00").getTime() + DAY).toISOString();
  const [taken, blockedDay, blockedSlots] = await Promise.all([
    db.all<{ slot_start_utc: string }>(
      `SELECT slot_start_utc FROM appointments WHERE slot_start_utc >= ? AND slot_start_utc < ? AND status IN (${ACTIVE_SQL})`,
      [from, to],
    ),
    db.first("SELECT date_ist FROM blocked_dates WHERE date_ist = ?", [date]),
    db.all<{ slot_start_utc: string }>(
      "SELECT slot_start_utc FROM blocked_slots WHERE slot_start_utc >= ? AND slot_start_utc < ?",
      [from, to],
    ),
  ]);
  return generateSlots(
    date,
    settings.slot,
    now,
    new Set(taken.map((r) => r.slot_start_utc)),
    blockedDay ? new Set([date]) : new Set(),
    new Set(blockedSlots.map((r) => r.slot_start_utc)),
  );
}

/** Number of free slots per day for a month ("YYYY-MM"). */
export async function availabilityForMonth(db: Db, month: string, settings: Settings, now: Date) {
  const days = await Promise.all(
    datesOfMonth(month).map(async (date) => ({
      date,
      free: (await slotsForDate(db, date, settings, now)).filter((s) => s.available).length,
    })),
  );
  return { month, days };
}

export type CreateResult =
  | { ok: true; bookingCode: string; slotStart: string; visitMode: string; waLink: string }
  | { ok: false; code: "slot_unavailable" | "slot_taken" };

/**
 * Create-appointment algorithm, steps 4 to 6 and 8 (LLD section 5.4).
 * Rate limiting, spam token and validation (steps 1 to 3) happen in the endpoint first.
 */
export async function createAppointment(
  db: Db,
  input: AppointmentInput,
  settings: Settings,
  now: Date,
  opts: { source?: string | null; rand?: () => number } = {},
): Promise<CreateResult> {
  const slotStart = new Date(input.slotStart).toISOString();
  const date = istDateOf(slotStart);
  const slot = (await slotsForDate(db, date, settings, now)).find((s) => s.start === slotStart);
  if (!slot?.available) return { ok: false, code: "slot_unavailable" };

  for (let attempt = 0; attempt < 3; attempt++) {
    const code = bookingCode(slotStart, opts.rand);
    try {
      await db.batch([
        {
          sql: `INSERT INTO appointments (booking_code, slot_start_utc, slot_minutes, visit_mode, patient_type, lang, source)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
          params: [code, slotStart, settings.slot.minutes, input.visitMode, input.patientType, input.lang, opts.source ?? null],
        },
        {
          sql: `INSERT INTO patient_details (appointment_id, full_name, phone_e164, age, gender, city, concern, consent_at)
                VALUES (last_insert_rowid(), ?, ?, ?, ?, ?, ?, ?)`,
          params: [input.fullName, input.phone, input.age, input.gender, input.city, input.concern, now.toISOString()],
        },
      ]);
      const when = `${date} ${slot.label} IST`;
      return {
        ok: true,
        bookingCode: code,
        slotStart,
        visitMode: input.visitMode,
        waLink: waLink(settings.whatsappNumber, bookingMessage(input.lang, code, when)),
      };
    } catch (err) {
      if (isUniqueViolation(err, "booking_code")) continue; // rare random collision: new code
      if (isUniqueViolation(err)) return { ok: false, code: "slot_taken" };
      throw err;
    }
  }
  throw new Error("Could not generate a unique booking code");
}

export async function updateStatus(
  db: Db,
  id: number,
  to: AppointmentStatus,
): Promise<{ ok: true } | { ok: false; code: "not_found" | "invalid_transition" }> {
  const row = await db.first<{ status: AppointmentStatus }>("SELECT status FROM appointments WHERE id = ?", [id]);
  if (!row) return { ok: false, code: "not_found" };
  if (!canTransition(row.status, to)) return { ok: false, code: "invalid_transition" };
  await db.run(
    "UPDATE appointments SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND status = ?",
    [to, id, row.status],
  );
  return { ok: true };
}

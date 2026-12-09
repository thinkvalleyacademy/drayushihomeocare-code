/** Admin data access: booking list, status changes, blocked days and slots. */
import { updateStatus } from "./booking";
import type { Db } from "./db/types";
import { istToUtc, isIsoDate } from "./slots";
import { STATUSES, type AppointmentStatus } from "./status";

export type AdminAppointment = {
  id: number; booking_code: string; slot_start_utc: string; visit_mode: string; patient_type: string;
  status: AppointmentStatus; lang: string; source: string | null; created_at: string;
  full_name: string; phone_e164: string; age: number; gender: string; city: string; concern: string;
};

/** Appointments whose slot falls on the given IST dates (inclusive). */
export async function listAppointments(db: Db, from: string, to = from): Promise<AdminAppointment[]> {
  if (!isIsoDate(from) || !isIsoDate(to)) throw new Error("invalid date");
  const start = istToUtc(from, "00:00").toISOString();
  const end = new Date(istToUtc(to, "00:00").getTime() + 86_400_000).toISOString();
  return db.all<AdminAppointment>(
    `SELECT a.id, a.booking_code, a.slot_start_utc, a.visit_mode, a.patient_type, a.status, a.lang, a.source, a.created_at,
            p.full_name, p.phone_e164, p.age, p.gender, p.city, p.concern
     FROM appointments a JOIN patient_details p ON p.appointment_id = a.id
     WHERE a.slot_start_utc >= ? AND a.slot_start_utc < ?
     ORDER BY a.slot_start_utc, a.id`,
    [start, end],
  );
}

export const isStatus = (s: unknown): s is AppointmentStatus => typeof s === "string" && (STATUSES as readonly string[]).includes(s);

export { updateStatus };

export async function blockDate(db: Db, date: string, reason: string | null) {
  if (!isIsoDate(date)) return false;
  await db.run("INSERT INTO blocked_dates (date_ist, reason) VALUES (?, ?) ON CONFLICT (date_ist) DO UPDATE SET reason = excluded.reason", [date, reason]);
  return true;
}
export const unblockDate = (db: Db, date: string) => db.run("DELETE FROM blocked_dates WHERE date_ist = ?", [date]);

export async function blockSlot(db: Db, slotStart: string, reason: string | null) {
  const d = new Date(slotStart);
  if (Number.isNaN(d.getTime())) return false;
  await db.run("INSERT INTO blocked_slots (slot_start_utc, reason) VALUES (?, ?) ON CONFLICT (slot_start_utc) DO UPDATE SET reason = excluded.reason", [d.toISOString(), reason]);
  return true;
}
export const unblockSlot = (db: Db, slotStart: string) =>
  db.run("DELETE FROM blocked_slots WHERE slot_start_utc = ?", [new Date(slotStart).toISOString()]);

export const listBlockedDates = (db: Db, fromDate: string) =>
  db.all<{ date_ist: string; reason: string | null }>("SELECT date_ist, reason FROM blocked_dates WHERE date_ist >= ? ORDER BY date_ist", [fromDate]);

export async function listBlockedSlots(db: Db, date: string) {
  const start = istToUtc(date, "00:00").toISOString();
  const end = new Date(istToUtc(date, "00:00").getTime() + 86_400_000).toISOString();
  return db.all<{ slot_start_utc: string; reason: string | null }>(
    "SELECT slot_start_utc, reason FROM blocked_slots WHERE slot_start_utc >= ? AND slot_start_utc < ? ORDER BY slot_start_utc",
    [start, end],
  );
}

/**
 * Slot engine (LLD section 3.2).
 * IST has no daylight saving, so a fixed +05:30 offset is safe.
 * All slot identities are UTC ISO strings, e.g. "2026-12-09T10:50:00.000Z".
 */
export const IST_OFFSET_MIN = 330;
const MIN = 60_000;
const DAY = 86_400_000;

export type SlotConfig = {
  start: string; // "HH:MM" IST, first slot start
  end: string; // "HH:MM" IST, last slot must end by this time
  minutes: number; // slot length
  leadMin: number; // earliest bookable time from now, in minutes
  maxDays: number; // latest bookable date, in days from today (IST)
};

export type Slot = { start: string; label: string; available: boolean };

export const DEFAULT_SLOT_CONFIG: SlotConfig = {
  start: "15:00",
  end: "18:00",
  minutes: 20,
  leadMin: 120,
  maxDays: 30,
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HHMM_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export const isIsoDate = (s: string): boolean => {
  if (!DATE_RE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
};

export const istToUtc = (date: string, hhmm: string): Date => {
  if (!isIsoDate(date)) throw new Error(`Invalid date: ${date}`);
  if (!HHMM_RE.test(hhmm)) throw new Error(`Invalid time: ${hhmm}`);
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - IST_OFFSET_MIN * MIN);
};

/** Shift a UTC instant into IST wall-clock, returned as a Date whose UTC fields read as IST. */
const asIstWallClock = (t: Date | number): Date =>
  new Date((typeof t === "number" ? t : t.getTime()) + IST_OFFSET_MIN * MIN);

export const todayIst = (now = new Date()): string => asIstWallClock(now).toISOString().slice(0, 10);

/** IST date ("YYYY-MM-DD") of a UTC instant. */
export const istDateOf = (utc: Date | string | number): string =>
  asIstWallClock(new Date(utc)).toISOString().slice(0, 10);

/** IST time label ("HH:MM") of a UTC instant. */
export const istTimeOf = (utc: Date | string | number): string =>
  asIstWallClock(new Date(utc)).toISOString().slice(11, 16);

/** True if the date is within [today, today + maxDays] in IST. */
export const isDateInRange = (date: string, cfg: SlotConfig, now: Date): boolean => {
  if (!isIsoDate(date)) return false;
  const today = todayIst(now);
  if (date < today) return false;
  const last = istToUtc(today, "00:00").getTime() + cfg.maxDays * DAY;
  return istToUtc(date, "00:00").getTime() <= last;
};

export function generateSlots(
  date: string,
  cfg: SlotConfig,
  now: Date,
  takenUtcIso: ReadonlySet<string> = new Set(),
  blockedDates: ReadonlySet<string> = new Set(),
  blockedSlotsUtcIso: ReadonlySet<string> = new Set(),
): Slot[] {
  if (blockedDates.has(date) || !isDateInRange(date, cfg, now)) return [];

  const slots: Slot[] = [];
  const step = cfg.minutes * MIN;
  const windowEnd = istToUtc(date, cfg.end).getTime();
  const earliest = now.getTime() + cfg.leadMin * MIN;

  for (let t = istToUtc(date, cfg.start).getTime(); t + step <= windowEnd; t += step) {
    const iso = new Date(t).toISOString();
    const available = t >= earliest && !takenUtcIso.has(iso) && !blockedSlotsUtcIso.has(iso);
    slots.push({ start: iso, label: istTimeOf(t), available });
  }
  return slots;
}

/** All IST dates ("YYYY-MM-DD") of a month given as "YYYY-MM". */
export const datesOfMonth = (month: string): string[] => {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error(`Invalid month: ${month}`);
  const [y, m] = month.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`);
};

/** Pure helpers for the booking widget (no DOM), unit-tested. */
import { istDateOf, istTimeOf } from "./slots";

/** Month grid starting Monday: leading nulls then "YYYY-MM-DD" dates. */
export function monthGrid(month: string): (string | null)[] {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay(); // 0 = Sunday
  const lead = (first + 6) % 7;
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];
}

export const shiftMonth = (month: string, delta: number): string => {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

/** "9 December 2026, 4:20 PM IST" using the given month names. */
export function whenLabel(slotStartUtc: string, months: string[]): string {
  const [y, m, d] = istDateOf(slotStartUtc).split("-").map(Number);
  const [hh, mm] = istTimeOf(slotStartUtc).split(":").map(Number);
  const h12 = ((hh + 11) % 12) + 1;
  return `${d} ${months[m - 1]} ${y}, ${h12}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"} IST`;
}

/** 12-hour label for a slot "HH:MM". */
export const slotLabel12 = (hhmm: string): string => {
  const [hh, mm] = hhmm.split(":").map(Number);
  return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
};

const icsDate = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");

/** Minimal iCalendar event for "Add to calendar". */
export function icsFile(o: { code: string; slotStartUtc: string; minutes: number; title: string; description: string }): string {
  const end = new Date(new Date(o.slotStartUtc).getTime() + o.minutes * 60_000).toISOString();
  const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dr Ayushi HomeoCare//Booking//EN", "BEGIN:VEVENT",
    `UID:${o.code}@drayushihomeocare`, `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(o.slotStartUtc)}`, `DTEND:${icsDate(end)}`,
    `SUMMARY:${esc(o.title)}`, `DESCRIPTION:${esc(o.description)}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export type ApiError = { error?: { code?: string; fields?: string[] } };

/** Maps an API response to the widget's next state. */
export function classifyResponse(status: number, body: ApiError): "ok" | "slot_taken" | "fields" | "rate" | "spam" | "server" {
  if (status === 201) return "ok";
  if (status === 409) return "slot_taken";
  if (status === 429) return "rate";
  if (status === 400 && body.error?.code === "spam_check_failed") return "spam";
  if (status === 400 && body.error?.fields?.length) return "fields";
  return "server";
}

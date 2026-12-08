import type { Db } from "./db/types";
import { DEFAULT_SLOT_CONFIG, type SlotConfig } from "./slots";

export type Settings = {
  slot: SlotConfig;
  whatsappNumber: string;
  notifyEmail: string;
};

export const DEFAULT_SETTINGS: Settings = {
  slot: DEFAULT_SLOT_CONFIG,
  whatsappNumber: "916390189753",
  notifyEmail: "drayushihomoeocare@gmail.com",
};

export async function loadSettings(db: Db): Promise<Settings> {
  const rows = await db.all<{ key: string; value: string }>("SELECT key, value FROM settings");
  const m = new Map(rows.map((r) => [r.key, r.value]));
  const num = (k: string, d: number) => {
    const v = Number(m.get(k));
    return Number.isFinite(v) && v > 0 ? v : d;
  };
  const d = DEFAULT_SETTINGS;
  return {
    slot: {
      start: m.get("window_start") ?? d.slot.start,
      end: m.get("window_end") ?? d.slot.end,
      minutes: num("slot_minutes", d.slot.minutes),
      leadMin: num("min_lead_minutes", d.slot.leadMin),
      maxDays: num("max_advance_days", d.slot.maxDays),
    },
    whatsappNumber: m.get("whatsapp_number") ?? d.whatsappNumber,
    notifyEmail: m.get("notify_email") ?? d.notifyEmail,
  };
}

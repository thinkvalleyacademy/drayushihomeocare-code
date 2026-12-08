import type { APIRoute } from "astro";
import { getDb } from "../../lib/db";
import { slotsForDate } from "../../lib/booking";
import { loadSettings } from "../../lib/settings";
import { apiError, json } from "../../lib/security";
import { isIsoDate } from "../../lib/slots";

export const prerender = false;

/** GET /api/slots?date=YYYY-MM-DD (LLD section 5.1) */
export const GET: APIRoute = async ({ url }) => {
  const date = url.searchParams.get("date") ?? "";
  if (!isIsoDate(date)) return apiError(400, "invalid_date", "Use date=YYYY-MM-DD");
  const db = getDb();
  const slots = await slotsForDate(db, date, await loadSettings(db), new Date());
  return json({ date, slots });
};

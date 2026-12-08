import type { APIRoute } from "astro";
import { getDb } from "../../lib/db";
import { availabilityForMonth } from "../../lib/booking";
import { loadSettings } from "../../lib/settings";
import { apiError, json } from "../../lib/security";

export const prerender = false;

/** GET /api/availability?month=YYYY-MM (LLD section 5.1) */
export const GET: APIRoute = async ({ url }) => {
  const month = url.searchParams.get("month") ?? "";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return apiError(400, "invalid_month", "Use month=YYYY-MM");
  const db = getDb();
  return json(await availabilityForMonth(db, month, await loadSettings(db), new Date()));
};

import type { APIRoute } from "astro";
import { listAppointments } from "../../../../lib/admin";
import { getDb } from "../../../../lib/db";
import { apiError, json } from "../../../../lib/security";
import { isIsoDate, todayIst } from "../../../../lib/slots";

export const prerender = false;

/** GET /api/admin/appointments?date=YYYY-MM-DD or ?from=&to= */
export const GET: APIRoute = async ({ url }) => {
  const q = url.searchParams;
  const from = q.get("from") ?? q.get("date") ?? todayIst();
  const to = q.get("to") ?? from;
  if (!isIsoDate(from) || !isIsoDate(to) || to < from) return apiError(400, "invalid_date", "Use date=YYYY-MM-DD or from/to");
  return json({ items: await listAppointments(getDb(), from, to) });
};

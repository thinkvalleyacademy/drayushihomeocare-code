import { describe, expect, it } from "vitest";
import { DEFAULT_SLOT_CONFIG as cfg, datesOfMonth, generateSlots, istDateOf, istTimeOf, istToUtc, todayIst } from "../../src/lib/slots";

// 8 Dec 2026, 09:00 IST
const now = new Date("2026-12-08T03:30:00.000Z");

describe("IST helpers", () => {
  it("converts IST wall-clock to UTC with a fixed +05:30 offset", () => {
    expect(istToUtc("2026-12-09", "16:20").toISOString()).toBe("2026-12-09T10:50:00.000Z");
  });
  it("computes today in IST across the UTC date line", () => {
    expect(todayIst(new Date("2026-12-08T19:00:00.000Z"))).toBe("2026-12-09"); // 00:30 IST next day
    expect(todayIst(new Date("2026-12-08T18:00:00.000Z"))).toBe("2026-12-08"); // 23:30 IST
  });
  it("reads IST date and time of a UTC instant", () => {
    expect(istDateOf("2026-12-09T10:50:00.000Z")).toBe("2026-12-09");
    expect(istTimeOf("2026-12-09T10:50:00.000Z")).toBe("16:20");
  });
  it("rejects invalid dates", () => {
    expect(() => istToUtc("2026-02-30", "15:00")).toThrow();
  });
  it("lists the days of a month", () => {
    expect(datesOfMonth("2027-02")).toHaveLength(28);
    expect(datesOfMonth("2028-02").at(-1)).toBe("2028-02-29");
  });
});

describe("generateSlots", () => {
  it("T-01: nine slots in order with IST labels on a normal day", () => {
    const slots = generateSlots("2026-12-09", cfg, now);
    expect(slots.map((s) => s.label)).toEqual(["15:00", "15:20", "15:40", "16:00", "16:20", "16:40", "17:00", "17:20", "17:40"]);
    expect(slots.every((s) => s.available)).toBe(true);
    expect(slots[0].start).toBe("2026-12-09T09:30:00.000Z");
  });

  it("T-02: slots inside the minimum lead time are unavailable", () => {
    const at1430 = new Date("2026-12-09T09:00:00.000Z"); // 14:30 IST, lead 120 min -> earliest 16:30
    const slots = generateSlots("2026-12-09", cfg, at1430);
    expect(slots.filter((s) => !s.available).map((s) => s.label)).toEqual(["15:00", "15:20", "15:40", "16:00", "16:20"]);
    expect(slots.find((s) => s.label === "16:40")?.available).toBe(true);
  });

  it("T-03: no slots for a past date or beyond max advance days", () => {
    expect(generateSlots("2026-12-07", cfg, now)).toEqual([]);
    expect(generateSlots("2027-01-07", cfg, now)).toHaveLength(9); // today + 30
    expect(generateSlots("2027-01-08", cfg, now)).toEqual([]); // today + 31
  });

  it("T-04: no slots on a blocked date", () => {
    expect(generateSlots("2026-12-09", cfg, now, new Set(), new Set(["2026-12-09"]))).toEqual([]);
  });

  it("marks taken and blocked slots unavailable", () => {
    const taken = new Set(["2026-12-09T09:30:00.000Z"]);
    const blocked = new Set(["2026-12-09T09:50:00.000Z"]);
    const slots = generateSlots("2026-12-09", cfg, now, taken, new Set(), blocked);
    expect(slots[0].available).toBe(false);
    expect(slots[1].available).toBe(false);
    expect(slots[2].available).toBe(true);
  });

  it("honours a different slot length", () => {
    expect(generateSlots("2026-12-09", { ...cfg, minutes: 30 }, now)).toHaveLength(6);
    expect(generateSlots("2026-12-09", { ...cfg, minutes: 25 }, now).at(-1)?.label).toBe("17:30");
  });
});

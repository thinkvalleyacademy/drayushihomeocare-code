import { describe, expect, it } from "vitest";
import { classifyResponse, icsFile, monthGrid, shiftMonth, slotLabel12, whenLabel } from "../../src/lib/booking-ui";

const months = "January,February,March,April,May,June,July,August,September,October,November,December".split(",");

describe("booking UI helpers", () => {
  it("builds a Monday-first month grid", () => {
    const g = monthGrid("2026-12"); // 1 Dec 2026 is a Tuesday
    expect(g[0]).toBeNull();
    expect(g[1]).toBe("2026-12-01");
    expect(g.filter(Boolean)).toHaveLength(31);
  });
  it("shifts months across years", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });
  it("labels times in IST", () => {
    expect(whenLabel("2026-12-09T10:50:00.000Z", months)).toBe("9 December 2026, 4:20 PM IST");
    expect(slotLabel12("15:00")).toBe("3:00 PM");
  });
  it("creates a valid calendar event", () => {
    const ics = icsFile({ code: "AHC-0912-1620-K7", slotStartUtc: "2026-12-09T10:50:00.000Z", minutes: 20, title: "T", description: "a, b" });
    expect(ics).toContain("DTSTART:20261209T105000Z");
    expect(ics).toContain("DTEND:20261209T111000Z");
    expect(ics).toContain("DESCRIPTION:a\\, b");
    expect(ics.split("\r\n")[0]).toBe("BEGIN:VCALENDAR");
  });
  it("classifies API responses", () => {
    expect(classifyResponse(201, {})).toBe("ok");
    expect(classifyResponse(409, {})).toBe("slot_taken");
    expect(classifyResponse(429, {})).toBe("rate");
    expect(classifyResponse(400, { error: { code: "spam_check_failed" } })).toBe("spam");
    expect(classifyResponse(400, { error: { code: "validation", fields: ["phone"] } })).toBe("fields");
    expect(classifyResponse(503, {})).toBe("server");
  });
});

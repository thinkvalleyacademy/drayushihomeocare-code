import { describe, expect, it } from "vitest";
import { BOOKING_CODE_RE, bookingCode } from "../../src/lib/booking-code";
import { canTransition } from "../../src/lib/status";
import { bookingMessage, waLink } from "../../src/lib/whatsapp";

describe("bookingCode", () => {
  it("uses the IST date and time of the slot", () => {
    const code = bookingCode("2026-12-09T10:50:00.000Z", () => 0);
    expect(code).toBe("AHC-0912-1620-AA");
    expect(BOOKING_CODE_RE.test(code)).toBe(true);
  });
  it("never uses look-alike characters", () => {
    for (let i = 0; i < 200; i++) expect(bookingCode("2026-12-09T10:50:00.000Z").slice(-2)).not.toMatch(/[IL0O1]/);
  });
});

describe("status transitions", () => {
  it("allows the documented transitions only", () => {
    expect(canTransition("pending", "confirmed")).toBe(true);
    expect(canTransition("pending", "cancelled")).toBe(true);
    expect(canTransition("confirmed", "completed")).toBe(true);
    expect(canTransition("confirmed", "no_show")).toBe(true);
    expect(canTransition("pending", "completed")).toBe(false);
    expect(canTransition("cancelled", "confirmed")).toBe(false);
    expect(canTransition("completed", "cancelled")).toBe(false);
  });
});

describe("WhatsApp link", () => {
  it("encodes the prefilled message", () => {
    const link = waLink("916390189753", bookingMessage("en", "AHC-0912-1620-K7", "9 Dec, 4:20 PM"));
    expect(link.startsWith("https://wa.me/916390189753?text=Hello%20Dr.%20Ayushi")).toBe(true);
    expect(decodeURIComponent(link.split("text=")[1])).toContain("AHC-0912-1620-K7");
  });
});

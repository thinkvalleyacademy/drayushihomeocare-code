import { describe, expect, it, vi } from "vitest";
import { bookingMail, istLabel, sendEmail } from "../../src/lib/email";

const cfg = { apiKey: "k", from: "a@x.test", to: "d@x.test", siteUrl: "https://x.test" };
const mail = { subject: "s", text: "t", html: "h" };

describe("email", () => {
  it("formats IST labels", () => {
    expect(istLabel("2026-12-09T10:50:00.000Z")).toBe("Wed 9 Dec, 4:20 PM");
    expect(istLabel("2026-12-09T06:30:00.000Z")).toBe("Wed 9 Dec, 12:00 PM");
  });
  it("escapes patient text in HTML", () => {
    const m = bookingMail({ bookingCode: "AHC-0912-1620-K7", slotStart: "2026-12-09T10:50:00.000Z", visitMode: "audio", patientType: "followup", fullName: "A", phone: "+91", city: "C", age: 1, gender: "other", concern: `"x" & y` }, "https://x.test");
    expect(m.html).toContain("&#34;x&#34; &#38; y");
    expect(m.text).toContain("Patient type: Follow-up");
  });
  it("retries server errors then succeeds", async () => {
    const fetchFn = vi.fn().mockResolvedValueOnce(new Response("", { status: 503 })).mockResolvedValueOnce(new Response("{}", { status: 200 }));
    expect(await sendEmail(cfg, mail, { fetchFn, backoffMs: 1 })).toBe(true);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });
  it("does not retry a 4xx and never throws", async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response("", { status: 422 }));
    expect(await sendEmail(cfg, mail, { fetchFn, backoffMs: 1, log: () => {} })).toBe(false);
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const down = vi.fn().mockRejectedValue(new Error("net"));
    expect(await sendEmail(cfg, mail, { fetchFn: down, backoffMs: 1, retries: 2, log: () => {} })).toBe(false);
    expect(down).toHaveBeenCalledTimes(3);
  });
});

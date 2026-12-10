import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cleanParams, consentCookie, readConsent, safePageUrl, taggedUrl, utmSource } from "../../src/lib/analytics";
import { SECURITY_HEADERS } from "../../src/lib/security";

describe("consent", () => {
  it("reads and writes the consent cookie", () => {
    expect(readConsent("")).toBeNull();
    expect(readConsent("a=1; ahc_consent=analytics:1")).toBe("granted");
    expect(readConsent("ahc_consent=analytics:0")).toBe("denied");
    expect(consentCookie(true)).toMatch(/^ahc_consent=analytics:1; Max-Age=15552000; Path=\/; SameSite=Lax; Secure$/);
  });
});

describe("FR-ANL-05: no personal data reaches analytics", () => {
  it("keeps only allow-listed, short, plain params", () => {
    expect(cleanParams({ location: "fab", platform: "whatsapp", fullName: "Rahul", phone: "9876543210", concern: "x" })).toEqual({ location: "fab", platform: "whatsapp" });
    expect(cleanParams({ location: "has spaces and @", lang: "" })).toEqual({});
  });
  it("strips query strings except utm_* and the hash", () => {
    expect(safePageUrl("https://x.test/hi/book?phone=98&utm_source=instagram#a")).toBe("https://x.test/hi/book?utm_source=instagram");
  });
});

describe("UTM", () => {
  it("captures a clean utm_source", () => {
    expect(utmSource("https://x.test/?utm_source=Instagram")).toBe("instagram");
    expect(utmSource("https://x.test/?utm_source=<x>")).toBeNull();
    expect(utmSource("https://x.test/")).toBeNull();
  });
  it("tags share links", () => {
    expect(taggedUrl("https://x.test/hi/blog/a", "whatsapp")).toBe("https://x.test/hi/blog/a?utm_source=whatsapp&utm_medium=share");
  });
});

describe("headers", () => {
  it("static _headers CSP matches the middleware CSP", () => {
    const file = readFileSync("public/_headers", "utf8");
    expect(file).toContain(`Content-Security-Policy: ${SECURITY_HEADERS["Content-Security-Policy"]}`);
  });
});

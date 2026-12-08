import { describe, expect, it } from "vitest";
import en from "../../src/i18n/en.json";
import hi from "../../src/i18n/hi.json";

describe("i18n dictionaries", () => {
  it("Hindi and English have the same keys and no empty strings", () => {
    expect(Object.keys(hi).sort()).toEqual(Object.keys(en).sort());
    for (const v of [...Object.values(hi), ...Object.values(en)]) expect(v.trim()).not.toBe("");
  });
  it("page titles fit in 60 characters and descriptions in 155", () => {
    for (const d of [en, hi] as Record<string, string>[]) {
      for (const [k, v] of Object.entries(d)) {
        if (k.endsWith(".title") && k.split(".").length === 2 && k !== "site.title") expect(v.length, k).toBeLessThanOrEqual(60);
        if (k.endsWith(".description")) expect(v.length, k).toBeLessThanOrEqual(155);
      }
    }
  });
});

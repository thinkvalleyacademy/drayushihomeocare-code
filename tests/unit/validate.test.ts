import { describe, expect, it } from "vitest";
import { appointmentSchema, failedFields, phoneSchema } from "../../src/lib/validate";

const valid = {
  slotStart: "2026-12-09T10:50:00.000Z",
  visitMode: "video",
  patientType: "new",
  lang: "hi",
  fullName: "राहुल शर्मा",
  phone: "9876543210",
  age: 34,
  gender: "male",
  city: "Varanasi",
  concern: "Short description of concern",
  consent: true,
  turnstileToken: "tok",
  website: "",
};

describe("phone normalisation", () => {
  it.each(["9876543210", "+919876543210", "919876543210", "09876543210", "98765 43210"])("accepts %s", (p) => {
    expect(phoneSchema.parse(p)).toBe("+919876543210");
  });
  it.each(["5876543210", "987654321", "+9198765432101", "abcdefghij"])("rejects %s", (p) => {
    expect(phoneSchema.safeParse(p).success).toBe(false);
  });
});

describe("appointmentSchema", () => {
  it("accepts a valid Hindi booking", () => {
    const r = appointmentSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.data?.phone).toBe("+919876543210");
  });
  it("T-07: rejects an invalid phone number", () => {
    const r = appointmentSchema.safeParse({ ...valid, phone: "12345" });
    expect(r.success).toBe(false);
    expect(failedFields(r.error!)).toEqual(["phone"]);
  });
  it("T-08: rejects when consent is not ticked", () => {
    const r = appointmentSchema.safeParse({ ...valid, consent: false });
    expect(r.success).toBe(false);
    expect(failedFields(r.error!)).toEqual(["consent"]);
  });
  it("T-09 (validation part): rejects a filled honeypot", () => {
    expect(appointmentSchema.safeParse({ ...valid, website: "http://spam" }).success).toBe(false);
  });
  it("rejects markup in free text and digits in names", () => {
    expect(appointmentSchema.safeParse({ ...valid, concern: "<script>x</script>" }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...valid, fullName: "R2D2" }).success).toBe(false);
  });
  it("rejects out-of-range age and unknown enums", () => {
    expect(appointmentSchema.safeParse({ ...valid, age: 121 }).success).toBe(false);
    expect(appointmentSchema.safeParse({ ...valid, visitMode: "clinic" }).success).toBe(false);
  });
});

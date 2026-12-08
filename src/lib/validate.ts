import { z } from "zod";

/** Indian mobile number, normalised to +91XXXXXXXXXX (LLD section 5.3). */
export const PHONE_RE = /^(?:\+91|91|0)?[6-9]\d{9}$/;
export const phoneSchema = z
  .string()
  .transform((p) => p.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(PHONE_RE, "invalid_phone"))
  .transform((p) => "+91" + p.slice(-10));

/** Letters (any script, incl. Devanagari with its combining marks), spaces, dot, apostrophe, hyphen. */
const NAME_RE = /^[\p{L}\p{M} .'-]+$/u;

/** Plain text only: reject anything that looks like markup. */
const plainText = (s: string) => !/[<>]/.test(s);

export const appointmentSchema = z.object({
  slotStart: z.iso.datetime(),
  visitMode: z.enum(["video", "audio"]),
  patientType: z.enum(["new", "followup"]),
  lang: z.enum(["hi", "en"]),
  fullName: z.string().trim().min(2).max(80).regex(NAME_RE, "invalid_name"),
  phone: phoneSchema,
  age: z.number().int().min(0).max(120),
  gender: z.enum(["male", "female", "other"]),
  city: z.string().trim().min(2).max(60).refine(plainText, "plain_text_only"),
  concern: z.string().trim().min(5).max(500).refine(plainText, "plain_text_only"),
  consent: z.literal(true),
  turnstileToken: z.string().min(1),
  website: z.string().max(0), // honeypot: must be empty
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;

export const reviewSchema = z.object({
  name: z.string().trim().min(2).max(60).regex(NAME_RE, "invalid_name"),
  city: z.string().trim().max(60).refine(plainText, "plain_text_only").optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10).max(600).refine(plainText, "plain_text_only"),
  consent: z.literal(true),
  turnstileToken: z.string().min(1),
  website: z.string().max(0),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

/** Field names that failed validation, for field-level messages in the UI (never echoes values). */
export const failedFields = (err: z.ZodError): string[] =>
  [...new Set(err.issues.map((i) => String(i.path[0] ?? "")))].filter(Boolean);

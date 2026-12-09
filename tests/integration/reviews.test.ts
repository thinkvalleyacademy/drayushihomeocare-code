import { beforeEach, describe, expect, it } from "vitest";
import { approvedReviews, initials, looksLikeClaim, moderate, reviewsByStatus, submitReview } from "../../src/lib/reviews";
import { reviewSchema } from "../../src/lib/validate";
import { testDb } from "../helpers/db";

let t: ReturnType<typeof testDb>;
const r = (over: Record<string, unknown> = {}) =>
  reviewSchema.parse({ name: "Rahul Sharma", city: "Varanasi", rating: 5, comment: "Very patient and clear consultation.", consent: true, turnstileToken: "t", website: "", ...over });

beforeEach(() => (t = testDb()));

describe("reviews", () => {
  it("T-15: only approved reviews appear; rejected ones do not", async () => {
    await submitReview(t.db, r());
    await submitReview(t.db, r({ name: "Asha", rating: 4 }));
    await submitReview(t.db, r({ name: "Spam Bot", rating: 1 }));
    expect((await approvedReviews(t.db)).count).toBe(0);
    const pending = await reviewsByStatus(t.db, "pending");
    expect(pending).toHaveLength(3);
    const byName = Object.fromEntries(pending.map((p) => [p.name, p.id]));
    await moderate(t.db, byName["Rahul Sharma"], "approved");
    await moderate(t.db, byName["Asha"], "approved", true);
    await moderate(t.db, byName["Spam Bot"], "rejected");
    const pub = await approvedReviews(t.db);
    expect(pub.count).toBe(2);
    expect(pub.average).toBe(4.5);
    expect(pub.items.map((i) => i.name).sort()).toEqual(["A.", "Rahul Sharma"]);
  });
  it("requires consent and rejects markup", () => {
    expect(reviewSchema.safeParse({ ...r(), consent: false }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...r(), comment: "<b>great</b> consultation" }).success).toBe(false);
  });
  it("makes initials, including Devanagari names", () => {
    expect(initials("Rahul Kumar Sharma")).toBe("R. K. S.");
    expect(initials("सीता देवी")).toBe("स. द.");
  });
  it("flags likely cure claims for the doctor", () => {
    expect(looksLikeClaim("My skin was cured in a week")).toBe(true);
    expect(looksLikeClaim("बीमारी जड़ से खत्म")).toBe(true);
    expect(looksLikeClaim("Doctor listened patiently and explained everything")).toBe(false);
  });
  it("moderating an unknown review returns false", async () => {
    expect(await moderate(t.db, 99, "approved")).toBe(false);
  });
});

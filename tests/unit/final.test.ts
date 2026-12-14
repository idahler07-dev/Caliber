import { describe, expect, it } from "vitest";
import { MIN_REPORTS, summarizeAid } from "@/lib/aid-outcomes";
import { makePayToken, readPayToken } from "@/lib/pay-link";
import { checkoutConfig } from "@/lib/checkout";
import { bestTotal, scoreSchema, totalScore } from "@/lib/scores";

describe("aid outcome aggregates", () => {
  it("hide everything below the minimum number of reports", () => {
    const r = summarizeAid([10000, 20000, 30000, 40000]);
    expect(r).toEqual({ count: 4, shown: false, median: null, min: null, max: null });
    expect(MIN_REPORTS).toBe(5);
  });
  it("show median and a trimmed range once there are enough", () => {
    const r = summarizeAid([5000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 55000, 120000]);
    expect(r.shown).toBe(true);
    expect(r.median).toBe(37500);
    expect(r.min).toBe(20000); // lowest value is trimmed away
    expect(r.max).toBe(55000); // highest outlier is trimmed away
  });
  it("median of an odd count is the middle value", () => {
    expect(summarizeAid([1, 2, 3, 4, 5]).median).toBe(3);
  });
});

describe("parent pay link", () => {
  const secret = "test-secret";
  it("round-trips, and rejects tampering, wrong secret, expiry and junk", () => {
    const now = 1_800_000_000_000;
    const t = makePayToken("user1", secret, now);
    expect(readPayToken(t, secret, now + 1000)).toEqual({ userId: "user1" });
    expect(readPayToken(t, "other", now)).toBeNull();
    expect(readPayToken(t.replace(/.$/, "x"), secret, now)).toBeNull();
    expect(readPayToken(makePayToken("user2", secret, now).split(".")[0] + "." + t.split(".")[1], secret, now)).toBeNull();
    expect(readPayToken(t, secret, now + 15 * 86_400_000)).toBeNull();
    for (const bad of ["", "a", "a.b", "x".repeat(500)]) expect(readPayToken(bad, secret, now)).toBeNull();
  });
});

describe("checkoutConfig", () => {
  it("needs the token and a valid price id for that tier", () => {
    expect(checkoutConfig("PLUS", {})).toBeNull();
    expect(checkoutConfig("PLUS", { token: "live_abc", plus: "pri_01abc" })).toEqual({ token: "live_abc", priceId: "pri_01abc", sandbox: true });
    expect(checkoutConfig("SEASON_PASS", { token: "t", plus: "pri_01abc" })).toBeNull();
    expect(checkoutConfig("PLUS", { token: "t", plus: "not-a-price" })).toBeNull();
    expect(checkoutConfig("PLUS", { token: "t", plus: "pri_1", env: "production" })?.sandbox).toBe(false);
  });
});

describe("official scores", () => {
  it("validates section ranges and multiples of 10", () => {
    expect(scoreSchema.safeParse({ ebrw: 650, math: 700, takenAt: "2026-10-04" }).success).toBe(true);
    expect(scoreSchema.safeParse({ ebrw: 190, math: 700, takenAt: "2026-10-04" }).success).toBe(false);
    expect(scoreSchema.safeParse({ ebrw: 655, math: 700, takenAt: "2026-10-04" }).success).toBe(false);
    expect(scoreSchema.safeParse({ ebrw: 650, math: 700, takenAt: "Oct 4" }).success).toBe(false);
    expect(totalScore(650, 700)).toBe(1350);
    expect(bestTotal([{ score: 1300 }, { score: 1400 }])).toBe(1400);
    expect(bestTotal([])).toBeNull();
  });
});

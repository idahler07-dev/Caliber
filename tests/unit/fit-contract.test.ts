import { describe, expect, it } from "vitest";
import {
  FIT_DISCLAIMER,
  FIT_WEIGHTS,
  fitCategory,
  fitScore,
} from "@/lib/fit";

describe("fit weights contract (8.5)", () => {
  it("weights academic 35, affordability 25, major 20, preferences 20", () => {
    expect(FIT_WEIGHTS).toEqual({
      academic: 0.35,
      affordability: 0.25,
      major: 0.2,
      preferences: 0.2,
    });
  });

  it("gives the weighted score when every part has data", () => {
    const r = fitScore({
      academic: 80,
      affordability: 60,
      major: 100,
      preferences: 50,
    });
    expect(r.score).toBeCloseTo(73, 5);
    expect(r.signalsCompared).toBe(4);
  });

  it("re-normalizes remaining weights to 100% when a part is null", () => {
    const r = fitScore({
      academic: 80,
      affordability: null,
      major: 100,
      preferences: 50,
    });
    expect(r.parts.affordability).toBe("n/a");
    expect(r.signalsCompared).toBe(3);
    expect(r.score).toBeCloseTo((80 * 0.35 + 100 * 0.2 + 50 * 0.2) / 0.75, 5);
  });

  it("returns null score when fewer than 3 parts have data, preserving signalsCompared", () => {
    const zero = fitScore({
      academic: null,
      affordability: null,
      major: null,
      preferences: null,
    });
    expect(zero.score).toBeNull();
    expect(zero.signalsCompared).toBe(0);

    const one = fitScore({
      academic: 85,
      affordability: null,
      major: null,
      preferences: null,
    });
    expect(one.score).toBeNull();
    expect(one.signalsCompared).toBe(1);

    const two = fitScore({
      academic: 80,
      affordability: null,
      major: null,
      preferences: 50,
    });
    expect(two.score).toBeNull();
    expect(two.signalsCompared).toBe(2);
  });

  it("keeps scores bounded between 0 and 100", () => {
    expect(fitScore({ academic: 0, affordability: 0, major: 0, preferences: 0 }).score).toBeCloseTo(0, 5);
    expect(fitScore({ academic: 100, affordability: 100, major: 100, preferences: 100 }).score).toBeCloseTo(100, 5);
  });

  it("carries the exact Plan disclaimer", () => {
    expect(FIT_DISCLAIMER).toBe(
      "Fit is how well a college matches you, not your chance of getting in.",
    );
  });
});

describe("fit category Plan v2 rules (8.5)", () => {
  const college = { sat25: 1300, sat75: 1450 };

  it("is always reach when admit rate is under 15%, even with a 1600 SAT", () => {
    expect(fitCategory({ admitRate: 0.05, sat: 1600, ...college })).toBe("reach");
    expect(fitCategory({ admitRate: 0.149, sat: 1600, ...college })).toBe("reach");
    expect(fitCategory({ admitRate: 0.1, sat: null, ...college })).toBe("reach");
  });

  it("is not auto-reach at exactly 15%", () => {
    expect(fitCategory({ admitRate: 0.15, sat: 1380, ...college })).toBe("match");
  });

  it("handles below and inside mid-50%", () => {
    expect(fitCategory({ admitRate: 0.6, sat: 1290, ...college })).toBe("reach");
    expect(fitCategory({ admitRate: 0.3, sat: 1300, ...college })).toBe("match");
    expect(fitCategory({ admitRate: 0.3, sat: 1450, ...college })).toBe("match");
  });

  it("closes the 15-50% gap: above mid-50% at <=50% admit rate stays match", () => {
    expect(fitCategory({ admitRate: 0.3, sat: 1550, ...college })).toBe("match");
    expect(fitCategory({ admitRate: 0.5, sat: 1550, ...college })).toBe("match");
    expect(fitCategory({ admitRate: 0.51, sat: 1460, ...college })).toBe("safety");
  });

  it("applies the explicit GPA fallback when SAT is missing or test-blind", () => {
    expect(
      fitCategory({
        admitRate: 0.55,
        sat: null,
        sat25: null,
        sat75: null,
        gpaNormalized4: 3.4,
        gpaAvg: 3.7,
      }),
    ).toBe("reach");
    expect(
      fitCategory({
        admitRate: 0.55,
        sat: null,
        sat25: null,
        sat75: null,
        gpaNormalized4: 3.9,
        gpaAvg: 3.7,
      }),
    ).toBe("safety");
    expect(
      fitCategory({
        admitRate: 0.35,
        sat: null,
        sat25: null,
        sat75: null,
        gpaNormalized4: 3.9,
        gpaAvg: 3.7,
      }),
    ).toBe("match");
  });

  it("applies the admit-rate fallback when neither SAT nor GPA exists", () => {
    expect(fitCategory({ admitRate: 0.25, sat: null, sat25: null, sat75: null })).toBe("reach");
    expect(fitCategory({ admitRate: 0.5, sat: null, sat25: null, sat75: null })).toBe("match");
    expect(fitCategory({ admitRate: 0.75, sat: null, sat25: null, sat75: null })).toBe("safety");
    expect(fitCategory({ admitRate: null, sat: null, sat25: null, sat75: null })).toBeNull();
  });

  it("bumps tier one step harder for need-aware internationals needing substantial aid", () => {
    expect(
      fitCategory({
        admitRate: 0.6,
        sat: 1500,
        ...college,
        isInternational: true,
        needsSubstantialAid: true,
        intlAidPolicy: "NEED_AWARE",
      }),
    ).toBe("match");
    expect(
      fitCategory({
        admitRate: 0.35,
        sat: 1400,
        ...college,
        isInternational: true,
        needsSubstantialAid: true,
        intlAidPolicy: "NEED_AWARE",
      }),
    ).toBe("reach");
  });

  it("returns safety for openAdmission colleges even with aid need", () => {
    expect(
      fitCategory({
        admitRate: null,
        openAdmission: true,
        sat: 900,
        sat25: 1100,
        sat75: 1300,
        isInternational: true,
        needsSubstantialAid: true,
        intlAidPolicy: "NONE",
      }),
    ).toBe("safety");
  });

  it("normalizes percentage admitRate > 1, orders sat25 <= sat75, and guards NaN", () => {
    expect(fitCategory({ admitRate: 10, sat: 1600, sat25: 1300, sat75: 1450 })).toBe("reach");
    expect(fitCategory({ admitRate: 60, sat: 1500, sat25: 1450, sat75: 1300 })).toBe("safety");
    expect(fitCategory({ admitRate: Number.NaN, sat: Number.NaN, sat25: 1300, sat75: 1450 })).toBeNull();
  });

  it("formats admit rate / one-in with openAdmission and validates real calendar dates", async () => {
    const { formatAdmitOneIn, formatAdmitRate } = await import("@/lib/college-format");
    const { isRealYmd, scoreSchema } = await import("@/lib/scores");
    expect(formatAdmitRate(0.05, true)).toBe("Open admission");
    expect(formatAdmitRate(Number.NaN)).toBeNull();
    expect(formatAdmitOneIn(0.1)).toBe("1 in 10");
    expect(formatAdmitOneIn(0.1, true)).toBe("Open admission");
    expect(formatAdmitOneIn(Number.NaN)).toBeNull();
    expect(isRealYmd("2024-02-29")).toBe(true);
    expect(isRealYmd("2026-02-29")).toBe(false);
    expect(isRealYmd("2026-02-31")).toBe(false);
    expect(scoreSchema.safeParse({ ebrw: 700, math: 750, takenAt: "2026-02-31" }).success).toBe(false);
  });
});

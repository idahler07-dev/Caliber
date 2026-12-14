// Fit score and category, from PLAN.md 8.5 (plan v1 on main).
// Contract the engine is expected to export from src/lib/fit.ts. If the real
// engine needs a different shape, change the contract here in the same PR.
import { describe, expect, it } from "vitest";
import { tryImport } from "./try-import";

type FitCategory = "reach" | "match" | "safety";
type FitParts = {
  academic: number | null; // 0-100
  affordability: number | null;
  major: number | null;
  preferences: number | null;
};
type FitModule = {
  FIT_WEIGHTS: Record<keyof FitParts, number>;
  FIT_DISCLAIMER: string;
  /** admitRate is a fraction (0.12 = 12%), as in College Scorecard. */
  fitCategory(input: {
    admitRate: number | null;
    sat: number | null; // student's SAT or estimate
    sat25: number | null; // college's middle 50%
    sat75: number | null;
  }): FitCategory | null;
  fitScore(parts: FitParts): {
    score: number | null; // 0-100
    parts: Record<keyof FitParts, number | "n/a">;
    signalsCompared: number;
  };
};

const fit = await tryImport<FitModule>("@/lib/fit");

describe.skipIf(!fit)("fit weights (8.5)", () => {
  it("weights academic 35, affordability 25, major 20, preferences 20", () => {
    expect(fit!.FIT_WEIGHTS).toEqual({ academic: 0.35, affordability: 0.25, major: 0.2, preferences: 0.2 });
  });

  it("gives the weighted score when every part has data", () => {
    const r = fit!.fitScore({ academic: 80, affordability: 60, major: 100, preferences: 50 });
    // 80*.35 + 60*.25 + 100*.2 + 50*.2 = 28 + 15 + 20 + 10 = 73
    expect(r.score).toBeCloseTo(73, 5);
    expect(r.signalsCompared).toBe(4);
  });

  it("shows n/a for a part without data and counts the signals compared", () => {
    const r = fit!.fitScore({ academic: 80, affordability: null, major: 100, preferences: 50 });
    expect(r.parts.affordability).toBe("n/a");
    expect(r.signalsCompared).toBe(3);
    expect(r.score).not.toBeNull();
  });

  it("gives no score when no part has data", () => {
    const r = fit!.fitScore({ academic: null, affordability: null, major: null, preferences: null });
    expect(r.score).toBeNull();
    expect(r.signalsCompared).toBe(0);
  });

  it("keeps the score between 0 and 100", () => {
    for (const v of [0, 100]) {
      const r = fit!.fitScore({ academic: v, affordability: v, major: v, preferences: v });
      expect(r.score).toBeCloseTo(v, 5);
    }
  });

  it("carries the plan's wording that fit is not a chance of admission", () => {
    expect(fit!.FIT_DISCLAIMER).toBe("Fit is how well a college matches you, not your chance of getting in.");
  });

  // Daler's decision (Dec 14, PR #15): scale to 100 over the parts with data;
  // no score when fewer than 3 of the 4 parts have data.
  it("scales the other weights up to 100% when one part is n/a", () => {
    const r = fit!.fitScore({ academic: 80, affordability: null, major: 100, preferences: 50 });
    // (80*.35 + 100*.2 + 50*.2) / .75 = 58 / .75
    expect(r.score).toBeCloseTo(58 / 0.75, 5);
  });

  it("gives no score when two or more parts have no data", () => {
    const r = fit!.fitScore({ academic: 80, affordability: null, major: null, preferences: 50 });
    expect(r.score).toBeNull();
    expect(r.signalsCompared).toBe(2);
  });
});

describe.skipIf(!fit)("fit category (8.5)", () => {
  const college = { sat25: 1300, sat75: 1450 };

  it("is always Reach when the admit rate is under 15%, even with a top SAT", () => {
    expect(fit!.fitCategory({ admitRate: 0.05, sat: 1600, ...college })).toBe("reach");
    expect(fit!.fitCategory({ admitRate: 0.149, sat: 1600, ...college })).toBe("reach");
  });

  it("is Reach when the student is below the middle 50%", () => {
    expect(fit!.fitCategory({ admitRate: 0.6, sat: 1290, ...college })).toBe("reach");
  });

  it("is Match inside the middle 50%, edges included", () => {
    expect(fit!.fitCategory({ admitRate: 0.3, sat: 1300, ...college })).toBe("match");
    expect(fit!.fitCategory({ admitRate: 0.3, sat: 1380, ...college })).toBe("match");
    expect(fit!.fitCategory({ admitRate: 0.3, sat: 1450, ...college })).toBe("match");
  });

  it("is not auto-Reach at exactly 15%", () => {
    expect(fit!.fitCategory({ admitRate: 0.15, sat: 1380, ...college })).toBe("match");
  });

  it("is Safety above the middle 50% with an admit rate over 50%", () => {
    expect(fit!.fitCategory({ admitRate: 0.51, sat: 1460, ...college })).toBe("safety");
    expect(fit!.fitCategory({ admitRate: 0.8, sat: 1600, ...college })).toBe("safety");
  });

  it("is Reach at an under-15% college even without an SAT", () => {
    expect(fit!.fitCategory({ admitRate: 0.1, sat: null, ...college })).toBe("reach");
  });

  // Gaps in plan v1. Issue #9 (Plan v2) proposes closing the first one.
  it.todo("above the middle 50% with an admit rate from 15% to 50%: Match or Safety?");
  it.todo("above the middle 50% with an admit rate of exactly 50%");
  it.todo("no SAT and no estimate at a college over 15%");
  it.todo("college with no SAT range (test-blind) or no admit rate");
});

import { describe, expect, it } from "vitest";
import {
  DAY_MS, calc, estimateSectionScore, isGridInCorrect, isValidSprAnswer, mastery, nextReview, routeModule2, scoreVsRange, shuffle, studyPlan,
} from "@/lib/sat/engine";
import { SEED_QUESTIONS } from "@/lib/sat/bank-seed";
import { SKILL_SLUGS, sectionOf } from "@/lib/sat/skills";

const now = new Date("2026-12-14T00:00:00Z");

describe("spaced review (days 1, 3, 7, 21)", () => {
  it("climbs the stages on correct answers and finishes after 21 days", () => {
    const a = nextReview(0, true, now);
    expect(a).toMatchObject({ stage: 1, done: false });
    expect(a.dueAt.getTime() - now.getTime()).toBe(3 * DAY_MS);
    const b = nextReview(1, true, now);
    expect(b.dueAt.getTime() - now.getTime()).toBe(7 * DAY_MS);
    const c = nextReview(2, true, now);
    expect(c.dueAt.getTime() - now.getTime()).toBe(21 * DAY_MS);
    expect(nextReview(3, true, now).done).toBe(true);
  });
  it("a wrong answer restarts at 1 day", () => {
    const r = nextReview(2, false, now);
    expect(r).toMatchObject({ stage: 0, done: false });
    expect(r.dueAt.getTime() - now.getTime()).toBe(DAY_MS);
  });
});

describe("mastery", () => {
  it("is empty with no attempts", () => expect(mastery([])).toEqual({ pct: null, label: "Not started" }));
  it("needs 3 attempts before calling anything Strong", () => {
    expect(mastery([true, true]).label).toBe("Learning");
    expect(mastery([true, true, true]).label).toBe("Strong");
  });
  it("weights recent attempts more", () => {
    const recentGood = mastery([true, true, true, false, false, false]).pct!;
    const recentBad = mastery([false, false, false, true, true, true]).pct!;
    expect(recentGood).toBeGreaterThan(recentBad);
  });
});

describe("adaptive test", () => {
  it("routes to the harder module at 70% or better", () => {
    expect(routeModule2(7, 10)).toBe("HARD");
    expect(routeModule2(6, 10)).toBe("EASY");
    expect(routeModule2(0, 0)).toBe("EASY");
  });
  it("estimates stay in range and rise with accuracy", () => {
    expect(estimateSectionScore(0, 8, "EASY")).toBe(200);
    expect(estimateSectionScore(8, 8, "EASY")).toBe(640);
    expect(estimateSectionScore(0, 8, "HARD")).toBe(460);
    expect(estimateSectionScore(8, 8, "HARD")).toBe(800);
    expect(estimateSectionScore(6, 8, "HARD")).toBeGreaterThan(estimateSectionScore(4, 8, "HARD"));
    expect(estimateSectionScore(1, 0, "HARD")).toBe(200);
  });
});

describe("study plan", () => {
  it("asks for a target and date when missing", () => {
    expect(studyPlan({ currentScore: null, targetScore: null, testDate: null, now }).message).toMatch(/Set a target/);
  });
  it("increases daily questions with a bigger gap or less time", () => {
    const far = studyPlan({ currentScore: 1200, targetScore: 1300, testDate: new Date(now.getTime() + 20 * 7 * DAY_MS), now });
    const near = studyPlan({ currentScore: 1200, targetScore: 1400, testDate: new Date(now.getTime() + 6 * 7 * DAY_MS), now });
    expect(near.perDay).toBeGreaterThan(far.perDay);
    expect(near.perDay).toBeLessThanOrEqual(40);
    expect(far.perDay).toBeGreaterThanOrEqual(10);
  });
  it("handles a passed date, at-target, and above-target scores", () => {
    expect(studyPlan({ currentScore: 1200, targetScore: 1300, testDate: new Date(now.getTime() - DAY_MS), now }).message).toMatch(/passed/);
    expect(studyPlan({ currentScore: 1300, targetScore: 1300, testDate: new Date(now.getTime() + 30 * DAY_MS), now }).message).toMatch(/at your target/);
    expect(studyPlan({ currentScore: 1400, targetScore: 1300, testDate: new Date(now.getTime() + 30 * DAY_MS), now }).message).toMatch(/above your target/);
  });
});

describe("scoreVsRange", () => {
  it("places a score against a college's middle 50%", () => {
    expect(scoreVsRange(1300, 1400, 1550)).toBe("below");
    expect(scoreVsRange(1450, 1400, 1550)).toBe("within");
    expect(scoreVsRange(1580, 1400, 1550)).toBe("above");
    expect(scoreVsRange(1300, null, null)).toBe("unknown");
    expect(scoreVsRange(1450, 1550, 1400)).toBe("unknown");
  });
});

describe("isGridInCorrect (strict rational grading)", () => {
  it("normalizes Unicode minus and strips thousands commas in expected values", () => {
    expect(isGridInCorrect("−3/4", "-0.75")).toBe(true);
    expect(isGridInCorrect("–2.5", "-5/2")).toBe(true);
    expect(isGridInCorrect("1000", "1,000")).toBe(true);
    expect(isGridInCorrect("1000000", "1,000,000")).toBe(true);
    expect(isGridInCorrect("2000", "1,000 or 2,000")).toBe(true);
    expect(isGridInCorrect("1,000", "1,000")).toBe(false);
  });

  it("rejects arithmetic expressions and malformed SPR inputs", () => {
    for (const bad of ["2+1", "1/2+1/2", "2^3", "--2", "3.", "1/2/2", "(2)", "1/0", "-0/0", "1..2"]) {
      expect(isValidSprAnswer(bad), bad).toBe(false);
      expect(isGridInCorrect(bad, "3"), bad).toBe(false);
    }
    expect(isGridInCorrect("2+1", "3")).toBe(false);
    expect(isGridInCorrect("1/2+1/2", "1")).toBe(false);
  });

  it("never applies flat 1e-3 tolerance on terminating values or low-sig-fig inputs", () => {
    expect(isGridInCorrect("0.001", "0")).toBe(false);
    expect(isGridInCorrect("1/1000", "1/2000")).toBe(false);
    expect(isGridInCorrect("0.142", "1/7")).toBe(false);
    expect(isGridInCorrect("0.66", "2/3")).toBe(false);
    expect(isGridInCorrect(".33", "1/3")).toBe(false);
    expect(isGridInCorrect("-.33", "-1/3")).toBe(false);
  });

  it("accepts exact rationals and 4-sig-fig full-width approximations of non-terminating fractions", () => {
    expect(isGridInCorrect("2/4", "0.5")).toBe(true);
    expect(isGridInCorrect(".50", "1/2")).toBe(true);
    expect(isGridInCorrect(".3333", "1/3")).toBe(true);
    expect(isGridInCorrect("-.3333", "-1/3")).toBe(true);
    expect(isGridInCorrect(".6666", "2/3")).toBe(true);
    expect(isGridInCorrect(".6667", "2/3")).toBe(true);
    expect(isGridInCorrect(".1428", "1/7")).toBe(true);
    expect(isGridInCorrect(".1429", "1/7")).toBe(true);
    expect(isGridInCorrect("1.333", "4/3")).toBe(true);
    expect(isGridInCorrect(".3334", "1/3")).toBe(false);
    expect(isGridInCorrect(".0476", "1/21")).toBe(true);
  });
});

describe("calculator", () => {
  it("evaluates arithmetic with precedence, powers and parentheses", () => {
    expect(calc("2+3*4")).toBe(14);
    expect(calc("(2+3)*4")).toBe(20);
    expect(calc("2^3^2")).toBe(512);
    expect(calc("-3+5")).toBe(2);
    expect(calc("10/4")).toBe(2.5);
    expect(calc("0.1+0.2")).toBe(0.3);
    expect(calc("6×7")).toBe(42);
  });
  it("rejects code and malformed input", () => {
    for (const bad of ["", "1/0", "2+", "(2", "alert(1)", "2**3", "1e5", "constructor", "1;2", "9".repeat(200)]) {
      expect(calc(bad), bad).toBeNull();
    }
  });
});

describe("shuffle", () => {
  it("keeps every item and does not mutate the input", () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src, () => 0.3);
    expect(out.sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("seed question bank", () => {
  it("is well formed: unique refs, 4 choices, answer in range, known skills, hints and explanations", () => {
    const refs = SEED_QUESTIONS.map((q) => q.ref);
    expect(new Set(refs).size).toBe(refs.length);
    for (const q of SEED_QUESTIONS) {
      expect(SKILL_SLUGS, q.ref).toContain(q.skill);
      expect(q.choices, q.ref).toHaveLength(4);
      expect(new Set(q.choices).size, q.ref).toBe(4);
      expect(["A", "B", "C", "D"], q.ref).toContain(q.answer);
      expect(q.hint.length, q.ref).toBeGreaterThan(5);
      expect(q.explanation.length, q.ref).toBeGreaterThan(5);
    }
  });
  it("has at least 4 questions per skill and both sections", () => {
    for (const slug of SKILL_SLUGS) {
      expect(SEED_QUESTIONS.filter((q) => q.skill === slug).length, slug).toBeGreaterThanOrEqual(4);
    }
    expect(sectionOf("algebra")).toBe("MATH");
    expect(sectionOf("conventions")).toBe("RW");
  });
});

import { calculatorKind, desmosKey, desmosScriptUrl } from "@/lib/sat/desmos";
describe("Desmos gating", () => {
  it("needs a plausible key, otherwise uses the built-in calculator", () => {
    expect(desmosKey(undefined)).toMatch(/^[a-f0-9]{32}$/);
    expect(desmosKey("")).toBeNull();
    expect(desmosKey("bad key!")).toBeNull();
    expect(desmosKey("abcd1234efgh")).toBe("abcd1234efgh");
    expect(calculatorKind(null, false)).toBe("builtin");
    expect(calculatorKind("abcd1234efgh", false)).toBe("desmos");
    expect(calculatorKind("abcd1234efgh", true)).toBe("builtin");
    expect(desmosScriptUrl("a b")).toContain("apiKey=a%20b");
  });
});

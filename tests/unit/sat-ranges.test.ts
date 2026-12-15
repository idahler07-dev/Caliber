import { describe, expect, it } from "vitest";
import {
  diagnosticEstimate, domainReport, formatRange, scoreRange, sessionDone, totalRange, weekStartUtc, weeklySessions,
} from "@/lib/sat/engine";
import { cleanAnswers, makeQuestionToken, makeResultToken, readQuestionToken, readResultToken } from "@/lib/sat/diagnostic-token";

describe("score ranges (issue 63)", () => {
  it("is wide for a short test and narrows with more questions", () => {
    const short = scoreRange(640, 8);
    const full = scoreRange(640, 54);
    expect(short.high - short.low).toBeGreaterThan(full.high - full.low);
    expect(short.low).toBeLessThan(640);
    expect(short.high).toBeGreaterThan(640);
    expect(full.high - full.low).toBeGreaterThanOrEqual(60);
  });
  it("stays on the 200 to 800 scale and in steps of 10", () => {
    const low = scoreRange(210, 8);
    const high = scoreRange(800, 8);
    expect(low.low).toBe(200);
    expect(high.high).toBe(800);
    for (const v of [low.low, low.high, high.low, high.high]) expect(v % 10).toBe(0);
  });
  it("adds sections into a total that is narrower than the two widths summed", () => {
    const rw = scoreRange(600, 16);
    const math = scoreRange(650, 16);
    const t = totalRange(rw, math);
    expect(t.mid).toBe(1250);
    expect(t.high - t.low).toBeLessThan(rw.high - rw.low + (math.high - math.low));
    expect(t.low).toBeGreaterThanOrEqual(400);
    expect(t.high).toBeLessThanOrEqual(1600);
  });
  it("formats as words, never a single number", () => {
    expect(formatRange({ low: 600, high: 690, mid: 640 })).toBe("600 to 690");
  });
  it("reports correct out of total per domain, in the College Board's order", () => {
    const rows = domainReport([
      { skill: "algebra", correct: true }, { skill: "algebra", correct: false },
      { skill: "craft-structure", correct: true },
    ]);
    expect(rows.map((r) => r.slug)).toEqual(["craft-structure", "algebra"]);
    expect(rows[1]).toMatchObject({ correct: 1, total: 2, pct: 50, section: "MATH" });
  });
});

describe("free SAT check (issue 62)", () => {
  it("scores harder questions higher than easy ones", () => {
    const easyOnly = diagnosticEstimate([{ difficulty: 1, correct: true }, { difficulty: 3, correct: false }, { difficulty: 3, correct: false }])!;
    const hardOnly = diagnosticEstimate([{ difficulty: 1, correct: false }, { difficulty: 3, correct: true }, { difficulty: 3, correct: true }])!;
    expect(hardOnly.mid).toBeGreaterThan(easyOnly.mid);
    expect(diagnosticEstimate([])).toBeNull();
  });
  it("signs question tokens and rejects edits, other secrets and expired tokens", () => {
    const t = makeQuestionToken(["a", "b"], "s1", 1000);
    expect(readQuestionToken(t, "s1", 2000)).toEqual(["a", "b"]);
    expect(readQuestionToken(t, "s2", 2000)).toBeNull();
    expect(readQuestionToken(t, "s1", 1000 + 3 * 3_600_000)).toBeNull();
    const [body, mac] = t.split(".");
    const forged = Buffer.from(JSON.stringify({ k: "q", ids: ["x"], e: 9e15 })).toString("base64url");
    expect(readQuestionToken(`${forged}.${mac}`, "s1", 2000)).toBeNull();
    expect(readQuestionToken(`${body}.`, "s1", 2000)).toBeNull();
  });
  it("keeps question and result tokens apart, and only answers to the token's questions", () => {
    const q = makeQuestionToken(["a"], "s", 0);
    expect(readResultToken(q, "s", 1)).toBeNull();
    const r = makeResultToken(["a", "b"], { a: "B", z: "C", b: "toolongtoolongtoolong" }, "s", 0);
    expect(readResultToken(r, "s", 1)).toEqual({ ids: ["a", "b"], answers: { a: "B" } });
    expect(readQuestionToken(r, "s", 1)).toBeNull();
    expect(cleanAnswers(["a"], null)).toEqual({});
  });
});

describe("weekly study plan (issue 64)", () => {
  const skills = [
    { slug: "algebra", name: "Algebra", pct: 80, attempts: 20 },
    { slug: "geometry", name: "Geometry and Trigonometry", pct: 40, attempts: 10 },
    { slug: "expression", name: "Expression of Ideas", pct: null, attempts: 0 },
    { slug: "conventions", name: "Standard English Conventions", pct: 60, attempts: 12 },
  ];
  it("plans at most five sessions: review first, a test when there's no recent one, then weakest skills", () => {
    const s = weeklySessions({ perDay: 15, skills, reviewDue: 4, hasRecentTest: false });
    expect(s).toHaveLength(5);
    expect(s[0]).toMatchObject({ kind: "review", questions: 4 });
    expect(s[1].kind).toBe("test");
    expect(s.slice(2).map((x) => x.skill)).toEqual(["expression", "geometry", "conventions"]);
  });
  it("sizes practice from the daily pace, between 10 and 40", () => {
    expect(weeklySessions({ perDay: 3, skills, reviewDue: 0, hasRecentTest: true })[0].questions).toBe(10);
    expect(weeklySessions({ perDay: 90, skills, reviewDue: 0, hasRecentTest: true })[0].questions).toBe(40);
  });
  it("marks sessions done from this week's answers", () => {
    const [p] = weeklySessions({ perDay: 15, skills, reviewDue: 0, hasRecentTest: true });
    expect(sessionDone(p, { bySkill: { [p.skill!]: p.questions - 1 }, reviewed: 0, testsFinished: 0 })).toBe(false);
    expect(sessionDone(p, { bySkill: { [p.skill!]: p.questions }, reviewed: 0, testsFinished: 0 })).toBe(true);
  });
  it("starts the week on Monday, UTC", () => {
    expect(weekStartUtc(new Date("2026-12-17T15:00:00Z")).toISOString()).toBe("2026-12-14T00:00:00.000Z");
    expect(weekStartUtc(new Date("2026-12-14T00:30:00Z")).toISOString()).toBe("2026-12-14T00:00:00.000Z");
    expect(weekStartUtc(new Date("2026-12-20T23:59:00Z")).toISOString()).toBe("2026-12-14T00:00:00.000Z");
  });
});

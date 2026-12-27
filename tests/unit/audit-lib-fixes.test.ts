import { describe, expect, it } from "vitest";
import { summarizeAid } from "@/lib/aid-outcomes";
import { extractCdsSectionH6 } from "@/lib/admissions/cds-h6";
import { checkMinimum } from "@/lib/admissions/english-converter";
import { evaluateEnglishValidity } from "@/lib/admissions/english-expiry";
import { themesOf } from "@/lib/admissions/evaluation";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { checkRoundConflicts } from "@/lib/admissions/round-conflicts";
import { regionFromState } from "@/lib/admissions/scorecard";
import { evaluateCollegeFitDetailed, type CollegeFitInput } from "@/lib/admissions/suggestions";
import { roundFacts } from "@/lib/admissions/tracker";
import { parseCalAction, resolveYear } from "@/lib/cal-actions";
import { isEssayWritingRequest } from "@/lib/cal-rules";
import { formatUsd as formatCollegeUsd } from "@/lib/college-format";
import { inferEssayType, localFeedback, gradeEssayRubric } from "@/lib/essays/feedback";
import { limitState } from "@/lib/essays/text";
import { estimateYearlyGap, formatUsd, intlCostOfAttendance, yearlyCost } from "@/lib/money";
import { diagnosticSecret } from "@/lib/sat/diagnostic-token";
import {
  diagnosticEstimate,
  estimateSectionScore,
  isGridInCorrect,
  isValidSprAnswer,
  nextReview,
  scoreRange,
  scoreVsRange,
  studyPlan,
  weeklySessions,
} from "@/lib/sat/engine";
import { addMark } from "@/lib/sat/marks";
import { mathRuns, toTex } from "@/lib/sat/math-text";
import { officialCodes } from "@/lib/sat/official";
import { parsePracticeOptions } from "@/lib/sat/practice-options";
import { isPlayableQuestion, sanitizeSatHtml, satHtmlToPlainText } from "@/lib/sat/rich-html";

function baseCollege(overrides: Partial<CollegeFitInput> = {}): CollegeFitInput {
  return {
    id: "c1",
    slug: "test-u",
    name: "Test University",
    city: "Boston",
    state: "MA",
    region: "Northeast",
    control: "PRIVATE",
    setting: "URBAN",
    size: "MEDIUM",
    admitRate: 0.4,
    sat25: 1300,
    sat75: 1500,
    gpaAvg: 3.9,
    costOfAttendance: 70000,
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: true,
      avgIntlAwardUsd: 55000,
    },
    ...overrides,
  };
}

describe("P1 #1 / P2 #13-#17: sat/engine.ts", () => {
  it("does not merge comma-separated answers while preserving thousands separators", () => {
    expect(isGridInCorrect("100", "100,200")).toBe(true);
    expect(isGridInCorrect("200", "100,200")).toBe(true);
    expect(isGridInCorrect("100200", "100,200")).toBe(false);
    expect(isGridInCorrect("5", "5,100")).toBe(true);
    expect(isGridInCorrect("5100", "5,100")).toBe(false);
    expect(isGridInCorrect("1000", "1,000")).toBe(true);
    expect(isGridInCorrect("2000", "1,000 or 2,000")).toBe(true);
    expect(isGridInCorrect("1000000", "1,000,000")).toBe(true);
  });

  it("rejects .0000 / -.0000 approximation for nonzero non-terminating rationals", () => {
    expect(isGridInCorrect(".0000", "1/30000")).toBe(false);
    expect(isGridInCorrect("-.0000", "-1/30000")).toBe(false);
  });

  it("rejects internal whitespace between digits while allowing spaces around /", () => {
    expect(isValidSprAnswer("1 1/2")).toBe(false);
    expect(isGridInCorrect("1 1/2", "11/2")).toBe(false);
    expect(isValidSprAnswer("1 / 2")).toBe(true);
    expect(isGridInCorrect("1 / 2", "0.5")).toBe(true);
    expect(isValidSprAnswer(" 403 ")).toBe(true);
  });

  it("returns unknown in scoreVsRange when any input is non-finite", () => {
    expect(scoreVsRange(1400, Number.NaN, 1500)).toBe("unknown");
    expect(scoreVsRange(Number.NaN, 1200, 1500)).toBe("unknown");
    expect(scoreVsRange(1400, 1200, Number.POSITIVE_INFINITY)).toBe("unknown");
  });

  it("clamps invalid stage values in nextReview", () => {
    const now = new Date("2026-12-01T00:00:00Z");
    const neg = nextReview(-5, true, now);
    expect(neg.stage).toBe(1);
    expect(Number.isFinite(neg.dueAt.getTime())).toBe(true);
    const nan = nextReview(Number.NaN, true, now);
    expect(nan.stage).toBe(1);
    expect(Number.isFinite(nan.dueAt.getTime())).toBe(true);
  });

  it("prevents NaN propagation in studyPlan, weeklySessions, estimateSectionScore, diagnosticEstimate, scoreRange", () => {
    const plan = studyPlan({
      currentScore: 1200,
      targetScore: 1400,
      testDate: new Date("invalid"),
      now: new Date("2026-12-01T00:00:00Z"),
    });
    expect(plan.weeksLeft).toBeNull();
    expect(plan.message).not.toContain("NaN");

    const sessions = weeklySessions({
      perDay: Number.NaN,
      skills: [{ slug: "algebra", name: "Algebra", pct: 40, attempts: 3 }],
      reviewDue: Number.NaN,
      hasRecentTest: true,
    });
    expect(sessions[0]?.questions).toBe(15);
    expect(sessions[0]?.detail).not.toContain("NaN");

    expect(estimateSectionScore(Number.NaN, 27, "HARD")).toBe(200);
    expect(diagnosticEstimate([{ difficulty: Number.NaN, correct: true }])).toBeNull();
    const r = scoreRange(Number.NaN, Number.NaN);
    expect(Number.isFinite(r.low) && Number.isFinite(r.mid) && Number.isFinite(r.high)).toBe(true);
  });
});

describe("P1 #2 / P2 #21: sat/math-text.ts", () => {
  it("keeps exponent bases, nested sqrt braces, and chained fractions intact", () => {
    expect(toTex("(x+1)^2/3")).toBe("\\frac{(x+1)^2}{3}");
    expect(toTex("(x+1)^(2)/3")).toBe("\\frac{(x+1)^{2}}{3}");
    expect(toTex("sqrt(x^(2))/2")).toBe("\\frac{\\sqrt{x^{2}}}{2}");
    expect(toTex("a/b/c")).toBe("\\frac{\\frac{a}{b}}{c}");
    expect(toTex("2/3x + 5")).toBe("\\frac{2}{3}x + 5");
  });

  it("leaves prose abbreviations like N/A, w/o, and 24/7 as plain text", () => {
    const mathOnly = (s: string) => mathRuns(s).filter((r) => r.type === "math");
    expect(mathOnly("Choose N/A or w/o.")).toEqual([]);
    expect(mathOnly("24/7 support")).toEqual([]);
  });
});

describe("P1 #3 / P2 #18-#20: sat/rich-html.ts", () => {
  it("never emits 'undefined' for empty alttext, aria-label, or alt", () => {
    expect(satHtmlToPlainText('<math alttext=""><mfrac><mi>1</mi><mi>2</mi></mfrac></math>')).toBe("(1)/(2)");
    expect(satHtmlToPlainText('<svg aria-label=""><circle/></svg>')).toBe("[Figure]");
    expect(satHtmlToPlainText('<img src="data:image/png;base64,AA==" alt="">')).toBe("[image]");
    expect(satHtmlToPlainText('<img src="data:image/png;base64,AA==" alt="">', undefined, { omitFigures: true })).toBe("");
  });

  it("preserves mathematical inequalities like y<x and z>w", () => {
    expect(satHtmlToPlainText("If y<x and z>w then done")).toBe("If y<x and z>w then done");
    expect(satHtmlToPlainText("If y<p and q>w then done")).toBe("If y<p and q>w then done");
  });

  it("handles HTML5 comment, rawtext script, self-closing script, and unclosed tag cases", () => {
    expect(sanitizeSatHtml("<!-->visible")).toBe("visible");
    expect(sanitizeSatHtml("<!--->visible")).toBe("visible");
    expect(sanitizeSatHtml("<script>const re = /<script>/;</script>ok")).toBe("ok");
    expect(sanitizeSatHtml("<script/>visible<p>ok</p>")).toBe("");
    const unclosed = sanitizeSatHtml("<p>a <b</p><script>alert(1)</script>");
    expect(unclosed).toContain("</p>");
    expect(unclosed).not.toContain("script");
    expect(unclosed).not.toContain("alert");
  });

  it("rejects empty <math>, <svg>, and <table> containers in isPlayableQuestion", () => {
    expect(isPlayableQuestion({ stem: "<math></math>", choices: ["1", "2", "3", "4"] })).toBe(false);
    expect(isPlayableQuestion({ stem: "<svg></svg>", choices: ["1", "2", "3", "4"] })).toBe(false);
    expect(isPlayableQuestion({ stem: "<table></table>", choices: ["1", "2", "3", "4"] })).toBe(false);
    expect(isPlayableQuestion({ stem: '<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="2"/></svg>', choices: ["1", "2", "3", "4"] })).toBe(true);
    expect(isPlayableQuestion({ stem: '<math><mfrac><mi>x</mi><mn>2</mn></mfrac></math>', choices: ["1", "2", "3", "4"] })).toBe(true);
    expect(isPlayableQuestion({ stem: "<table><tr><td>1</td></tr></table>", choices: ["1", "2", "3", "4"] })).toBe(true);
  });
});

describe("P1 #4: sat/diagnostic-token.ts", () => {
  it("throws in non-Vercel production without AUTH_SECRET while allowing preview", () => {
    expect(() => diagnosticSecret({ NODE_ENV: "production" })).toThrow();
    expect(() => diagnosticSecret({ NODE_ENV: "production", VERCEL_ENV: "production" })).toThrow();
    expect(diagnosticSecret({ NODE_ENV: "production", VERCEL_ENV: "preview" })).toBeTruthy();
    expect(diagnosticSecret({ NODE_ENV: "production", AUTH_SECRET: "abc" })).toBe("abc");
  });
});

describe("P1 #5 / P2 #26: admissions/round-conflicts.ts", () => {
  it("detects REA/SCEA combined with restrictive EA", () => {
    const conflicts = checkRoundConflicts([
      { collegeId: "alpha", collegeName: "Alpha U", roundType: "REA" },
      { collegeId: "beta", collegeName: "Beta U", roundType: "EA", isRestrictive: true },
    ]);
    expect(conflicts.length).toBeGreaterThan(0);
    expect(conflicts.some((c) => c.severity === "error" && c.code === "MULTIPLE_REA")).toBe(true);
  });

  it("detects duplicate collegeId even with different names", () => {
    const conflicts = checkRoundConflicts([
      { collegeId: "mit-id", collegeName: "MIT", roundType: "EA" },
      { collegeId: "mit-id", collegeName: "Massachusetts Institute of Technology", roundType: "RD" },
    ]);
    expect(conflicts.some((c) => c.code === "DUPLICATE_COLLEGE")).toBe(true);
  });
});

describe("P1 #6 / P1 #7 / P2 #27: admissions/cds-h6.ts", () => {
  it("classifies need-blind for US + need-aware for internationals as NEED_AWARE", () => {
    const out = extractCdsSectionH6(
      "We are need-blind for US citizens and need-aware for international applicants.",
    );
    expect(out.suggestedPolicy).toBe("NEED_AWARE");
  });

  it("parses average and total amounts without colons and suppresses empty warning when total exists", () => {
    const out = extractCdsSectionH6(
      "Average dollar amount awarded $61,420\nTotal dollar amount of institutional aid $12,450,000",
    );
    expect(out.avgIntlAwardUsd).toBe(61420);
    expect(out.totalIntlAidUsd).toBe(12450000);

    const totalOnly = extractCdsSectionH6("Total dollar amount of institutional aid $1,200,000");
    expect(totalOnly.totalIntlAidUsd).toBe(1200000);
    expect(totalOnly.warnings.some((w) => w.includes("Could not detect H6 rows"))).toBe(false);
  });
});

describe("P1 #8 / P1 #9 / P2 #36: money.ts and college-format.ts", () => {
  it("keeps givesIntlAid when intlAidPolicy is omitted and meritAidIntl is false", () => {
    expect(
      yearlyCost({
        costOfAttendance: 50000,
        avgIntlAwardUsd: 30000,
        givesIntlAid: true,
        meritAidIntl: false,
      }),
    ).toEqual({ cost: 50000, aid: 30000, pay: 20000 });
    expect(
      estimateYearlyGap(
        { costOfAttendance: 50000, avgIntlAwardUsd: 30000, givesIntlAid: true, meritAidIntl: false },
        5000,
      ),
    ).toEqual({ gap: 15000, basis: "with-aid" });
  });

  it("computes public intlCostOfAttendance when costOfAttendance is null even if tuitionInState is set", () => {
    expect(
      intlCostOfAttendance({
        control: "PUBLIC",
        costOfAttendance: null,
        tuitionInState: 12000,
        tuitionOutOfState: 42000,
        roomBoardOnCampus: 15000,
        booksSupplies: 1200,
      }),
    ).toBe(58200);
  });

  it("formats negative USD amounts as -$500 in both helpers", () => {
    expect(formatUsd(-500)).toBe("-$500");
    expect(formatCollegeUsd(-500)).toBe("-$500");
    expect(formatUsd(-0.2)).toBe("$0");
  });
});

describe("P1 #10: cal-rules.ts", () => {
  it("allows legitimate essay advice questions while still blocking writing requests", () => {
    expect(isEssayWritingRequest("What should I write in my essay?")).toBe(false);
    expect(isEssayWritingRequest("How do I write my personal statement?")).toBe(false);
    expect(isEssayWritingRequest("Can I write about my family in my essay?")).toBe(false);
    expect(isEssayWritingRequest("Write my Common App essay")).toBe(true);
    expect(isEssayWritingRequest("Can you draft an essay for me?")).toBe(true);
    expect(isEssayWritingRequest("What should I write in my essay, actually write my essay for me")).toBe(true);
  });
});

describe("P1 #11: sat/official.ts", () => {
  it("falls back to safe limit when 0 < limit < 1", () => {
    const res = officialCodes("algebra", "EASY", 0.5, 0);
    expect(res.total).toBeGreaterThan(0);
    expect(res.codes.length).toBeGreaterThan(0);
  });
});

describe("P1 #12: aid-outcomes.ts", () => {
  it("filters non-finite and negative values before count, MIN_REPORTS, sorting, median, and trim", () => {
    const mixed = summarizeAid([100, 200, Number.NaN, 400, 500, 600, -50, Number.POSITIVE_INFINITY]);
    expect(mixed).toEqual({ count: 5, shown: true, median: 400, min: 200, max: 500 });

    const allBad = summarizeAid([Number.NaN, Number.NaN, Number.NaN, Number.NaN, Number.NaN]);
    expect(allBad).toEqual({ count: 0, shown: false, median: null, min: null, max: null });

    const a = summarizeAid([Number.NaN, 100, 200, 300, 400]);
    const b = summarizeAid([100, 200, 300, 400, Number.NaN]);
    expect(a).toEqual(b);
    expect(a.shown).toBe(false);
  });
});

describe("Remaining P2 fixes + tracker.passed", () => {
  it("ignores non-finite mark endpoints (#22)", () => {
    expect(addMark([[0, 5]], [Number.NaN, 3])).toEqual([[0, 5]]);
  });

  it("filters skills to match section and handles array params (#23)", () => {
    const mismatch = parsePracticeOptions({ section: "MATH", skills: "craft-structure,algebra" });
    expect(mismatch.skills).toEqual(["algebra"]);
    expect(parsePracticeOptions({ section: ["RW", "MATH"] }).section).toBe("mixed");
    expect(parsePracticeOptions({ section: ["MATH", "MATH"] }).section).toBe("MATH");
    expect(parsePracticeOptions({ skills: ["algebra", "geometry"] }).skills).toEqual(["algebra", "geometry"]);
  });

  it("fixes whatWouldChange GPA/1600 checks and scoreMajor empty/substring bugs (#24, #25)", () => {
    const college35 = baseCollege({ admitRate: 0.35, sat25: 1300, sat75: 1450, gpaAvg: 3.9 });
    const reachLowGpa = evaluateCollegeFitDetailed(
      { satScore: 1200, gpaNormalized4: 2.0 },
      college35,
    );
    const atSat25 = evaluateCollegeFitDetailed(
      { satScore: 1300, gpaNormalized4: 2.0 },
      college35,
    );
    expect(reachLowGpa.whatWouldChange.some((m) => m.includes("Reach to Match"))).toBe(
      atSat25.category === "MATCH",
    );

    const match1600 = evaluateCollegeFitDetailed(
      { satScore: 1580, gpaNormalized4: 3.9, budgetBand: "FULL_PAY" },
      baseCollege({ admitRate: 0.65, sat25: 1400, sat75: 1600, gpaAvg: 3.8 }),
    );
    expect(match1600.whatWouldChange.some((m) => m.includes("Match to Safety"))).toBe(false);

    const emptyMajor = evaluateCollegeFitDetailed(
      { intendedMajor: "Art", satScore: 1400 },
      baseCollege({ popularMajors: ["", "Earth Sciences"] }),
    );
    expect(emptyMajor.parts.major).toBe(54);
  });

  it("returns 'none' for invalid English test scores in checkMinimum (#28)", () => {
    expect(checkMinimum("IELTS", Number.NaN, { ielts: 7, toefl: 100, det: 120 })).toBe("none");
    expect(checkMinimum("TOEFL_BAND", 7, { ielts: 7, toefl: 100, det: 120 })).toBe("none");
  });

  it("rejects impossible space-separated dates in evaluateEnglishValidity (#29)", () => {
    const r = evaluateEnglishValidity({ testType: "IELTS", testDate: "2024-02-30 12:00" });
    expect(r.status).toBe("DATE_MISSING");
  });

  it("aligns computeProfileCompletion percent with checklist items (#30)", () => {
    const full = computeProfileCompletion({
      ageConfirmedAt: new Date(),
      preferredName: "A",
      gradeLevel: "12",
      graduationYear: 2027,
      country: "Uzbekistan",
      budgetBand: "UNDER_10K",
      intendedMajor: "CS",
      gpaNormalized4: 3.9,
      satTakenScore: 1480,
      englishTestType: "IELTS",
      activitiesCount: 2,
      listCount: 3,
    });
    expect(full.stage2CompleteCount).toBe(full.stage2TotalCount);
    expect(full.percent).toBe(100);
  });

  it("uses word boundaries in themesOf (#31)", () => {
    expect(themesOf("Investigated aftermath of abandonment")).toEqual([]);
    expect(themesOf("Led the math team and invested in stocks")).toEqual(["STEM", "Business", "Sports"]);
  });

  it("maps US territories to Territories (#32)", () => {
    for (const code of ["PR", "GU", "VI", "AS", "MP"]) {
      expect(regionFromState(code)).toBe("Territories");
    }
    expect(regionFromState("ZZ")).toBe("Other");
  });

  it("tightens inferEssayType and guards negative wordLimit (#33, #34)", () => {
    expect(inferEssayType("Why not?", "")).toBe("Personal Statement");
    expect(inferEssayType("Why fail?", "")).toBe("Personal Statement");
    expect(inferEssayType("Why Cornell?", "")).toBe("Why Us");

    expect(limitState(100, -10)).toBe("none");
    expect(limitState(100, Number.NaN)).toBe("none");
    const draft = "This is a sample essay sentence with enough words to pass the forty word threshold easily. ".repeat(6);
    const fb = localFeedback(draft, { wordLimit: -5 });
    expect(fb.comments.some((c) => c.note.includes("over the -5"))).toBe(false);
    const rubric = gradeEssayRubric(draft, "Personal Statement", -5);
    expect(rubric.dimensions.some((d) => d.tip.includes("-5"))).toBe(false);
  });

  it("fixes cal-actions precedence, 'need to update', 'a note', and non-leap Feb 29 (#35)", () => {
    expect(parseCalAction("add MIT to my list because my SAT is 1480")).toEqual({
      type: "add_college",
      query: "MIT",
    });
    expect(parseCalAction("I need to update my SAT score to 1480")).toEqual({
      type: "sat_score",
      score: 1480,
    });
    expect(parseCalAction("I need 1480 on my SAT")).toBeNull();
    expect(parseCalAction("put a note on my list")).toBeNull();
    expect(resolveYear({ year: null, month: 2, day: 29 }, "2026-03-01")).toEqual({
      year: 2028,
      month: 2,
      day: 29,
    });
  });

  it("adds passed boolean to roundFacts()", () => {
    const now = new Date("2026-12-01T12:00:00Z");
    const past = roundFacts(
      {
        round: {
          name: "Early Decision",
          roundType: "ED",
          deadlineAt: new Date("2026-11-01T23:59:00Z"),
          timeRule: "US_EASTERN",
          collegeTimeZone: "America/New_York",
        },
        onList: true,
        college: { slug: "test-u", rounds: [] },
      },
      "UTC",
      now,
    );
    expect(past.passed).toBe(true);

    const future = roundFacts(
      {
        round: {
          name: "Regular Decision",
          roundType: "RD",
          deadlineAt: new Date("2027-01-01T23:59:00Z"),
          timeRule: "US_EASTERN",
          collegeTimeZone: "America/New_York",
        },
        onList: true,
        college: { slug: "test-u", rounds: [] },
      },
      "UTC",
      now,
    );
    expect(future.passed).toBe(false);
  });
});

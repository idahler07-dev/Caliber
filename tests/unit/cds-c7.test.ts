import { describe, expect, it } from "vitest";
import {
  C7_FACTORS,
  C7_LEVELS,
  getC7Weighting,
  isCompleteC7Row,
  VERIFIED_C7,
  type C7FactorId,
  type C7Level,
  type C7Row,
} from "@/lib/admissions/cds-c7";

const allConsidered = Object.fromEntries(C7_FACTORS.map((f) => [f.id, "CONSIDERED"])) as Record<C7FactorId, C7Level>;
const sample: C7Row = {
  year: "2024-2025",
  sourceUrl: "https://example.edu/cds-2024-2025.pdf",
  factors: { ...allConsidered, rigor: "VERY_IMPORTANT", essay: "VERY_IMPORTANT", gpa: "IMPORTANT", religion: "NOT_CONSIDERED" },
};

describe("CDS Section C7", () => {
  it("has the 18 factors of the 2024-2025 form and four levels", () => {
    expect(C7_FACTORS).toHaveLength(18);
    expect(C7_LEVELS).toEqual(["VERY_IMPORTANT", "IMPORTANT", "CONSIDERED", "NOT_CONSIDERED"]);
    expect(new Set(C7_FACTORS.map((f) => f.id)).size).toBe(18);
  });

  it("returns null (shown as Not verified) for a college without a verified row", () => {
    expect(getC7Weighting("no-such-college")).toBeNull();
    expect(getC7Weighting("sample-college", {})).toBeNull();
  });

  it("groups a verified row by level, highest first, with every factor once", () => {
    const w = getC7Weighting("sample-college", { "sample-college": sample })!;
    expect(w.byLevel.map((g) => g.level)).toEqual(C7_LEVELS);
    expect(w.byLevel[0].factors.map((f) => f.id)).toEqual(["rigor", "essay"]);
    expect(w.byLevel[1].factors.map((f) => f.id)).toEqual(["gpa"]);
    expect(w.byLevel[3].factors.map((f) => f.id)).toEqual(["religion"]);
    expect(w.byLevel.reduce((n, g) => n + g.factors.length, 0)).toBe(18);
    expect(w.sourceUrl).toBe(sample.sourceUrl);
  });

  it("refuses incomplete rows: a missing factor, an unknown level, no source or a bad year", () => {
    const { interest: _interest, ...missing } = sample.factors;
    void _interest;
    expect(isCompleteC7Row({ ...sample, factors: missing })).toBe(false);
    expect(isCompleteC7Row({ ...sample, factors: { ...sample.factors, gpa: "SOMETIMES" } })).toBe(false);
    expect(isCompleteC7Row({ ...sample, sourceUrl: "" })).toBe(false);
    expect(isCompleteC7Row({ ...sample, year: "2025" })).toBe(false);
    expect(getC7Weighting("x", { x: { ...sample, sourceUrl: "http://insecure.example" } })).toBeNull();
  });

  it("only ships complete, sourced rows", () => {
    expect(Object.keys(VERIFIED_C7).length).toBeGreaterThan(0);
    for (const row of Object.values(VERIFIED_C7)) expect(isCompleteC7Row(row)).toBe(true);
  });

  it("finds a row by slug, or by the college's exact name when the slug differs", () => {
    expect(getC7Weighting("grinnell-college")?.year).toBe("2024-2025");
    expect(getC7Weighting("sample-grinnell", undefined, "Grinnell College")?.sourceUrl).toBe(
      VERIFIED_C7["grinnell-college"].sourceUrl,
    );
    expect(getC7Weighting("sample-umich", undefined, "University of Michigan-Ann Arbor")).not.toBeNull();
    expect(getC7Weighting("x", undefined, "University of Michigan-Dearborn")).toBeNull();
    expect(getC7Weighting("sample-berea", undefined, "Berea College")).toBeNull();
  });

  it("shows a factor the college left blank as unmarked, and refuses rows with more than 2 blanks", () => {
    const w = getC7Weighting("washington-university-in-st-louis")!;
    expect(w.blank.map((f) => f.id)).toEqual(["interview"]);
    expect(getC7Weighting("claremont-mckenna-college")!.blank.map((f) => f.id)).toEqual(["alumniRelation"]);
    expect(w.byLevel.reduce((n, g) => n + g.factors.length, 0)).toBe(17);
    const threeBlank = { ...sample, factors: { ...sample.factors, interview: null, work: null, volunteer: null } };
    expect(isCompleteC7Row(threeBlank)).toBe(false);
  });

  it("keeps the copied marks for a spot-checked college", () => {
    const d = VERIFIED_C7["dartmouth-college"].factors;
    expect([d.rigor, d.essay, d.extracurriculars, d.character]).toEqual(Array(4).fill("VERY_IMPORTANT"));
    expect([d.stateResidency, d.religion]).toEqual(["NOT_CONSIDERED", "NOT_CONSIDERED"]);
    expect(VERIFIED_C7["reed-college"].factors.testScores).toBe("NOT_CONSIDERED");
    expect(VERIFIED_C7["university-of-california-san-diego"].year).toBe("2024-2025");
  });
});

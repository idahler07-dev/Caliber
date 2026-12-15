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
    for (const row of Object.values(VERIFIED_C7)) expect(isCompleteC7Row(row)).toBe(true);
  });
});

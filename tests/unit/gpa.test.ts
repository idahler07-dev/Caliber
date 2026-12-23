import { describe, expect, it } from "vitest";
import { normalizeGpaTo4 } from "@/lib/admissions/gpa";

describe("normalizeGpaTo4", () => {
  it("normalizes 4.0 scale values and caps slightly weighted values up to 4.3", () => {
    expect(normalizeGpaTo4("GPA_4", "3.85")).toBe(3.85);
    expect(normalizeGpaTo4("GPA_4", 4.2)).toBe(4.0);
    expect(normalizeGpaTo4("GPA_4", "4.8")).toBeNull();
    expect(normalizeGpaTo4("GPA_4", "-0.5")).toBeNull();
  });

  it("normalizes 5.0 scale values linearly", () => {
    expect(normalizeGpaTo4("GPA_5", "4.6")).toBe(3.68);
    expect(normalizeGpaTo4("GPA_5", 5)).toBe(4.0);
    expect(normalizeGpaTo4("GPA_5", "5.2")).toBeNull();
  });

  it("normalizes 100-point percentage scores", () => {
    expect(normalizeGpaTo4("PERCENT_100", "90")).toBe(3.6);
    expect(normalizeGpaTo4("PERCENT_100", "75")).toBe(3.0);
    expect(normalizeGpaTo4("PERCENT_100", "105")).toBeNull();
  });

  it("normalizes IB 45-point scores", () => {
    expect(normalizeGpaTo4("IB_45", "45")).toBe(4.0);
    expect(normalizeGpaTo4("IB_45", "38")).toBe(3.38);
    expect(normalizeGpaTo4("IB_45", "46")).toBeNull();
  });

  it("parses A-Level letter grades and rejects unknown tokens or +/-", () => {
    expect(normalizeGpaTo4("A_LEVELS", "A*AA")).toBe(3.93);
    expect(normalizeGpaTo4("A_LEVELS", "A* A B")).toBe(3.77);
    expect(normalizeGpaTo4("A_LEVELS", "XYZ")).toBeNull();
    expect(normalizeGpaTo4("A_LEVELS", "A- A+ B")).toBeNull();
  });

  it("rejects hex, scientific notation, and non-finite inputs", () => {
    expect(normalizeGpaTo4("GPA_4", "0x3")).toBeNull();
    expect(normalizeGpaTo4("GPA_4", "3e0")).toBeNull();
    expect(normalizeGpaTo4("GPA_4", Number.NaN)).toBeNull();
    expect(normalizeGpaTo4("PERCENT_100", "9e1")).toBeNull();
  });

  it("returns null for OTHER or missing input", () => {
    expect(normalizeGpaTo4("OTHER", "9.5")).toBeNull();
    expect(normalizeGpaTo4("GPA_4", "")).toBeNull();
    expect(normalizeGpaTo4(null, "3.9")).toBeNull();
  });
});

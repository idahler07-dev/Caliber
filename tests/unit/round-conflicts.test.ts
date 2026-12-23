import { describe, expect, it } from "vitest";
import {
  checkRoundConflicts,
  type ChosenRound,
} from "@/lib/admissions/round-conflicts";

const r = (id: string, roundType: ChosenRound["roundType"]): ChosenRound => ({
  collegeId: id,
  collegeName: id.toUpperCase(),
  roundType,
});

describe("checkRoundConflicts", () => {
  it("returns nothing for regular decision only", () => {
    expect(checkRoundConflicts([r("a", "RD"), r("b", "EA")])).toEqual([]);
  });

  it("errors on two ED colleges", () => {
    const c = checkRoundConflicts([r("a", "ED"), r("b", "ED")]);
    expect(c.some((x) => x.code === "MULTIPLE_ED" && x.severity === "error")).toBe(true);
  });

  it("errors on ED with REA", () => {
    const c = checkRoundConflicts([r("a", "ED"), r("b", "REA")]);
    expect(c.map((x) => x.code)).toContain("ED_WITH_REA");
  });

  it("errors on two REA/SCEA", () => {
    const c = checkRoundConflicts([r("a", "REA"), r("b", "SCEA")]);
    expect(c.map((x) => x.code)).toContain("MULTIPLE_REA");
  });

  it("warns on ED + ED2", () => {
    const c = checkRoundConflicts([r("a", "ED"), r("b", "ED2")]);
    expect(c.find((x) => x.code === "ED_AND_ED2")?.severity).toBe("warning");
  });

  it("adds a withdraw note when a binding round coexists with others", () => {
    const c = checkRoundConflicts([r("a", "ED"), r("b", "RD")]);
    expect(c.map((x) => x.code)).toEqual(["BINDING_WITHDRAW"]);
  });

  it("no withdraw note when ED is the only college", () => {
    expect(checkRoundConflicts([r("a", "ED")])).toEqual([]);
  });

  it("errors on two ED2 colleges", () => {
    const c = checkRoundConflicts([r("a", "ED2"), r("b", "ED2")]);
    expect(c.some((x) => x.code === "MULTIPLE_ED2" && x.severity === "error")).toBe(true);
  });

  it("errors on restrictive EA combined with ED (e.g. Georgetown EA + ED)", () => {
    const c = checkRoundConflicts([
      { collegeId: "gt", collegeName: "Georgetown University", roundType: "EA", isRestrictive: true },
      r("brown", "ED"),
    ]);
    expect(c.some((x) => x.code === "RESTRICTIVE_EA_WITH_ED" && x.severity === "error")).toBe(true);
  });

  it("warns on REA/SCEA with EA noting public/non-US exception", () => {
    const c = checkRoundConflicts([r("harvard", "REA"), r("umich", "EA")]);
    const w = c.find((x) => x.code === "REA_WITH_EA");
    expect(w?.severity).toBe("warning");
    expect(w?.message).toMatch(/public/i);
  });

  it("warns on duplicate college names", () => {
    const c = checkRoundConflicts([
      { collegeId: "1", collegeName: "MIT", roundType: "EA" },
      { collegeId: "2", collegeName: " mit ", roundType: "RD" },
    ]);
    expect(c.some((x) => x.code === "DUPLICATE_COLLEGE" && x.severity === "warning")).toBe(true);
  });
});

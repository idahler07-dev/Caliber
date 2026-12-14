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
});

import { describe, expect, it } from "vitest";
import { parsePracticeOptions, practiceQuery } from "@/lib/sat/practice-options";

describe("Practice setup", () => {
  it("starts with five mixed questions and preserves the longer default for skill links", () => {
    expect(parsePracticeOptions({})).toMatchObject({ count: "5", section: "mixed", skills: [] });
    expect(parsePracticeOptions({ skill: "algebra" })).toMatchObject({ count: "20", skills: ["algebra"] });
  });

  it("remembers explicit five-question sets with multiple topics and levels", () => {
    const options = parsePracticeOptions({
      skills: "algebra,geometry", difficulty: "3,1", section: "MATH", count: "5",
      source: "caliber", status: "unseen", excludeBluebook: "1",
    });
    expect(parsePracticeOptions(Object.fromEntries(practiceQuery(options)))).toEqual(options);
  });

  it("ignores invalid or repeated filters in links and browser storage", () => {
    expect(parsePracticeOptions({
      skills: "algebra,bogus,algebra", difficulty: "7,2,2", count: "200", section: "all", source: "unknown",
    })).toMatchObject({ skills: ["algebra"], difficulty: [2], count: "20", section: "mixed", source: "all" });
  });
});

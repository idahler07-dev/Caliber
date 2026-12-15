import { describe, expect, it } from "vitest";
import { findDate, isRealDate, isValidSatTotal, parseCalAction, resolveYear } from "@/lib/cal-actions";
import { matchCollege } from "@/server/cal/actions";
import { isEssayWritingRequest } from "@/lib/cal-rules";

describe("parseCalAction: SAT score", () => {
  it("reads clear commands", () => {
    expect(parseCalAction("log my SAT score 1480")).toEqual({ type: "sat_score", score: 1480 });
    expect(parseCalAction("my SAT is 1420")).toEqual({ type: "sat_score", score: 1420 });
    expect(parseCalAction("My SAT score was 1390.")).toEqual({ type: "sat_score", score: 1390 });
    expect(parseCalAction("I got 1510 on the SAT")).toEqual({ type: "sat_score", score: 1510 });
    expect(parseCalAction("please save my sat: 1300")).toEqual({ type: "sat_score", score: 1300 });
  });
  it("leaves targets, questions and practice scores alone", () => {
    expect(parseCalAction("set my SAT target to 1500")).toBeNull();
    expect(parseCalAction("my SAT goal is 1450")).toBeNull();
    expect(parseCalAction("Is 1400 a good SAT score?")).toBeNull();
    expect(parseCalAction("should I log my SAT 1300?")).toBeNull();
    expect(parseCalAction("I got 1300 on a practice test")).toBeNull();
    expect(parseCalAction("my SAT is next week")).toBeNull();
  });
  it("passes out-of-range totals through for the executor to refuse", () => {
    expect(parseCalAction("my SAT is 1700")).toEqual({ type: "sat_score", score: 1700 });
    expect(isValidSatTotal(1700)).toBe(false);
    expect(isValidSatTotal(1455)).toBe(false);
    expect(isValidSatTotal(400)).toBe(true);
    expect(isValidSatTotal(1600)).toBe(true);
  });
});

describe("parseCalAction: college", () => {
  it("reads add, save and put", () => {
    expect(parseCalAction("add MIT to my list")).toEqual({ type: "add_college", query: "MIT" });
    expect(parseCalAction("Save Cornell University to my colleges")).toEqual({ type: "add_college", query: "Cornell University" });
    expect(parseCalAction("can you put the University of Rochester on my list?")).toEqual({ type: "add_college", query: "University of Rochester" });
  });
  it("ignores advice questions and vague objects", () => {
    expect(parseCalAction("should I add MIT to my list?")).toBeNull();
    expect(parseCalAction("add it to my list")).toBeNull();
    expect(parseCalAction("How many colleges should I add to my list?")).toBeNull();
  });
});

describe("parseCalAction: deadline", () => {
  it("reads a title and a date", () => {
    expect(parseCalAction("add deadline MIT early action Nov 1")).toEqual({
      type: "add_deadline",
      title: "MIT early action",
      date: { year: null, month: 11, day: 1 },
    });
    expect(parseCalAction("add a deadline for my CSS Profile on 2026-11-15")).toEqual({
      type: "add_deadline",
      title: "CSS Profile",
      date: { year: 2026, month: 11, day: 15 },
    });
    expect(parseCalAction("create a personal deadline: Scholarship form 3 January 2027")).toEqual({
      type: "add_deadline",
      title: "Scholarship form",
      date: { year: 2027, month: 1, day: 3 },
    });
  });
  it("keeps a missing date as null so Cal can ask for it", () => {
    expect(parseCalAction("add deadline recommendation letters")).toEqual({
      type: "add_deadline",
      title: "recommendation letters",
      date: null,
    });
  });
});

describe("dates", () => {
  it("finds common formats", () => {
    expect(findDate("by November 1st")?.date).toEqual({ year: null, month: 11, day: 1 });
    expect(findDate("on 15 Jan 2027")?.date).toEqual({ year: 2027, month: 1, day: 15 });
    expect(findDate("due 11/30/2026")?.date).toEqual({ year: 2026, month: 11, day: 30 });
    expect(findDate("no date here")).toBeNull();
  });
  it("rolls a missing year forward and rejects impossible days", () => {
    expect(resolveYear({ year: null, month: 11, day: 1 }, "2026-12-15")).toEqual({ year: 2027, month: 11, day: 1 });
    expect(resolveYear({ year: null, month: 12, day: 20 }, "2026-12-15")).toEqual({ year: 2026, month: 12, day: 20 });
    expect(resolveYear({ year: null, month: 12, day: 15 }, "2026-12-15").year).toBe(2026);
    expect(isRealDate({ year: 2027, month: 2, day: 30 })).toBe(false);
    expect(isRealDate({ year: 2028, month: 2, day: 29 })).toBe(true);
  });
});

describe("essay refusal comes first", () => {
  it("an essay-writing request is caught before any action", () => {
    const msg = "write my essay and add MIT to my list";
    expect(isEssayWritingRequest(msg)).toBe(true);
  });
});

describe("matchCollege", () => {
  const colleges = [
    { id: "1", slug: "sample-mit", name: "Massachusetts Institute of Technology", shortName: "MIT" },
    { id: "2", slug: "sample-amherst", name: "Amherst College", shortName: "Amherst" },
    { id: "3", slug: "sample-umass", name: "University of Massachusetts Amherst", shortName: "UMass Amherst" },
    { id: "4", slug: "sample-cornell", name: "Cornell University", shortName: "Cornell" },
  ];
  it("prefers an exact short name, full name or slug", () => {
    expect(matchCollege("mit", colleges).hit?.id).toBe("1");
    expect(matchCollege("Amherst", colleges).hit?.id).toBe("2");
    expect(matchCollege("the Cornell University", colleges).hit?.id).toBe("4");
  });
  it("takes a unique partial match and reports several", () => {
    expect(matchCollege("UMass", colleges).hit?.id).toBe("3");
    const many = matchCollege("Massachusetts", colleges);
    expect(many.hit).toBeNull();
    expect(many.options.length).toBe(2);
    expect(matchCollege("Stanford", colleges).options).toEqual([]);
  });
});

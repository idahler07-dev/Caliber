import { describe, expect, it } from "vitest";
import { renderDigest } from "@/lib/digest";

describe("renderDigest", () => {
  const base = { studentName: "Dana", timeZone: "Asia/Tashkent", colleges: [], applications: [], deadlines: [] };
  it("handles an empty week", () => {
    const r = renderDigest(base);
    expect(r.subject).toContain("Dana");
    expect(r.text).toContain("no colleges yet");
    expect(r.text).toContain("No upcoming deadlines");
  });
  it("lists colleges, application progress and deadlines in the student's time zone, and states the privacy promise", () => {
    const r = renderDigest({
      ...base,
      colleges: [{ name: "Amherst College", category: "REACH" }],
      applications: [{ college: "Amherst College", status: "IN_PROGRESS", done: 3, total: 9 }],
      deadlines: [{ title: "Regular Decision", dueAt: new Date("2027-01-01T05:00:00Z"), college: "Amherst College" }],
    });
    expect(r.text).toContain("Amherst College: in progress (3 of 9 steps done)");
    expect(r.text).toContain("Jan 1: Amherst College Regular Decision");
    expect(r.text).toContain("never includes essays or budget");
  });
});

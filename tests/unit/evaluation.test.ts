import { describe, expect, it } from "vitest";
import {
  analyzeActivity,
  buildAdmissionsRoadmap,
  checkNarrativeCohesion,
  COMMON_APP_LIMITS,
  evaluateProfile,
  type EvaluationInput,
} from "@/lib/admissions/evaluation";
import { aidFormsFor, deadlineState, roundLabel } from "@/lib/admissions/tracker";
import { en } from "@/messages/en";

const empty: EvaluationInput = {
  activities: [],
  honors: [],
  listCount: 0,
  roundsPicked: 0,
  essaysStarted: 0,
  applicationsStarted: 0,
  checklistDone: 0,
  checklistTotal: 0,
};

const strongActivity = {
  title: "Robotics Club",
  role: "Captain",
  organization: "Tashkent International School",
  description: "Led a team of 12 to build a rescue robot; placed 3rd at the national olympiad",
  hoursPerWeek: 6,
  weeksPerYear: 36,
};

const full: EvaluationInput = {
  gpaNormalized4: 4,
  curriculum: "IB",
  intendedMajor: "Computer Science",
  satTakenScore: 1580,
  satStatus: "TAKEN",
  englishTestType: "IELTS",
  activities: Array.from({ length: 10 }, (_, i) => ({ ...strongActivity, title: `Robotics project ${i + 1}` })),
  honors: Array.from({ length: 5 }, (_, i) => ({ title: `Math olympiad medal ${i + 1}`, level: "National" })),
  listCount: 10,
  roundsPicked: 10,
  essaysStarted: 4,
  applicationsStarted: 10,
  checklistDone: 40,
  checklistTotal: 40,
};

describe("evaluateProfile", () => {
  it("has four parts of 25, adding up to the total out of 100", () => {
    const e = evaluateProfile(full);
    expect(e.dimensions.map((d) => d.label)).toEqual(["Academics", "Testing", "Activities & Honors", "Application Readiness"]);
    for (const d of e.dimensions) {
      expect(d.max).toBe(25);
      expect(d.score).toBeGreaterThanOrEqual(0);
      expect(d.score).toBeLessThanOrEqual(25);
    }
    expect(e.total).toBe(e.dimensions.reduce((s, d) => s + d.score, 0));
    expect(e.max).toBe(100);
  });

  it("gives a complete, strong profile the full 100", () => {
    expect(evaluateProfile(full).total).toBe(100);
  });

  it("gives an empty profile 0, marks every part as having no data, and says what to add", () => {
    const e = evaluateProfile(empty);
    expect(e.total).toBe(0);
    expect(e.dimensions.every((d) => !d.hasData)).toBe(true);
    expect(e.dimensions.every((d) => d.tips.length > 0 && d.tips.length <= 2)).toBe(true);
  });

  it("never caps a part above 25, even with more than the expected input", () => {
    const e = evaluateProfile({ ...full, gpaNormalized4: 5.2, satTakenScore: 1600, honors: [...full.honors, ...full.honors] });
    expect(e.dimensions.every((d) => d.score <= 25)).toBe(true);
  });

  it("is deterministic and carries the not-admission-odds disclaimer", () => {
    const mid = { ...empty, gpaNormalized4: 3.4, satTakenScore: 1300, activities: [strongActivity], listCount: 4 };
    expect(evaluateProfile(mid)).toEqual(evaluateProfile(mid));
    expect(evaluateProfile(mid).disclaimer).toBe(en.brand.nonAdmissionDisclaimer);
  });

  it("credits a booked SAT a little and an English test", () => {
    const t = evaluateProfile({ ...empty, satStatus: "BOOKED", englishTestType: "TOEFL" }).dimensions.find((d) => d.id === "testing")!;
    expect(t.score).toBe(10);
  });

  it("guards NaN and Infinity numeric inputs", () => {
    const e = evaluateProfile({
      ...empty,
      gpaNormalized4: Number.NaN,
      satTakenScore: Number.POSITIVE_INFINITY,
      listCount: Number.NaN,
      roundsPicked: Number.NaN,
      checklistDone: Number.NaN,
      checklistTotal: Number.NaN,
    });
    expect(Number.isFinite(e.total)).toBe(true);
    expect(e.total).toBe(0);
    expect(e.dimensions.every((d) => Number.isFinite(d.score))).toBe(true);
  });
});

describe("analyzeActivity", () => {
  it("uses the Common App limits: position 50, organization 100, description 150", () => {
    expect(COMMON_APP_LIMITS).toEqual({ role: 50, organization: 100, description: 150 });
    const a = analyzeActivity({ title: "x", role: "r".repeat(51), organization: "o".repeat(100), description: "d".repeat(151) });
    expect(a.counts.role).toEqual({ used: 51, limit: 50, over: true });
    expect(a.counts.organization.over).toBe(false);
    expect(a.counts.description.over).toBe(true);
    expect(a.overLimit).toEqual(["role", "description"]);
    expect(a.strong).toBe(false);
    expect(a.tips[0]).toMatch(/1 characters over the Common App limit of 50/);
  });

  it("marks a description that starts with an action and shows a number as strong", () => {
    const a = analyzeActivity(strongActivity);
    expect(a.hasActionVerb).toBe(true);
    expect(a.hasNumber).toBe(true);
    expect(a.strong).toBe(true);
  });

  it("asks for an action verb and a number when they are missing", () => {
    const a = analyzeActivity({ title: "Choir", role: "Member", description: "I was in the school choir and enjoyed it" });
    expect(a.hasActionVerb).toBe(false);
    expect(a.hasNumber).toBe(false);
    expect(a.tips.join(" ")).toMatch(/Start the description/);
    expect(a.tips.join(" ")).toMatch(/Add a number/);
  });

  it("counts number words and later clauses", () => {
    const a = analyzeActivity({ title: "Tutoring", role: "Tutor", description: "Weekly sessions; taught dozens of younger students" });
    expect(a.hasActionVerb).toBe(true);
    expect(a.hasNumber).toBe(true);
  });
});

describe("checkNarrativeCohesion", () => {
  it("is too early to tell without a major or with fewer than 3 pieces", () => {
    expect(checkNarrativeCohesion({ intendedMajor: null, activities: [strongActivity], honors: [], essayTitles: [] }).cohesion).toBe("unknown");
    expect(checkNarrativeCohesion({ intendedMajor: "Physics", activities: [strongActivity], honors: [], essayTitles: [] }).cohesion).toBe("unknown");
  });

  it("finds a strong thread when most pieces point to the major", () => {
    const c = checkNarrativeCohesion({
      intendedMajor: "Computer Science",
      activities: [strongActivity, { title: "Coding club", description: "Built 3 apps" }, { title: "Football team" }],
      honors: [{ title: "National olympiad in informatics, silver" }],
      essayTitles: ["Why computer science"],
    });
    expect(c.cohesion).toBe("strong");
    expect(c.aligned).toBe(3);
    expect(c.pieces).toBe(4);
    expect(c.summary).toMatch(/^A future Computer Science student/);
    expect(c.summary.split(". ").length).toBe(1);
  });

  it("says when nothing points to the major and suggests one sustained project", () => {
    const c = checkNarrativeCohesion({
      intendedMajor: "Economics",
      activities: [{ title: "Football team" }, { title: "Basketball" }, { title: "School choir" }],
      honors: [],
      essayTitles: [],
    });
    expect(c.cohesion).toBe("thin");
    expect(c.topTheme).toBe("Sports");
    expect(c.tips.length).toBeGreaterThan(0);
  });
});

describe("buildAdmissionsRoadmap", () => {
  it("has 6 ordered stages with links, none done for a new student", () => {
    const r = buildAdmissionsRoadmap(empty);
    expect(r.stages.map((s) => s.id)).toEqual(["profile", "testing", "activities", "list", "rounds", "applications"]);
    expect(r.stages.every((s) => s.href.startsWith("/"))).toBe(true);
    expect(r.doneCount).toBe(0);
    expect(r.next?.id).toBe("profile");
  });

  it("marks every stage done for a complete profile", () => {
    const r = buildAdmissionsRoadmap(full);
    expect(r.doneCount).toBe(6);
    expect(r.next).toBeNull();
  });

  it("does not count rounds as done with an empty list", () => {
    expect(buildAdmissionsRoadmap(empty).stages.find((s) => s.id === "rounds")!.done).toBe(false);
  });
});

describe("college tracker helpers", () => {
  it("lists the aid forms a college asks for, ticked from the checklist", () => {
    const items = [
      { groupName: "Financial aid", title: "Submit the CSS Profile", done: true },
      { groupName: "Financial aid", title: "Submit the ISFAA (International Student Financial Aid Application)", done: false },
    ];
    expect(aidFormsFor(items, { isfaaAccepted: true, cssProfileRequired: true })).toEqual([
      { form: "ISFAA", done: false },
      { form: "CSS Profile", done: true },
    ]);
    expect(aidFormsFor([], null)).toEqual([]);
  });

  it("puts deadlines in the kit's states", () => {
    expect(deadlineState(null)).toBe("none");
    expect(deadlineState(-1)).toBe("passed");
    expect(deadlineState(0)).toBe("soon");
    expect(deadlineState(3)).toBe("soon");
    expect(deadlineState(4)).toBe("upcoming");
  });

  it("names rounds in plain words", () => {
    expect(roundLabel("EA")).toBe("Early Action");
    expect(roundLabel("RD", "Regular Decision (Jan 1)")).toBe("Regular Decision (Jan 1)");
    expect(roundLabel(null)).toBe("No round picked");
  });
});

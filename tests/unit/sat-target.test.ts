import { describe, expect, it } from "vitest";
import {
  computeSatTargetForCollege,
  computeStudyPace,
  type SatTargetCollegeInput,
} from "@/lib/admissions/sat-target";

const ROCHESTER: SatTargetCollegeInput = {
  id: "rochester",
  slug: "sample-rochester",
  name: "University of Rochester",
  admitRate: 0.36,
  sat25: 1370,
  sat75: 1510,
  testPolicy: "TEST_OPTIONAL",
};

const DEPAUW: SatTargetCollegeInput = {
  id: "depauw",
  slug: "sample-depauw",
  name: "DePauw University",
  admitRate: 0.56,
  sat25: 1170,
  sat75: 1360,
  testPolicy: "TEST_OPTIONAL",
};

const MIT: SatTargetCollegeInput = {
  id: "mit",
  slug: "sample-mit",
  name: "MIT",
  admitRate: 0.045,
  sat25: 1520,
  sat75: 1570,
  testPolicy: "REQUIRED",
};

describe("SAT target planner", () => {
  it("identifies score-to-list shift from Reach to Match when reaching sat25", () => {
    const res = computeSatTargetForCollege({
      college: ROCHESTER,
      currentSat: 1290,
    });
    expect(res.currentCategory).toBe("reach");
    expect(res.atSat25Category).toBe("match");
    expect(res.pointsToSat25).toBe(80);
    expect(res.recommendedTarget).toBe(1510);
    expect(res.impactNote).toContain("Reach to Match");
  });

  it("identifies shift from Match to Safety only above 50% admit rate", () => {
    const res = computeSatTargetForCollege({
      college: DEPAUW,
      currentSat: 1300,
    });
    expect(res.currentCategory).toBe("match");
    expect(res.atSat75Category).toBe("safety");
    expect(res.impactNote).toContain("Match to Safety");

    const selective = computeSatTargetForCollege({
      college: MIT,
      currentSat: 1580,
    });
    expect(selective.currentCategory).toBe("reach");
    expect(selective.impactNote).toContain("Under-15% admit rate");
  });

  it("handles test-blind colleges honestly", () => {
    const tb: SatTargetCollegeInput = {
      id: "tb",
      slug: "sample-uc-berkeley",
      name: "UC Berkeley",
      admitRate: 0.11,
      sat25: null,
      sat75: null,
      testPolicy: "TEST_BLIND",
    };
    const res = computeSatTargetForCollege({ college: tb, currentSat: 1500 });
    expect(res.recommendedTarget).toBeNull();
    expect(res.impactNote).toContain("Test-blind");
  });

  it("computes bounded realistic study pace", () => {
    const pace = computeStudyPace({
      currentSat: 1260,
      targetSat: 1460,
      weeksUntilTest: 12,
    });
    expect(pace.gapPoints).toBe(200);
    expect(pace.hoursPerWeek).toBeGreaterThanOrEqual(2);
    expect(pace.hoursPerWeek).toBeLessThanOrEqual(12);
    expect(pace.questionsPerDay).toBeGreaterThanOrEqual(10);
    expect(pace.questionsPerDay).toBeLessThanOrEqual(40);
  });
});

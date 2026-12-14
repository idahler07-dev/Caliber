import { describe, expect, it } from "vitest";
import { buildChecklist, type ChecklistInput } from "@/lib/admissions/checklist";

const base: ChecklistInput = {
  platform: "COMMON_APP",
  supplementCount: 2,
  recCount: 2,
  interviewPolicy: null,
  englishMinIelts: 7,
  englishMinToefl: 100,
  englishMinDet: null,
  englishWaiverAvailable: true,
  appFeeUsd: 75,
  feeWaiverAvailable: true,
  testPolicy: "REQUIRED",
  aid: {
    isfaaAccepted: true,
    cssProfileRequired: true,
    cssFeeWaiverAvailable: true,
    meetsFullNeedIntl: true,
    meritAidIntl: false,
  },
};

describe("buildChecklist", () => {
  it("includes platform, supplements, fee, english, SAT, recs and aid", () => {
    const titles = buildChecklist(base).map((i) => i.title);
    expect(titles).toContain("Complete the main application on Common App");
    expect(titles).toContain("Write 2 supplemental essays");
    expect(titles.some((t) => t.includes("fee waiver"))).toBe(true);
    expect(titles.some((t) => t.startsWith("English proof"))).toBe(true);
    expect(titles).toContain("Send official SAT® scores");
    expect(titles).toContain("Submit the CSS Profile");
    expect(titles.some((t) => t.includes("ISFAA"))).toBe(true);
  });

  it("mentions the 2-year English validity", () => {
    const english = buildChecklist(base).find((i) => i.title.startsWith("English"));
    expect(english?.notes).toMatch(/2 years/);
  });

  it("skips optional pieces when not applicable", () => {
    const titles = buildChecklist({
      ...base,
      supplementCount: 0,
      appFeeUsd: null,
      englishMinIelts: null,
      englishMinToefl: null,
      englishWaiverAvailable: false,
      testPolicy: "OPTIONAL",
      recCount: 0,
      aid: null,
    }).map((i) => i.title);
    expect(titles).toEqual(["Complete the main application on Common App"]);
  });

  it("falls back to a generic aid item when no known form", () => {
    const items = buildChecklist({
      ...base,
      aid: { isfaaAccepted: false, cssProfileRequired: false, cssFeeWaiverAvailable: false, meetsFullNeedIntl: false, meritAidIntl: false },
    });
    expect(items.some((i) => i.groupName === "Financial aid")).toBe(true);
  });
});

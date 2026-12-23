import { describe, expect, it } from "vitest";
import { extractCdsSectionH6 } from "@/lib/admissions/cds-h6";

describe("extractCdsSectionH6", () => {
  it("extracts full-need private college H6 counts, average, total, and policy cues", () => {
    const sample = `
      H6. Aid to Undergraduate Degree-Seeking Nonresidents
      [X] Institutional need-based scholarship or grant aid is available
      [ ] Institutional non-need-based scholarship or grant aid is available
      [ ] Institutional financial aid is not available
      Policy note: Need-blind admissions and meets 100% of demonstrated financial need; CSS Profile or ISFAA accepted.
      Number of undergraduate degree-seeking nonresidents who were awarded need-based or non-need-based aid: 542
      Average dollar amount of institutional financial aid awarded to undergraduate degree-seeking nonresidents: $61,420
      Total dollar amount of institutional financial aid awarded to undergraduate degree-seeking nonresidents: $33,289,640
    `;

    const res = extractCdsSectionH6(sample);
    expect(res.needBasedAvailable).toBe(true);
    expect(res.meritAvailable).toBe(false);
    expect(res.noneAvailable).toBe(false);
    expect(res.intlRecipientsCount).toBe(542);
    expect(res.avgIntlAwardUsd).toBe(61420);
    expect(res.totalIntlAidUsd).toBe(33289640);
    expect(res.suggestedPolicy).toBe("NEED_BLIND");
    expect(res.meetsFullNeedHint).toBe(true);
    expect(res.isfaaHint).toBe(true);
    expect(res.cssProfileHint).toBe(true);
    expect(res.warnings).toEqual([]);
  });

  it("handles schools with no institutional aid for nonresidents", () => {
    const sample = `
      H6. Institutional financial aid is not available ☑
      Number of undergraduate degree-seeking nonresidents who were awarded need-based or non-need-based aid: 0
    `;

    const res = extractCdsSectionH6(sample);
    expect(res.noneAvailable).toBe(true);
    expect(res.intlRecipientsCount).toBe(0);
    expect(res.suggestedPolicy).toBe("NONE");
  });

  it("derives average award from total and recipients when average line is absent", () => {
    const sample = `
      [X] Institutional need-based scholarship or grant aid is available
      Number of undergraduate degree-seeking nonresidents who were awarded aid: 100
      Total dollar amount of institutional financial aid awarded to undergraduate degree-seeking nonresidents: $4,500,000
    `;

    const res = extractCdsSectionH6(sample);
    expect(res.intlRecipientsCount).toBe(100);
    expect(res.avgIntlAwardUsd).toBe(45000);
    expect(res.suggestedPolicy).toBe("NEED_AWARE");
    expect(res.warnings.some((w) => w.includes("Computed average award"))).toBe(true);
  });

  it("warns cleanly on empty or unrelated input", () => {
    expect(extractCdsSectionH6("").warnings.length).toBeGreaterThan(0);
    const junk = extractCdsSectionH6("No matching aid text here.");
    expect(junk.suggestedPolicy).toBe("UNKNOWN");
    expect(junk.warnings.length).toBeGreaterThan(0);
  });

  it("handles negated need-blind, not-available checkboxes, and ignores trailing years", () => {
    const sample = `
      [X] Institutional need-based aid is not available
      Note: Admissions are never need-blind for international applicants (need-sensitive).
      Number of undergraduate nonresidents who were awarded aid in 2025
    `;
    const res = extractCdsSectionH6(sample);
    expect(res.needBasedAvailable).toBe(false);
    expect(res.intlRecipientsCount).toBeNull();
    expect(res.suggestedPolicy).toBe("NEED_AWARE");
  });
});

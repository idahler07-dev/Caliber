import { describe, expect, it } from "vitest";
import { DIFFICULTIES, officialBankEnabled, officialCodes, officialCounts } from "@/lib/sat/official";

describe("official question index", () => {
  it("has all 4125 codes across the 8 topics", () => {
    const rows = officialCounts();
    expect(rows).toHaveLength(8);
    expect(rows.reduce((n, r) => n + r.total, 0)).toBe(4125);
  });
  it("pages codes and they look like 8-char hex", () => {
    const { codes, total } = officialCodes("algebra", "EASY", 5, 0);
    expect(codes).toHaveLength(5);
    expect(total).toBeGreaterThan(5);
    for (const c of codes) expect(c).toMatch(/^[0-9a-f]{8}$/);
    expect(DIFFICULTIES).toHaveLength(3);
  });
  it("kill switch", () => {
    expect(officialBankEnabled({})).toBe(true);
    expect(officialBankEnabled({ OFFICIAL_BANK: "off" })).toBe(false);
    expect(officialBankEnabled({ OFFICIAL_BANK: " OFF " })).toBe(false);
  });
  it("clamps negative and out-of-range offsets", () => {
    const first = officialCodes("algebra", "EASY", 50, 0);
    expect(officialCodes("algebra", "EASY", 50, -200).codes).toEqual(first.codes);
    const wayPast = officialCodes("algebra", "EASY", 50, 999999);
    expect(wayPast.codes.length).toBeGreaterThan(0);
    expect(wayPast.codes.length).toBeLessThanOrEqual(50);
  });
});

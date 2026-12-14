import { describe, expect, it } from "vitest";
import { estimateYearlyGap, fourYear, formatUsd, policyGivesAid } from "@/lib/money";
import { hashToken, looksLikeToken, newToken } from "@/lib/tokens";

describe("estimateYearlyGap", () => {
  it("subtracts average aid and budget, never below zero", () => {
    expect(estimateYearlyGap({ costOfAttendance: 80000, avgIntlAwardUsd: 40000, givesIntlAid: true }, 15000)).toEqual({ gap: 25000, basis: "with-aid" });
    expect(estimateYearlyGap({ costOfAttendance: 50000, avgIntlAwardUsd: 40000, givesIntlAid: true }, 30000)).toEqual({ gap: 0, basis: "with-aid" });
  });
  it("counts no aid when the college gives none or the award is unknown", () => {
    expect(estimateYearlyGap({ costOfAttendance: 60000, avgIntlAwardUsd: 40000, givesIntlAid: false }, 10000)).toEqual({ gap: 50000, basis: "no-aid" });
    expect(estimateYearlyGap({ costOfAttendance: 60000, avgIntlAwardUsd: null, givesIntlAid: true }, 0)).toEqual({ gap: 60000, basis: "no-aid" });
  });
  it("is unknown without a cost, and ignores a negative budget", () => {
    expect(estimateYearlyGap({ costOfAttendance: null, avgIntlAwardUsd: 1, givesIntlAid: true }, 5).gap).toBeNull();
    expect(estimateYearlyGap({ costOfAttendance: 1000, avgIntlAwardUsd: null, givesIntlAid: false }, -500).gap).toBe(1000);
  });
  it("formats and multiplies", () => {
    expect(fourYear(25000)).toBe(100000);
    expect(formatUsd(1234567)).toBe("$1,234,567");
    expect(policyGivesAid("NEED_BLIND")).toBe(true);
    expect(policyGivesAid("NONE")).toBe(false);
    expect(policyGivesAid("UNKNOWN")).toBe(false);
  });
});

describe("parent tokens", () => {
  it("are 43 url-safe chars, unique, and hashed one-way", () => {
    const a = newToken(), b = newToken();
    expect(a).not.toBe(b);
    expect(looksLikeToken(a)).toBe(true);
    expect(hashToken(a)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(a)).not.toContain(a);
    expect(looksLikeToken("short")).toBe(false);
    expect(looksLikeToken("../../etc/passwd" + "x".repeat(30))).toBe(false);
  });
});

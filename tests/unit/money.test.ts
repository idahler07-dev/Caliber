import { describe, expect, it } from "vitest";
import { bandForUsd, parseUsd } from "@/lib/budget";
import {
  eligibleIntlAward,
  estimateYearlyGap,
  fourYear,
  formatUsd,
  intlCostOfAttendance,
  policyGivesAid,
} from "@/lib/money";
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
  it("guards NaN inputs and formats/multiplies", () => {
    expect(estimateYearlyGap({ costOfAttendance: 60000, avgIntlAwardUsd: Number.NaN, givesIntlAid: true }, Number.NaN)).toEqual({ gap: 60000, basis: "no-aid" });
    expect(estimateYearlyGap({ costOfAttendance: Number.NaN, avgIntlAwardUsd: 10000, givesIntlAid: true }, 10000)).toEqual({ gap: null, basis: "unknown" });
    expect(fourYear(25000)).toBe(100000);
    expect(formatUsd(1234567)).toBe("$1,234,567");
    expect(policyGivesAid("NEED_BLIND")).toBe(true);
    expect(policyGivesAid("NONE")).toBe(false);
    expect(policyGivesAid("UNKNOWN")).toBe(false);
  });
});

describe("intlCostOfAttendance and eligibleIntlAward", () => {
  it("adds out-of-state tuition differential for public colleges", () => {
    expect(
      intlCostOfAttendance({
        control: "PUBLIC",
        costOfAttendance: 35000,
        tuitionInState: 15000,
        tuitionOutOfState: 45000,
      }),
    ).toBe(65000);
  });

  it("uses tuitionOutOfState + room/board + books when in-state tuition is missing and out-of-state > COA", () => {
    expect(
      intlCostOfAttendance({
        control: "PUBLIC",
        costOfAttendance: 30000,
        tuitionInState: null,
        tuitionOutOfState: 42000,
        roomBoardOnCampus: 16000,
        booksSupplies: 1200,
      }),
    ).toBe(59200);
  });

  it("returns eligible awards for aid policies or meritAidIntl, null otherwise", () => {
    expect(eligibleIntlAward({ intlAidPolicy: "NEED_AWARE", meritAidIntl: false, avgIntlAwardUsd: 50000 })).toBe(50000);
    expect(eligibleIntlAward({ intlAidPolicy: "NONE", meritAidIntl: true, avgIntlAwardUsd: 20000 })).toBe(20000);
    expect(eligibleIntlAward({ intlAidPolicy: "NONE", meritAidIntl: false, avgIntlAwardUsd: 20000 })).toBeNull();
    expect(eligibleIntlAward({ intlAidPolicy: "UNKNOWN", meritAidIntl: false, avgIntlAwardUsd: 20000 })).toBeNull();
    expect(eligibleIntlAward({ intlAidPolicy: "NEED_BLIND", meritAidIntl: false, avgIntlAwardUsd: -500 })).toBeNull();
  });

  it("keeps Money and Fit consistent for NONE + meritAidIntl", () => {
    const gap = estimateYearlyGap(
      {
        control: "PUBLIC",
        costOfAttendance: 35000,
        tuitionInState: 15000,
        tuitionOutOfState: 45000,
        avgIntlAwardUsd: 20000,
        givesIntlAid: false,
        intlAidPolicy: "NONE",
        meritAidIntl: true,
      },
      10000,
    );
    expect(gap).toEqual({ gap: 35000, basis: "with-aid" });
  });
});

describe("budget parsing and banding", () => {
  it("parses valid USD amounts and rejects negatives or malformed text", () => {
    expect(parseUsd("$20,000")).toBe(20000);
    expect(parseUsd("0")).toBe(0);
    expect(parseUsd("15000.60")).toBe(15001);
    expect(parseUsd("-5000")).toBeNull();
    expect(parseUsd("20k")).toBeNull();
    expect(parseUsd("1.2.3")).toBeNull();
    expect(parseUsd("")).toBeNull();
  });

  it("rejects NaN and negative values in bandForUsd", () => {
    expect(bandForUsd(Number.NaN)).toBeNull();
    expect(bandForUsd(-100)).toBeNull();
    expect(bandForUsd(0)).toBe("UNDER_10K");
    expect(bandForUsd(15000)).toBe("BAND_10K_20K");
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

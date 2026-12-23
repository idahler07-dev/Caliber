import { describe, expect, it } from "vitest";
import { evaluateEnglishValidity } from "@/lib/admissions/english-expiry";

describe("evaluateEnglishValidity", () => {
  const now = new Date("2026-10-01T00:00:00Z");

  it("handles NONE and WAIVER states", () => {
    expect(evaluateEnglishValidity({ testType: "NONE", now }).status).toBe("NONE");
    expect(evaluateEnglishValidity({ testType: "WAIVER", now }).status).toBe("WAIVED");
  });

  it("asks for a test date when missing on a scored test", () => {
    expect(
      evaluateEnglishValidity({ testType: "IELTS", testDate: null, now }).status,
    ).toBe("DATE_MISSING");
  });

  it("marks tests older than 2 years as EXPIRED", () => {
    const res = evaluateEnglishValidity({
      testType: "TOEFL",
      testDate: "2024-09-15T00:00:00Z",
      now,
    });
    expect(res.status).toBe("EXPIRED");
    expect(res.expiresAt?.toISOString().slice(0, 10)).toBe("2026-09-15");
  });

  it("flags tests expiring within 90 days as EXPIRING_SOON", () => {
    const res = evaluateEnglishValidity({
      testType: "DUOLINGO",
      testDate: "2024-11-15T00:00:00Z",
      now,
    });
    expect(res.status).toBe("EXPIRING_SOON");
  });

  it("marks tests with >90 days left as VALID and checks targetDate", () => {
    const validNow = evaluateEnglishValidity({
      testType: "IELTS",
      testDate: "2025-05-01T00:00:00Z",
      now,
    });
    expect(validNow.status).toBe("VALID");

    const expiredByRd = evaluateEnglishValidity({
      testType: "IELTS",
      testDate: "2024-11-15T00:00:00Z",
      targetDate: "2027-01-01T00:00:00Z",
      now,
    });
    expect(expiredByRd.status).toBe("EXPIRED");
  });

  it("rejects impossible calendar dates like 2026-02-31", () => {
    expect(
      evaluateEnglishValidity({
        testType: "IELTS",
        testDate: "2026-02-31",
        now,
      }).status,
    ).toBe("DATE_MISSING");
  });
});

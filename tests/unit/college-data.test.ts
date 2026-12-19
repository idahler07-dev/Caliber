import { describe, expect, it } from "vitest";
import {
  collegeColumns,
  isDefaultImport,
  loadCollegeRecords,
} from "@/lib/admissions/college-data";

describe("committed college data (data/colleges)", () => {
  const records = loadCollegeRecords();

  it("validates every record against the schema", () => {
    expect(records.length).toBeGreaterThan(6000);
  });

  it("has unique Scorecard IDs and slugs", () => {
    expect(new Set(records.map((r) => r.scorecardId)).size).toBe(records.length);
    expect(new Set(records.map((r) => r.slug)).size).toBe(records.length);
  });

  it("imports degree-granting open colleges by default", () => {
    const defaults = records.filter(isDefaultImport);
    expect(defaults.length).toBeGreaterThan(3500);
    expect(defaults.every((r) => r.currentlyOperating)).toBe(true);
  });

  it("maps a known college to database columns", () => {
    const mit = records.find((r) => r.scorecardId === 166683);
    expect(mit).toBeDefined();
    const cols = collegeColumns(mit!);
    expect(cols.control).toBe("PRIVATE");
    expect(cols.forProfit).toBe(false);
    expect(cols.state).toBe("MA");
    expect(cols.sat25).toBeGreaterThanOrEqual(1400);
    expect(cols.rentOneBedMonthly).toBeGreaterThan(0);
  });
});

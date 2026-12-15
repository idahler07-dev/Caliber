import { describe, expect, it } from "vitest";
import {
  DET_ROWS,
  TOEFL_BANDS,
  checkMinimum,
  convertEnglishScore,
  detCefr,
  ieltsCefr,
  isValidEnglishScore,
  legacyRangeForBand,
  toeflBandFromLegacy,
} from "@/lib/admissions/english-converter";

const value = (r: ReturnType<typeof convertEnglishScore>, test: string) => r?.equivalents.find((e) => e.test === test)?.value;

describe("tables", () => {
  it("TOEFL bands run 6 down to 1 with rising minimums (ETS 2026)", () => {
    expect(TOEFL_BANDS.map((b) => b.band)).toEqual([6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1]);
    for (let i = 1; i < TOEFL_BANDS.length; i++) expect(TOEFL_BANDS[i].min).toBeLessThan(TOEFL_BANDS[i - 1].min);
  });
  it("DET rows are in steps of 5 and their TOEFL ranges never go up as DET goes down", () => {
    for (let i = 1; i < DET_ROWS.length; i++) {
      expect(DET_ROWS[i - 1].det - DET_ROWS[i].det).toBe(5);
      expect(DET_ROWS[i].toefl[1]).toBeLessThanOrEqual(DET_ROWS[i - 1].toefl[1]);
    }
  });
  it("legacy ranges cover 0 to 120 with no gaps", () => {
    let expectNext = 0;
    for (const b of [...TOEFL_BANDS].reverse()) {
      const [lo, hi] = legacyRangeForBand(b.band);
      expect(lo).toBe(expectNext);
      expectNext = hi + 1;
    }
    expect(expectNext).toBe(121);
  });
});

describe("validation", () => {
  it("checks range and step for each test", () => {
    expect(isValidEnglishScore("IELTS", 7)).toBe(true);
    expect(isValidEnglishScore("IELTS", 7.25)).toBe(false);
    expect(isValidEnglishScore("IELTS", 9.5)).toBe(false);
    expect(isValidEnglishScore("DET", 125)).toBe(true);
    expect(isValidEnglishScore("DET", 123)).toBe(false);
    expect(isValidEnglishScore("TOEFL_LEGACY", 101)).toBe(true);
    expect(isValidEnglishScore("TOEFL_LEGACY", 121)).toBe(false);
    expect(isValidEnglishScore("TOEFL_BAND", 4.5)).toBe(true);
    expect(isValidEnglishScore("TOEFL_BAND", 0.5)).toBe(false);
    expect(convertEnglishScore("DET", 123)).toBeNull();
  });
});

describe("CEFR", () => {
  it("follows each test maker's own alignment", () => {
    expect(ieltsCefr(9)).toBe("C2");
    expect(ieltsCefr(7)).toBe("C1");
    expect(ieltsCefr(6.5)).toBe("B2");
    expect(ieltsCefr(4)).toBe("B1");
    expect(ieltsCefr(3.5)).toBe("A2 or below");
    expect(detCefr(160)).toBe("C2");
    expect(detCefr(130)).toBe("C1");
    expect(detCefr(125)).toBe("B2");
    expect(detCefr(60)).toBe("B1");
    expect(convertEnglishScore("TOEFL_LEGACY", 100)?.cefr.value).toBe("C1");
    expect(convertEnglishScore("TOEFL_BAND", 4)?.cefr.value).toBe("B2");
  });
});

describe("conversions both ways", () => {
  it("IELTS 7.0", () => {
    const r = convertEnglishScore("IELTS", 7);
    expect(value(r, "TOEFL_BAND")).toBe("5");
    expect(value(r, "TOEFL_LEGACY")).toBe("95–106");
    expect(value(r, "DET")).toBe("135–140");
  });
  it("IELTS 8.5 and 9 sit at DET 160 and TOEFL band 6", () => {
    expect(value(convertEnglishScore("IELTS", 9), "DET")).toBe("160");
    expect(value(convertEnglishScore("IELTS", 8.5), "DET")).toBe("160");
    expect(value(convertEnglishScore("IELTS", 8.5), "TOEFL_BAND")).toBe("6");
  });
  it("TOEFL band back to IELTS, including a band with no IELTS row", () => {
    expect(value(convertEnglishScore("TOEFL_BAND", 6), "IELTS")).toBe("8.0–9.0");
    expect(value(convertEnglishScore("TOEFL_BAND", 5), "IELTS")).toBe("7.0");
    expect(value(convertEnglishScore("TOEFL_BAND", 3), "IELTS")).toBe("5.0–5.5");
    expect(value(convertEnglishScore("TOEFL_BAND", 1), "IELTS")).toBe("Below 4.0");
  });
  it("TOEFL 0–120 to band and DET", () => {
    expect(toeflBandFromLegacy(100)).toBe(5);
    expect(toeflBandFromLegacy(94)).toBe(4.5);
    const r = convertEnglishScore("TOEFL_LEGACY", 100);
    expect(value(r, "TOEFL_BAND")).toBe("5");
    expect(value(r, "DET")).toBe("130");
    expect(value(r, "IELTS")).toBe("7.0");
  });
  it("DET to the others", () => {
    const r = convertEnglishScore("DET", 125);
    expect(value(r, "TOEFL_LEGACY")).toBe("93–97");
    expect(value(r, "TOEFL_BAND")).toBe("4.5–5");
    expect(value(r, "IELTS")).toBe("6.5");
    expect(value(convertEnglishScore("DET", 160), "IELTS")).toBe("8.5–9.0");
    expect(value(convertEnglishScore("DET", 40), "IELTS")).toBe("Below 4.0");
  });
  it("round trip: DET 135 → TOEFL 104–108 → DET range includes 135", () => {
    expect(value(convertEnglishScore("TOEFL_LEGACY", 104), "DET")).toBe("135");
  });
});

describe("college minimums", () => {
  const mins = { ielts: 7, toefl: 100, det: 130 };
  it("compares like with like", () => {
    expect(checkMinimum("IELTS", 7, mins)).toBe("meets");
    expect(checkMinimum("IELTS", 6.5, mins)).toBe("below");
    expect(checkMinimum("DET", 125, mins)).toBe("below");
    expect(checkMinimum("TOEFL_LEGACY", 100, mins)).toBe("meets");
    expect(checkMinimum("TOEFL_BAND", 5.5, mins)).toBe("meets");
    expect(checkMinimum("TOEFL_BAND", 5, mins)).toBe("unclear");
    expect(checkMinimum("TOEFL_BAND", 4.5, mins)).toBe("below");
    expect(checkMinimum("DET", 140, { ielts: 7, toefl: 100, det: null })).toBe("none");
  });
});

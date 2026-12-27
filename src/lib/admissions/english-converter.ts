/**
 * English test score converter (issue #57): TOEFL iBT, IELTS, Duolingo English
 * Test (DET) and CEFR. Every number comes from the test makers' own published
 * comparisons, and each conversion says which one it used:
 *
 * - ETS, "TOEFL iBT score scale update" (2026): the 1 to 6 bands, their CEFR
 *   levels and the lowest 0 to 120 total in each band. Tests taken from
 *   January 21, 2026 report the 1 to 6 band.
 * - ETS, TOEFL iBT and IELTS comparison for 1 to 6 bands (research report RR-25-02).
 * - IELTS, alignment of band scores with the CEFR (8.5+ C2, 7+ C1, 5.5+ B2, 4+ B1).
 * - Duolingo English Test, score concordance with TOEFL iBT (0 to 120) and IELTS
 *   (2022 table, confirmed by the 2024 study), and its CEFR alignment.
 *
 * Comparisons are a guide. Each college sets its own minimums and decides which
 * tests it takes.
 */

export type EnglishTest = "TOEFL_BAND" | "TOEFL_LEGACY" | "IELTS" | "DET";

export const ENGLISH_TESTS: {
  id: EnglishTest;
  label: string;
  short: string;
  min: number;
  max: number;
  step: number;
  example: string;
}[] = [
  { id: "TOEFL_BAND", label: "TOEFL iBT band", short: "TOEFL iBT band", min: 1, max: 6, step: 0.5, example: "4.5" },
  { id: "TOEFL_LEGACY", label: "TOEFL iBT total", short: "TOEFL iBT 0–120", min: 0, max: 120, step: 1, example: "100" },
  { id: "IELTS", label: "IELTS Academic", short: "IELTS", min: 0, max: 9, step: 0.5, example: "7" },
  { id: "DET", label: "Duolingo English Test", short: "Duolingo", min: 10, max: 160, step: 5, example: "125" },
];

export const SOURCES = {
  etsBands: "ETS, TOEFL iBT score scale update (2026)",
  etsIelts: "ETS, TOEFL iBT and IELTS comparison (2026)",
  ielts: "IELTS, band scores and the CEFR",
  det: "Duolingo English Test concordance (2022, confirmed 2024)",
  detCefr: "Duolingo English Test CEFR alignment",
} as const;

/** ETS 2026: band, CEFR level, lowest 0 to 120 total in the band. */
export const TOEFL_BANDS: { band: number; cefr: string; min: number }[] = [
  { band: 6, cefr: "C2", min: 114 },
  { band: 5.5, cefr: "C1", min: 107 },
  { band: 5, cefr: "C1", min: 95 },
  { band: 4.5, cefr: "B2", min: 86 },
  { band: 4, cefr: "B2", min: 72 },
  { band: 3.5, cefr: "B1", min: 58 },
  { band: 3, cefr: "B1", min: 44 },
  { band: 2.5, cefr: "A2", min: 34 },
  { band: 2, cefr: "A2", min: 24 },
  { band: 1.5, cefr: "A1", min: 12 },
  { band: 1, cefr: "A1", min: 0 },
];

/** ETS 2026: IELTS overall band to TOEFL iBT total band. */
export const IELTS_TO_TOEFL_BAND: [number, number][] = [
  [9, 6],
  [8.5, 6],
  [8, 6],
  [7.5, 5.5],
  [7, 5],
  [6.5, 4.5],
  [6, 4],
  [5.5, 3.5],
  [5, 2.5],
  [4.5, 2],
  [4, 1.5],
];

/**
 * Duolingo: DET score, TOEFL iBT 0 to 120 range, IELTS band (IELTS column from
 * Duolingo's IELTS table: 7 = 130–135, 7.5 = 140–145). Duolingo groups DET 55
 * and 60 in the same 17–23 TOEFL / 4.0 IELTS concordance band, while its CEFR
 * alignment places 60 at B1 and 55 at A2 or below. Below 55 the table gives
 * TOEFL 16 or less and IELTS under 4.
 */
export const DET_ROWS: { det: number; toefl: [number, number]; ielts: number }[] = [
  { det: 160, toefl: [120, 120], ielts: 8.5 },
  { det: 155, toefl: [119, 119], ielts: 8 },
  { det: 150, toefl: [117, 118], ielts: 8 },
  { det: 145, toefl: [113, 116], ielts: 7.5 },
  { det: 140, toefl: [109, 112], ielts: 7.5 },
  { det: 135, toefl: [104, 108], ielts: 7 },
  { det: 130, toefl: [98, 103], ielts: 7 },
  { det: 125, toefl: [93, 97], ielts: 6.5 },
  { det: 120, toefl: [87, 92], ielts: 6.5 },
  { det: 115, toefl: [82, 86], ielts: 6 },
  { det: 110, toefl: [76, 81], ielts: 6 },
  { det: 105, toefl: [70, 75], ielts: 6 },
  { det: 100, toefl: [65, 69], ielts: 5.5 },
  { det: 95, toefl: [59, 64], ielts: 5.5 },
  { det: 90, toefl: [53, 58], ielts: 5 },
  { det: 85, toefl: [47, 52], ielts: 5 },
  { det: 80, toefl: [41, 46], ielts: 5 },
  { det: 75, toefl: [35, 40], ielts: 4.5 },
  { det: 70, toefl: [30, 34], ielts: 4.5 },
  { det: 65, toefl: [24, 29], ielts: 4.5 },
  // Both 60 (CEFR B1) and 55 (CEFR A2 or below) fall inside Duolingo's 17–23 / IELTS 4.0 band.
  { det: 60, toefl: [17, 23], ielts: 4 },
  { det: 55, toefl: [17, 23], ielts: 4 },
];

export type Equivalent = { test: EnglishTest | "CEFR"; label: string; value: string; source: string };
export type EnglishConversion = { test: EnglishTest; score: number; cefr: Equivalent; equivalents: Equivalent[] };

const fmtBand = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const fmtToeflBand = (n: number) => String(n);
const range = (lo: number, hi: number, f: (n: number) => string = String) => (lo === hi ? f(lo) : `${f(lo)}–${f(hi)}`);

export function isValidEnglishScore(test: EnglishTest, score: number): boolean {
  const t = ENGLISH_TESTS.find((x) => x.id === test);
  if (!t || !Number.isFinite(score) || score < t.min || score > t.max) return false;
  const steps = (score - t.min) / t.step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

export function ieltsCefr(band: number): string {
  if (band >= 8.5) return "C2";
  if (band >= 7) return "C1";
  if (band >= 5.5) return "B2";
  if (band >= 4) return "B1";
  return "A2 or below";
}

export function detCefr(det: number): string {
  if (det >= 155) return "C2";
  if (det >= 130) return "C1";
  if (det >= 100) return "B2";
  if (det >= 60) return "B1";
  return "A2 or below";
}

/** The TOEFL band a 0 to 120 total falls in. */
export function toeflBandFromLegacy(total: number): number {
  return (TOEFL_BANDS.find((b) => total >= b.min) ?? TOEFL_BANDS[TOEFL_BANDS.length - 1]).band;
}

/** The 0 to 120 totals inside a band. */
export function legacyRangeForBand(band: number): [number, number] {
  const i = TOEFL_BANDS.findIndex((b) => b.band === band);
  if (i < 0) return [0, 0];
  const hi = i === 0 ? 120 : TOEFL_BANDS[i - 1].min - 1;
  return [TOEFL_BANDS[i].min, hi];
}

/** IELTS bands ETS places at this TOEFL band; between two rows when no IELTS row lands on it. */
function ieltsForToeflBand(band: number): string {
  const exact = IELTS_TO_TOEFL_BAND.filter(([, b]) => b === band).map(([i]) => i);
  if (exact.length) return range(Math.min(...exact), Math.max(...exact), fmtBand);
  const below = IELTS_TO_TOEFL_BAND.filter(([, b]) => b < band).map(([i]) => i);
  const above = IELTS_TO_TOEFL_BAND.filter(([, b]) => b > band).map(([i]) => i);
  if (!below.length) return `Below ${fmtBand(Math.min(...above))}`;
  return `${fmtBand(Math.max(...below))}–${fmtBand(Math.min(...above))}`;
}

/** DET scores whose TOEFL range overlaps lo..hi. */
function detForLegacyRange(lo: number, hi: number): string {
  if (hi <= 16) return "50 or below";
  const rows = DET_ROWS.filter((r) => r.toefl[0] <= hi && r.toefl[1] >= lo).map((r) => r.det);
  if (!rows.length) return "50 or below";
  return lo <= 16 ? `${Math.max(...rows)} or below` : range(Math.min(...rows), Math.max(...rows));
}

function toeflBandsForLegacyRange(lo: number, hi: number): string {
  const a = toeflBandFromLegacy(lo);
  const b = toeflBandFromLegacy(hi);
  return range(a, b, fmtToeflBand);
}

export function convertEnglishScore(test: EnglishTest, score: number): EnglishConversion | null {
  if (!isValidEnglishScore(test, score)) return null;
  const eq: Equivalent[] = [];

  if (test === "IELTS") {
    const row = IELTS_TO_TOEFL_BAND.find(([i]) => i === score);
    const band = row?.[1] ?? null;
    eq.push({
      test: "TOEFL_BAND",
      label: "TOEFL iBT band",
      value: band != null ? fmtToeflBand(band) : "Below 1.5",
      source: SOURCES.etsIelts,
    });
    if (band != null) {
      const [lo, hi] = legacyRangeForBand(band);
      eq.push({ test: "TOEFL_LEGACY", label: "TOEFL iBT 0–120", value: range(lo, hi), source: SOURCES.etsBands });
    } else {
      eq.push({ test: "TOEFL_LEGACY", label: "TOEFL iBT 0–120", value: "Below 12", source: SOURCES.etsBands });
    }
    const dets = DET_ROWS.filter((r) => r.ielts === score || (score >= 8.5 && r.det === 160)).map((r) => r.det);
    eq.push({
      test: "DET",
      label: "Duolingo English Test",
      value: score < 4 ? "50 or below" : dets.length ? range(Math.min(...dets), Math.max(...dets)) : "Not verified",
      source: SOURCES.det,
    });
    return { test, score, cefr: { test: "CEFR", label: "CEFR level", value: ieltsCefr(score), source: SOURCES.ielts }, equivalents: eq };
  }

  if (test === "TOEFL_BAND" || test === "TOEFL_LEGACY") {
    const band = test === "TOEFL_BAND" ? score : toeflBandFromLegacy(score);
    const [lo, hi] = test === "TOEFL_BAND" ? legacyRangeForBand(band) : [score, score];
    if (test === "TOEFL_BAND") {
      eq.push({ test: "TOEFL_LEGACY", label: "TOEFL iBT 0–120", value: range(lo, hi), source: SOURCES.etsBands });
    } else {
      eq.push({ test: "TOEFL_BAND", label: "TOEFL iBT band", value: fmtToeflBand(band), source: SOURCES.etsBands });
    }
    eq.push({ test: "IELTS", label: "IELTS", value: ieltsForToeflBand(band), source: SOURCES.etsIelts });
    eq.push({ test: "DET", label: "Duolingo English Test", value: detForLegacyRange(lo, hi), source: SOURCES.det });
    const cefr = TOEFL_BANDS.find((b) => b.band === band)?.cefr ?? "A1";
    return { test, score, cefr: { test: "CEFR", label: "CEFR level", value: cefr, source: SOURCES.etsBands }, equivalents: eq };
  }

  // DET
  const row = DET_ROWS.find((r) => r.det === score);
  if (row) {
    eq.push({ test: "TOEFL_LEGACY", label: "TOEFL iBT 0–120", value: range(row.toefl[0], row.toefl[1]), source: SOURCES.det });
    eq.push({ test: "TOEFL_BAND", label: "TOEFL iBT band", value: toeflBandsForLegacyRange(row.toefl[0], row.toefl[1]), source: SOURCES.etsBands });
    eq.push({ test: "IELTS", label: "IELTS", value: score === 160 ? "8.5–9.0" : fmtBand(row.ielts), source: SOURCES.det });
  } else {
    eq.push({ test: "TOEFL_LEGACY", label: "TOEFL iBT 0–120", value: "16 or below", source: SOURCES.det });
    eq.push({ test: "TOEFL_BAND", label: "TOEFL iBT band", value: "1–1.5", source: SOURCES.etsBands });
    eq.push({ test: "IELTS", label: "IELTS", value: "Below 4.0", source: SOURCES.det });
  }
  return { test, score, cefr: { test: "CEFR", label: "CEFR level", value: detCefr(score), source: SOURCES.detCefr }, equivalents: eq };
}

export type MinimumCheck = "meets" | "below" | "unclear" | "none";

/**
 * Compares a score with a college's published minimums (0 to 120 for TOEFL).
 * Only compares like with like; a TOEFL band is checked through its 0 to 120
 * range and is "unclear" when the minimum falls inside that range.
 */
export function checkMinimum(
  test: EnglishTest,
  score: number,
  mins: { ielts: number | null; toefl: number | null; det: number | null },
): MinimumCheck {
  if (!isValidEnglishScore(test, score)) return "none";
  if (test === "IELTS") return mins.ielts == null ? "none" : score >= mins.ielts ? "meets" : "below";
  if (test === "DET") return mins.det == null ? "none" : score >= mins.det ? "meets" : "below";
  if (mins.toefl == null) return "none";
  if (test === "TOEFL_LEGACY") return score >= mins.toefl ? "meets" : "below";
  const [lo, hi] = legacyRangeForBand(score);
  if (lo >= mins.toefl) return "meets";
  if (hi < mins.toefl) return "below";
  return "unclear";
}

/** Aggregates are shown only when enough students reported, so nobody can be singled out. */
export const MIN_REPORTS = 5;

export function summarizeAid(awards: number[]): { count: number; shown: boolean; median: number | null; min: number | null; max: number | null } {
  const clean = awards.filter((x) => typeof x === "number" && Number.isFinite(x) && x >= 0);
  const count = clean.length;
  if (count < MIN_REPORTS) return { count, shown: false, median: null, min: null, max: null };
  const a = [...clean].sort((x, y) => x - y);
  const mid = Math.floor(a.length / 2);
  const median = a.length % 2 ? a[mid] : Math.round((a[mid - 1] + a[mid]) / 2);
  // Range trims the extremes (at least 1 / 10% each side) so one outlier cannot identify a student.
  const trim = Math.max(1, Math.floor(a.length * 0.1));
  return { count, shown: true, median, min: a[trim], max: a[a.length - 1 - trim] };
}

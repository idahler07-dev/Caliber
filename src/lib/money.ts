/** Rough yearly gap estimate. Average awards are not a student's award; the UI says so. */
export type CostInput = {
  costOfAttendance: number | null;
  avgIntlAwardUsd: number | null;
  /** True when the college gives international students need-based aid at all. */
  givesIntlAid: boolean;
};

export function estimateYearlyGap(
  c: CostInput,
  budgetUsd: number,
): { gap: number | null; basis: "with-aid" | "no-aid" | "unknown" } {
  if (c.costOfAttendance == null) return { gap: null, basis: "unknown" };
  const aid = c.givesIntlAid && c.avgIntlAwardUsd != null ? c.avgIntlAwardUsd : 0;
  const gap = Math.max(0, c.costOfAttendance - aid - Math.max(0, budgetUsd));
  return { gap, basis: aid > 0 ? "with-aid" : "no-aid" };
}

export function fourYear(yearly: number): number {
  return yearly * 4;
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

/** Aid policies where international students can receive need-based aid. */
export function policyGivesAid(policy: string): boolean {
  return policy === "NEED_BLIND" || policy === "NEED_AWARE" || policy === "LIMITED";
}

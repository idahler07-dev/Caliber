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

/** One college's yearly numbers for the comparison: the list price, the average aid it gives, and the rest. */
export type YearlyCost = { cost: number | null; aid: number; pay: number | null };

export function yearlyCost(c: CostInput): YearlyCost {
  const cost = c.costOfAttendance != null && c.costOfAttendance > 0 ? c.costOfAttendance : null;
  const aid = cost != null && c.givesIntlAid && c.avgIntlAwardUsd ? Math.min(cost, Math.max(0, c.avgIntlAwardUsd)) : 0;
  return { cost, aid, pay: cost != null ? cost - aid : null };
}

export type MoneySort = "list" | "pay" | "aid";

/** Sorts a copy. Colleges with no published cost always go last; ties keep list order. */
export function sortByMoney<T extends CostInput>(rows: T[], sort: MoneySort): T[] {
  if (sort === "list") return [...rows];
  const key = (r: T) => {
    const y = yearlyCost(r);
    if (y.cost == null) return Number.POSITIVE_INFINITY;
    return sort === "pay" ? (y.pay ?? 0) : -y.aid;
  };
  return rows.map((r, i) => ({ r, i, k: key(r) })).sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.r);
}

/** Shared scale for the cost bars: the most expensive college (or the budget, if higher) is 100%. */
export function moneyScale(rows: CostInput[], budgetUsd: number | null): number {
  const top = Math.max(0, ...rows.map((r) => yearlyCost(r).cost ?? 0), budgetUsd ?? 0);
  return top > 0 ? top : 1;
}

export function pct(n: number, scale: number): number {
  return Math.max(0, Math.min(100, (n / scale) * 100));
}

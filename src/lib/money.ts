/** Inputs needed to estimate an international student's full out-of-state cost of attendance. */
export type IntlCostInput = {
  control?: string | null;
  costOfAttendance: number | null;
  tuitionInState?: number | null;
  tuitionOutOfState?: number | null;
  tuition?: number | null;
  roomBoardOnCampus?: number | null;
  booksSupplies?: number | null;
};

function finiteNonNeg(n: number | null | undefined): number | null {
  return typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : null;
}

/**
 * Estimated yearly cost of attendance for an international (non-resident) student.
 * Scorecard's COSTT4_A uses in-state tuition for public colleges, so we adjust by
 * the out-of-state tuition differential when available and never return less than
 * tuitionOutOfState.
 */
export function intlCostOfAttendance(c: IntlCostInput): number | null {
  const coa = finiteNonNeg(c.costOfAttendance);
  const outTuition = finiteNonNeg(c.tuitionOutOfState ?? c.tuition);
  const inTuition = finiteNonNeg(c.tuitionInState);
  const isPublicOrHigherOut =
    c.control === "PUBLIC" ||
    (outTuition !== null && inTuition !== null && outTuition > inTuition);

  if (isPublicOrHigherOut) {
    let result: number | null = coa;
    if (inTuition !== null && outTuition !== null && coa !== null) {
      result = coa + Math.max(0, outTuition - inTuition);
    } else if (
      outTuition !== null &&
      (coa === null || (inTuition === null && outTuition > coa))
    ) {
      result =
        outTuition +
        (finiteNonNeg(c.roomBoardOnCampus) ?? 0) +
        (finiteNonNeg(c.booksSupplies) ?? 0);
    }
    if (result !== null && outTuition !== null && result < outTuition) {
      return outTuition;
    }
    return result;
  }

  return coa;
}

/**
 * Average international award usable in estimates: only returned when the college
 * offers need-based aid to internationals or explicitly offers merit aid to
 * internationals (keeps Money & Aid and Fit consistent on NONE + meritAidIntl).
 */
export function eligibleIntlAward(c: {
  intlAidPolicy?: string | null;
  meritAidIntl?: boolean | null;
  avgIntlAwardUsd?: number | null;
}): number | null {
  const eligible =
    policyGivesAid(c.intlAidPolicy ?? "") || c.meritAidIntl === true;
  if (!eligible) return null;
  const award = finiteNonNeg(c.avgIntlAwardUsd);
  return award !== null ? Math.max(0, award) : null;
}

/** Rough yearly gap estimate. Average awards are not a student's award; the UI says so. */
export type CostInput = {
  control?: string | null;
  costOfAttendance: number | null;
  tuitionInState?: number | null;
  tuitionOutOfState?: number | null;
  tuition?: number | null;
  roomBoardOnCampus?: number | null;
  booksSupplies?: number | null;
  avgIntlAwardUsd: number | null;
  /** True when the college gives international students need-based or eligible merit aid. */
  givesIntlAid: boolean;
  intlAidPolicy?: string | null;
  meritAidIntl?: boolean | null;
};

function resolvedAid(c: CostInput): number {
  if (c.intlAidPolicy !== undefined || c.meritAidIntl === true) {
    return eligibleIntlAward(c) ?? 0;
  }
  const raw = c.givesIntlAid ? finiteNonNeg(c.avgIntlAwardUsd) : null;
  return raw ?? 0;
}

export function estimateYearlyGap(
  c: CostInput,
  budgetUsd: number,
): { gap: number | null; basis: "with-aid" | "no-aid" | "unknown" } {
  const cost = intlCostOfAttendance(c);
  if (cost == null) return { gap: null, basis: "unknown" };
  const aid = resolvedAid(c);
  const safeBudget = Number.isFinite(budgetUsd) ? Math.max(0, budgetUsd) : 0;
  const gap = Math.max(0, cost - aid - safeBudget);
  return { gap, basis: aid > 0 ? "with-aid" : "no-aid" };
}

export function fourYear(yearly: number): number {
  return Number.isFinite(yearly) ? yearly * 4 : 0;
}

export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  const rounded = Math.round(n) || 0;
  return rounded < 0 ? `-$${Math.abs(rounded).toLocaleString("en-US")}` : `$${rounded.toLocaleString("en-US")}`;
}

/** Aid policies where international students can receive need-based aid. */
export function policyGivesAid(policy: string): boolean {
  return policy === "NEED_BLIND" || policy === "NEED_AWARE" || policy === "LIMITED";
}

/** One college's yearly numbers for the comparison: the list price, the average aid it gives, and the rest. */
export type YearlyCost = { cost: number | null; aid: number; pay: number | null };

export function yearlyCost(c: CostInput): YearlyCost {
  const rawCost = intlCostOfAttendance(c);
  const cost = rawCost != null && rawCost > 0 ? rawCost : null;
  const aid = cost != null ? Math.min(cost, Math.max(0, resolvedAid(c))) : 0;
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
  const safeBudget = budgetUsd != null && Number.isFinite(budgetUsd) ? Math.max(0, budgetUsd) : 0;
  const top = Math.max(0, ...rows.map((r) => yearlyCost(r).cost ?? 0), safeBudget);
  return top > 0 ? top : 1;
}

export function pct(n: number, scale: number): number {
  if (!Number.isFinite(n) || !Number.isFinite(scale) || scale <= 0) return 0;
  return Math.max(0, Math.min(100, (n / scale) * 100));
}

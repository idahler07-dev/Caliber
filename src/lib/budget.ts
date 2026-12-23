import type { BudgetBand } from "@/generated/prisma/client";
import { BUDGET_BAND_META } from "@/lib/admissions/countries";

/*
 * The family budget has one store: StudentProfile.budgetUsd (Dec 19).
 * Profile and Money & Aid both read and write it; the band used by college
 * fit is derived from it, so the two pages can never disagree.
 */
export function bandForUsd(usd: number | null): BudgetBand | null {
  if (usd == null || !Number.isFinite(usd) || usd < 0) return null;
  if (usd < 10_000) return "UNDER_10K";
  if (usd < 20_000) return "BAND_10K_20K";
  if (usd < 35_000) return "BAND_20K_35K";
  if (usd < 55_000) return "BAND_35K_55K";
  return "FULL_PAY";
}

/** The budget to show: the saved amount, else the top of an older saved band. */
export function budgetUsdOf(profile: { budgetUsd?: number | null; budgetBand?: BudgetBand | null } | null | undefined): number | null {
  if (!profile) return null;
  if (profile.budgetUsd != null && Number.isFinite(profile.budgetUsd) && profile.budgetUsd >= 0) {
    return profile.budgetUsd;
  }
  if (!profile.budgetBand || profile.budgetBand === "PREFER_NOT_TO_SAY") return null;
  return BUDGET_BAND_META[profile.budgetBand].maxUsd;
}

/** "$20,000" from typed text; null when empty or invalid (rejects negatives and non-numeric text). */
export function parseUsd(text: string): number | null {
  const cleaned = text.replace(/[$,\s]/g, "");
  if (!cleaned || cleaned.startsWith("-")) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(cleaned)) return null;
  const val = Number(cleaned);
  if (!Number.isFinite(val)) return null;
  return Math.min(1_000_000, Math.round(val));
}

export function formatBudget(usd: number | null): string {
  return usd == null ? "" : `$${usd.toLocaleString("en-US")}`;
}

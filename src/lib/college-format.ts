/*
 * Shared college fact formats (Dec 19 overhaul). One place, so a fact reads
 * the same on Home, Explore, lists and college pages.
 */

/** "9%" (or "<1%"), "Open admission", or null when unknown. Pair it with "admit" or "admit rate". */
export function formatAdmitRate(
  rate: number | null | undefined,
  openAdmission?: boolean | null,
): string | null {
  if (openAdmission === true) return "Open admission";
  if (rate == null || !Number.isFinite(rate) || rate <= 0) return null;
  const frac = rate > 1 ? rate / 100 : rate;
  const pct = Math.round(frac * 100);
  return pct < 1 ? "<1%" : `${pct}%`;
}

/** "1 in 12", "Open admission", or null when unknown. */
export function formatAdmitOneIn(
  rate: number | null | undefined,
  openAdmission?: boolean | null,
): string | null {
  if (openAdmission === true) return "Open admission";
  if (rate == null || !Number.isFinite(rate) || rate <= 0) return null;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac >= 0.995) return "1 in 1";
  const denom = Math.max(1, Math.round(1 / frac));
  return `1 in ${denom}`;
}

/** "$88,400" */
export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  const rounded = Math.round(n) || 0;
  return rounded < 0 ? `-$${Math.abs(rounded).toLocaleString("en-US")}` : `$${rounded.toLocaleString("en-US")}`;
}

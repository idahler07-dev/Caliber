/*
 * Shared college fact formats (Dec 19 overhaul). One place, so a fact reads
 * the same on Home, Explore, lists and college pages.
 */

/** "9%" (or "<1%"); null when the rate is unknown. Pair it with "admit" or "admit rate". */
export function formatAdmitRate(rate: number | null | undefined): string | null {
  if (rate == null || rate <= 0) return null;
  const frac = rate > 1 ? rate / 100 : rate;
  const pct = Math.round(frac * 100);
  return pct < 1 ? "<1%" : `${pct}%`;
}

/** "$88,400" */
export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

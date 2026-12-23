export const STALE_DAYS = 365;

export type FreshnessStatus = "MISSING" | "STALE" | "FRESH";

export type CollegeFreshnessSummary = {
  status: FreshnessStatus;
  oldestCheckedAt: Date | null;
  newestCheckedAt: Date | null;
  staleCategories: string[];
  daysSinceNewest: number | null;
};

const DAY_MS = 86_400_000;

export function evaluateCollegeFreshness(
  sources: Array<{ category: string; checkedAt: Date | string }>,
  now = new Date(),
): CollegeFreshnessSummary {
  if (sources.length === 0) {
    return {
      status: "MISSING",
      oldestCheckedAt: null,
      newestCheckedAt: null,
      staleCategories: [],
      daysSinceNewest: null,
    };
  }

  const latestByCategory = new Map<string, Date>();
  let oldest: Date | null = null;
  let newest: Date | null = null;

  const nowMs = now.getTime();
  for (const s of sources) {
    const rawDate = s.checkedAt instanceof Date ? s.checkedAt : new Date(s.checkedAt);
    if (Number.isNaN(rawDate.getTime())) continue;
    const d = rawDate.getTime() > nowMs ? new Date(nowMs) : rawDate;

    if (!oldest || d < oldest) oldest = d;
    if (!newest || d > newest) newest = d;

    const prev = latestByCategory.get(s.category);
    if (!prev || d > prev) {
      latestByCategory.set(s.category, d);
    }
  }

  if (!newest) {
    return {
      status: "MISSING",
      oldestCheckedAt: null,
      newestCheckedAt: null,
      staleCategories: [],
      daysSinceNewest: null,
    };
  }

  const cutoffMs = now.getTime() - STALE_DAYS * DAY_MS;
  const staleCategories: string[] = [];
  for (const [cat, latestDate] of latestByCategory.entries()) {
    if (latestDate.getTime() < cutoffMs) {
      staleCategories.push(cat);
    }
  }
  staleCategories.sort();

  const daysSinceNewest = Math.max(
    0,
    Math.floor((now.getTime() - newest.getTime()) / DAY_MS),
  );

  return {
    status: staleCategories.length > 0 ? "STALE" : "FRESH",
    oldestCheckedAt: oldest,
    newestCheckedAt: newest,
    staleCategories,
    daysSinceNewest,
  };
}

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";

/*
 * One definition of "the colleges Caliber shows" (Dec 19 overhaul, Pass 2).
 * The Phase 0 sample rows (isSample) duplicate real Scorecard colleges, which
 * is how Amherst showed up twice with two different costs. Once any real
 * college is loaded, samples and closed colleges are hidden everywhere, and
 * every count on every page comes from countColleges(), so Home and Explore
 * can never disagree.
 */
let positiveScope: Prisma.CollegeWhereInput | null = null;
let pendingScope: Promise<Prisma.CollegeWhereInput> | null = null;

export function collegeWhere(): Promise<Prisma.CollegeWhereInput> {
  if (positiveScope) return Promise.resolve(positiveScope);
  pendingScope ??= prisma.college
    .count({ where: { isSample: false } })
    .then((real) => {
      pendingScope = null;
      if (real > 0) {
        positiveScope = { isSample: false, currentlyOperating: true };
        return positiveScope;
      }
      return {};
    })
    .catch(() => {
      pendingScope = null;
      return {};
    });
  return pendingScope;
}

export async function countColleges(): Promise<number> {
  return prisma.college.count({ where: await collegeWhere() });
}

/*
 * Safety net for lists built from more than one query: one row per
 * institution, keyed by its federal Scorecard (IPEDS unit) id, else its name.
 */
export function dedupeColleges<T extends { scorecardId?: number | null; name: string; isSample?: boolean }>(rows: T[]): T[] {
  const seen = new Map<string, T>();
  for (const r of rows) {
    const key = r.scorecardId != null ? `id:${r.scorecardId}` : `name:${r.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}`;
    const prev = seen.get(key);
    if (!prev || (prev.isSample && !r.isSample)) seen.set(key, r);
  }
  return [...seen.values()];
}

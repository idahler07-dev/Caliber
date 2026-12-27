import { prisma } from "@/lib/db";
import { collegeWhere } from "@/server/college-scope";

/** Published English minimums for the free English score converter (issue #57). Public data only. */
export async function listEnglishMinimums() {
  const rows = await prisma.college
    .findMany({
      where: await collegeWhere(),
      select: {
        slug: true,
        name: true,
        requirements: { select: { englishMinIelts: true, englishMinToefl: true, englishMinDet: true, englishWaiverAvailable: true } },
      },
      orderBy: { name: "asc" },
    })
    .catch(() => []);
  /* One row per college name: an imported duplicate showed Amherst twice. Keep the row with the most minimums. */
  const score = (c: (typeof rows)[number]) =>
    [c.requirements?.englishMinIelts, c.requirements?.englishMinToefl, c.requirements?.englishMinDet].filter((v) => v != null).length;
  const byName = new Map<string, (typeof rows)[number]>();
  for (const c of rows) {
    const prev = byName.get(c.name);
    if (!prev || score(c) > score(prev)) byName.set(c.name, c);
  }
  return Array.from(byName.values()).map((c) => ({
    slug: c.slug,
    name: c.name,
    ielts: c.requirements?.englishMinIelts ?? null,
    toefl: c.requirements?.englishMinToefl ?? null,
    det: c.requirements?.englishMinDet ?? null,
    waiver: c.requirements?.englishWaiverAvailable ?? false,
  }));
}

export type EnglishMinimumRow = Awaited<ReturnType<typeof listEnglishMinimums>>[number];

/** Colleges and the rounds they offer, for the round checker's college search. */
export async function listCollegeRounds() {
  const rows = await prisma.college
    .findMany({
      where: await collegeWhere(),
      select: { name: true, rounds: { select: { roundType: true, isRestrictive: true } } },
      orderBy: { name: "asc" },
    })
    .catch(() => []);
  const byName = new Map<string, { name: string; rounds: string[]; restrictive: boolean }>();
  for (const c of rows) {
    const prev = byName.get(c.name);
    const rounds = Array.from(new Set([...(prev?.rounds ?? []), ...c.rounds.map((r) => r.roundType)]));
    const restrictive = (prev?.restrictive ?? false) || c.rounds.some((r) => r.isRestrictive || r.roundType === "REA" || r.roundType === "SCEA");
    byName.set(c.name, { name: c.name, rounds, restrictive });
  }
  return Array.from(byName.values());
}

export type CollegeRoundsRow = Awaited<ReturnType<typeof listCollegeRounds>>[number];

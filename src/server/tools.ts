import { prisma } from "@/lib/db";

/** Published English minimums for the free English score converter (issue #57). Public data only. */
export async function listEnglishMinimums() {
  const rows = await prisma.college
    .findMany({
      select: {
        slug: true,
        name: true,
        requirements: { select: { englishMinIelts: true, englishMinToefl: true, englishMinDet: true, englishWaiverAvailable: true } },
      },
      orderBy: { name: "asc" },
    })
    .catch(() => []);
  return rows.map((c) => ({
    slug: c.slug,
    name: c.name,
    ielts: c.requirements?.englishMinIelts ?? null,
    toefl: c.requirements?.englishMinToefl ?? null,
    det: c.requirements?.englishMinDet ?? null,
    waiver: c.requirements?.englishWaiverAvailable ?? false,
  }));
}

export type EnglishMinimumRow = Awaited<ReturnType<typeof listEnglishMinimums>>[number];

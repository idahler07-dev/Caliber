import { prisma } from "@/lib/db";
import { MIN_REPORTS, summarizeAid } from "@/lib/aid-outcomes";
import { collegeWhere } from "@/server/college-scope";

export async function getCollegeDetailBySlug(slug: string) {
  const college = await prisma.college.findUnique({
    where: { slug },
    include: {
      aid: true,
      requirements: true,
      rounds: {
        orderBy: { deadlineAt: "asc" },
      },
      dataSources: {
        orderBy: { checkedAt: "desc" },
      },
    },
  });

  if (!college) {
    return null;
  }

  const optedInAid = await prisma.decision.findMany({
    where: {
      application: { collegeId: college.id },
      shareAnonymizedAid: true,
      aidOfferedUsd: { not: null },
    },
    select: { aidOfferedUsd: true, netCostUsd: true },
  });

  const aidValues = optedInAid
    .map((d) => d.aidOfferedUsd)
    .filter((v): v is number => v !== null);
  const netCostValues = optedInAid
    .map((d) => d.netCostUsd)
    .filter((v): v is number => v !== null);

  const aidSummary = summarizeAid(aidValues);
  const netCostSummary = summarizeAid(netCostValues);
  const shown = aidSummary.count >= MIN_REPORTS && aidSummary.shown;

  return {
    college,
    anonymizedOutcomes: {
      count: aidSummary.count,
      avgAidUsd: shown ? aidSummary.median : null,
      avgNetCostUsd: shown && netCostSummary.shown ? netCostSummary.median : null,
    },
  };
}

export async function listCollegesForTools() {
  return prisma.college.findMany({
    where: await collegeWhere(),
    select: {
      id: true,
      slug: true,
      name: true,
      shortName: true,
      city: true,
      state: true,
      admitRate: true,
      sat25: true,
      sat75: true,
      gpaAvg: true,
      costOfAttendance: true,
      testPolicy: true,
      aid: {
        select: {
          intlAidPolicy: true,
          meetsFullNeedIntl: true,
          isfaaAccepted: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function listAllCollegeOptions() {
  return prisma.college.findMany({
    where: await collegeWhere(),
    select: {
      id: true,
      slug: true,
      name: true,
      shortName: true,
      city: true,
      state: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getCollegesForCompare(slugs: string[]) {
  if (slugs.length === 0) return [];
  const rows = await prisma.college.findMany({
    where: { slug: { in: slugs } },
    include: {
      aid: true,
      requirements: true,
      rounds: { orderBy: { deadlineAt: "asc" } },
    },
  });
  const bySlug = new Map(rows.map((r) => [r.slug, r] as const));
  return slugs
    .map((s) => bySlug.get(s))
    .filter((r): r is NonNullable<typeof r> => Boolean(r));
}

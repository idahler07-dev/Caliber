import { prisma } from "@/lib/db";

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

  const anonymizedAid = await prisma.decision.aggregate({
    where: {
      application: { collegeId: college.id },
      shareAnonymizedAid: true,
      aidOfferedUsd: { not: null },
    },
    _count: { _all: true },
    _avg: { aidOfferedUsd: true, netCostUsd: true },
  });

  return {
    college,
    anonymizedOutcomes: {
      count: anonymizedAid._count._all,
      avgAidUsd:
        anonymizedAid._avg.aidOfferedUsd !== null
          ? Math.round(anonymizedAid._avg.aidOfferedUsd)
          : null,
      avgNetCostUsd:
        anonymizedAid._avg.netCostUsd !== null
          ? Math.round(anonymizedAid._avg.netCostUsd)
          : null,
    },
  };
}

export async function listCollegesForTools() {
  return prisma.college.findMany({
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

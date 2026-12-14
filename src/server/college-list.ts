import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { prisma } from "@/lib/db";

export const FREE_LIST_LIMIT = 8;

export async function addCollegeToList(userId: string, collegeId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

    const [college, user, existing] = await Promise.all([
      tx.college.findUnique({
        where: { id: collegeId },
        include: { aid: true },
      }),
      tx.user.findUnique({
        where: { id: userId },
        include: {
          profile: true,
          preference: true,
          subscription: true,
          _count: { select: { listEntries: true } },
        },
      }),
      tx.listEntry.findUnique({
        where: { userId_collegeId: { userId, collegeId } },
      }),
    ]);

    if (!college) {
      return { ok: false as const, error: "not_found" as const };
    }
    if (!user) {
      return { ok: false as const, error: "unauthorized" as const };
    }
    if (existing) {
      return { ok: true as const, alreadyOnList: true, entry: existing };
    }

    const tier = user.subscription?.tier ?? "FREE";
    if (tier === "FREE" && user._count.listEntries >= FREE_LIST_LIMIT) {
      return {
        ok: false as const,
        error: "free_limit_reached" as const,
        limit: FREE_LIST_LIMIT,
      };
    }

    const fit = evaluateCollegeFit(
      {
        satScore: user.profile?.satTakenScore ?? null,
        gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
        intendedMajor: user.profile?.intendedMajor ?? null,
        budgetBand: user.profile?.budgetBand ?? null,
        country: user.profile?.country ?? null,
        preferredSize: user.preference?.preferredSize ?? null,
        preferredSetting: user.preference?.preferredSetting ?? null,
        preferredRegions: user.preference?.preferredRegions ?? [],
      },
      {
        id: college.id,
        slug: college.slug,
        name: college.name,
        shortName: college.shortName,
        city: college.city,
        state: college.state,
        region: college.region,
        control: college.control,
        setting: college.setting,
        size: college.size,
        admitRate: college.admitRate,
        sat25: college.sat25,
        sat75: college.sat75,
        gpaAvg: college.gpaAvg,
        costOfAttendance: college.costOfAttendance,
        testPolicy: college.testPolicy,
        popularMajors: college.popularMajors,
        aid: college.aid
          ? {
              intlAidPolicy: college.aid.intlAidPolicy,
              meetsFullNeedIntl: college.aid.meetsFullNeedIntl,
              meritAidIntl: college.aid.meritAidIntl,
              isfaaAccepted: college.aid.isfaaAccepted,
              avgIntlAwardUsd: college.aid.avgIntlAwardUsd,
            }
          : null,
      },
    );

    const entry = await tx.listEntry.create({
      data: {
        userId,
        collegeId,
        category: fit.category,
        fitScore: fit.fitScore,
        affordabilityRisk: fit.affordabilityRisk,
        signalsCompared: fit.signalsCompared,
        reason: fit.reason,
        position: user._count.listEntries,
      },
    });

    return { ok: true as const, alreadyOnList: false, entry };
  });
}

export async function removeCollegeFromList(userId: string, collegeId: string) {
  const deleted = await prisma.listEntry.deleteMany({
    where: { userId, collegeId },
  });
  return { ok: true as const, removedCount: deleted.count };
}

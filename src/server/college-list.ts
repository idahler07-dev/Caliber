import { normalizeListOrder } from "@/lib/admissions/list-order";
import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { prisma } from "@/lib/db";
import { resolveActiveTier } from "@/lib/tier";
import { syncApplicationDeadlinesForUser } from "@/server/deadlines";
import { LIMITS } from "@/server/plans";

export const FREE_LIST_LIMIT = LIMITS.FREE.listColleges;

export async function addCollegeToList(userId: string, collegeId: string) {
  const result = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`list:${userId}`}::text))`;

    const college = await tx.college.findUnique({
      where: { id: collegeId },
      include: { aid: true },
    });
    const user = await tx.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        preference: true,
        subscription: true,
        _count: { select: { listEntries: true } },
      },
    });
    const existing = await tx.listEntry.findUnique({
      where: { userId_collegeId: { userId, collegeId } },
    });

    if (!college) {
      return { ok: false as const, error: "not_found" as const };
    }
    if (!user) {
      return { ok: false as const, error: "unauthorized" as const };
    }
    if (existing) {
      return { ok: true as const, alreadyOnList: true, entry: existing };
    }

    const tier = resolveActiveTier(user.subscription);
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
        budgetUsd: user.profile?.budgetUsd ?? null,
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

  if (result.ok && !result.alreadyOnList) {
    await syncApplicationDeadlinesForUser(userId);
  }
  return result;
}

export async function removeCollegeFromList(userId: string, collegeId: string) {
  const deleted = await prisma.listEntry.deleteMany({
    where: { userId, collegeId },
  });
  if (deleted.count > 0) {
    await syncApplicationDeadlinesForUser(userId);
  }
  return { ok: true as const, removedCount: deleted.count };
}

export async function getListForUser(userId: string) {
  return prisma.listEntry.findMany({
    where: { userId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    include: {
      college: { select: { id: true, slug: true, name: true, shortName: true, city: true, state: true, admitRate: true } },
      round: true,
    },
  });
}

export async function getRoundOptions(collegeIds: string[]) {
  const rounds = await prisma.collegeRound.findMany({
    where: { collegeId: { in: collegeIds } },
    orderBy: { deadlineAt: "asc" },
  });
  const byCollege: Record<string, typeof rounds> = {};
  for (const round of rounds) {
    (byCollege[round.collegeId] ??= []).push(round);
  }
  return byCollege;
}

export async function reorderList(userId: string, orderedCollegeIds: string[]) {
  const owned = await prisma.listEntry.findMany({
    where: { userId },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { collegeId: true },
  });
  const finalOrder = normalizeListOrder(
    owned.map((o) => o.collegeId),
    orderedCollegeIds,
  );
  await prisma.$transaction(
    finalOrder.map((collegeId, position) =>
      prisma.listEntry.update({
        where: { userId_collegeId: { userId, collegeId } },
        data: { position },
      }),
    ),
  );
  return { ok: true as const, count: finalOrder.length };
}

export async function setEntryRound(
  userId: string,
  collegeId: string,
  roundId: string | null,
) {
  if (roundId) {
    const round = await prisma.collegeRound.findFirst({
      where: { id: roundId, collegeId },
      select: { id: true },
    });
    if (!round) {
      return { ok: false as const, error: "round_not_found" as const };
    }
  }
  const res = await prisma.listEntry.updateMany({
    where: { userId, collegeId },
    data: { roundId },
  });
  if (res.count === 0) {
    return { ok: false as const, error: "not_found" as const };
  }
  await syncApplicationDeadlinesForUser(userId);
  return { ok: true as const };
}

import { normalizeListOrder } from "@/lib/admissions/list-order";
import { prisma } from "@/lib/db";
import { isPassed } from "@/lib/deadlines";
import { resolveActiveTier } from "@/lib/tier";
import { collegeFit, listFits } from "@/server/college-fit";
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

    const fit = collegeFit(user, college);

    const entry = await tx.listEntry.create({
      data: {
        userId,
        collegeId,
        // the column can't be empty; it is never read
        category: fit.category ?? "MATCH",
        fitScore: fit.fitScore,
        affordabilityRisk: fit.affordabilityRisk ?? undefined,
        signalsCompared: fit.signalsCompared,
        reason: fit.reason,
        position: user._count.listEntries,
      },
    });

    return { ok: true as const, alreadyOnList: false, entry: { ...entry, category: fit.category } };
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

/** The list with each college's fit worked out now, not the copy saved when it was added. */
export async function getListForUser(userId: string) {
  const [entries, fits] = await Promise.all([
    prisma.listEntry.findMany({
      where: { userId },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      include: {
        college: { select: { id: true, slug: true, name: true, shortName: true, city: true, state: true, admitRate: true,
          control: true, tuition: true, tuitionInState: true, booksSupplies: true,
          costOfAttendance: true, roomBoardOnCampus: true,
          aid: { select: { avgIntlAwardUsd: true, intlAidPolicy: true, meritAidIntl: true } },
          applications: { where: { userId }, select: { id: true } }, } },
        round: true,
      },
    }),
    listFits(userId),
  ]);
  return entries.map((e) => {
    const fit = fits.get(e.collegeId);
    return {
      ...e,
      category: fit?.category ?? null,
      fitScore: fit?.fitScore ?? null,
      affordabilityRisk: fit?.affordabilityRisk ?? null,
      signalsCompared: fit?.signalsCompared ?? 0,
      reason: fit?.reason ?? null,
      prompt: fit?.prompt ?? null,
    };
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
  await prisma.$transaction(async (tx) => {
    for (const [position, collegeId] of finalOrder.entries()) {
      await tx.listEntry.update({
        where: { userId_collegeId: { userId, collegeId } },
        data: { position },
      });
    }
  });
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
    });
    if (!round) {
      return { ok: false as const, error: "round_not_found" as const };
    }
    const [user, entry] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } }),
      prisma.listEntry.findUnique({ where: { userId_collegeId: { userId, collegeId } }, select: { roundId: true } }),
    ]);
    // A passed round can't be newly picked; one already saved stays.
    if (entry?.roundId !== roundId && isPassed(round.deadlineAt, round.timeRule, round.collegeTimeZone, user?.timeZone || "UTC")) {
      return { ok: false as const, error: "round_passed" as const };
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

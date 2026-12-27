import { prisma } from "@/lib/db";
import { listFits } from "@/server/college-fit";

export const DELETE_GRACE_DAYS = 7;

/** Everything we hold about the student, as JSON. Hashes and provider tokens are left out. */
export async function exportUserData(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true, name: true, email: true, role: true, timeZone: true, createdAt: true,
      profile: true, grades: true, testScores: true, activities: true, honors: true, preference: true,
      listEntries: { include: { college: { select: { name: true, slug: true } } } },
      applications: { include: { items: true, college: { select: { name: true } } } },
      essays: { include: { versions: true, feedbacks: true } },
      deadlines: true,
      conversations: true,
      subscription: { select: { tier: true, status: true, currentPeriodEnd: true } },
      satAttempts: { select: { questionId: true, chosen: true, correct: true, mode: true, errorCause: true, createdAt: true } },
      satTests: { select: { section: true, status: true, scoreEstimate: true, startedAt: true, finishedAt: true } },
      parentAccesses: { select: { label: true, expiresAt: true, revokedAt: true, createdAt: true } },
      planWaitlist: { select: { tier: true, createdAt: true } },
    },
  });
  if (!user) return { exportedAt: new Date().toISOString(), data: user };

  // Say what the pages say: live fit, and no round where the student never picked one.
  const fits = await listFits(userId);
  const rounds = new Map(
    (await prisma.listEntry.findMany({ where: { userId }, select: { collegeId: true, round: true } })).map((e) => [e.collegeId, e.round]),
  );
  const data = {
    ...user,
    listEntries: user.listEntries.map((e) => {
      const fit = fits.get(e.collegeId);
      if (!fit) return e;
      const { category, fitScore, affordabilityRisk, signalsCompared, reason } = fit;
      return { ...e, category, fitScore, affordabilityRisk, signalsCompared, reason };
    }),
    applications: user.applications.map((a) => ({ ...a, roundType: rounds.get(a.collegeId)?.roundType ?? null })),
  };
  return { exportedAt: new Date().toISOString(), data };
}

export async function requestDeletion(userId: string): Promise<Date | null> {
  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const res = await tx.user.updateMany({
      where: { id: userId, deletedAt: null },
      data: { deletionRequestedAt: now },
    });
    if (res.count === 0) return false;
    // Parent links stop working immediately.
    await tx.parentAccess.updateMany({ where: { studentId: userId, revokedAt: null }, data: { revokedAt: now } });
    return true;
  });
  return updated ? now : null;
}

export async function cancelDeletion(userId: string): Promise<boolean> {
  const res = await prisma.user.updateMany({
    where: { id: userId, deletedAt: null },
    data: { deletionRequestedAt: null },
  });
  return res.count > 0;
}

export function purgeDate(requestedAt: Date): Date {
  return new Date(requestedAt.getTime() + DELETE_GRACE_DAYS * 86_400_000);
}

/** Permanently deletes accounts whose 7-day undo window has passed. Cascades remove all their data. */
export async function purgeDueAccounts(now = new Date()) {
  const cutoff = new Date(now.getTime() - DELETE_GRACE_DAYS * 86_400_000);
  const r = await prisma.user.deleteMany({
    where: { deletionRequestedAt: { not: null, lte: cutoff } },
  });
  return { purged: r.count };
}

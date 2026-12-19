import { prisma } from "@/lib/db";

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
  return { exportedAt: new Date().toISOString(), data: user };
}

export async function requestDeletion(userId: string) {
  const now = new Date();
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { deletionRequestedAt: now } }),
    // Parent links stop working immediately.
    prisma.parentAccess.updateMany({ where: { studentId: userId, revokedAt: null }, data: { revokedAt: now } }),
  ]);
}

export async function cancelDeletion(userId: string) {
  await prisma.user.update({ where: { id: userId }, data: { deletionRequestedAt: null } });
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

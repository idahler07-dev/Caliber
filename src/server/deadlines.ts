import { prisma } from "@/lib/db";
import { reminderTimes, resolveRoundDeadline } from "@/lib/deadlines";

const REMINDER_OFFSETS = [14, 3, 1];

async function replaceReminders(
  deadlineId: string,
  userId: string,
  dueAt: Date,
  db: Pick<typeof prisma, "reminder"> = prisma,
) {
  await db.reminder.deleteMany({ where: { deadlineId, sentAt: null } });
  const times = reminderTimes(dueAt, new Date(), REMINDER_OFFSETS);
  if (times.length === 0) return;
  await db.reminder.createMany({
    data: times.map((scheduledFor) => ({
      deadlineId,
      userId,
      scheduledFor,
      offsetDays: Math.round(
        (dueAt.getTime() - scheduledFor.getTime()) / 86_400_000,
      ),
    })),
  });
}

/**
 * Keeps one "application" Deadline per list entry that has a chosen round.
 * Idempotent: safe to call after any list/round change or on page load.
 */
export async function syncApplicationDeadlines(
  userId: string,
  studentTimeZone: string,
) {
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sync-deadlines:${userId}`}::text))`;

    const entries = await tx.listEntry.findMany({
      where: { userId },
      include: {
        college: { select: { id: true, name: true } },
        round: true,
      },
    });

    const existing = await tx.deadline.findMany({
      where: { userId, category: "application" },
      orderBy: { createdAt: "asc" },
    });

    const byCollege = new Map<string, (typeof existing)[number]>();
    const duplicateIds: string[] = [];
    for (const d of existing) {
      if (!d.collegeId) continue;
      if (byCollege.has(d.collegeId)) {
        duplicateIds.push(d.id);
      } else {
        byCollege.set(d.collegeId, d);
      }
    }
    if (duplicateIds.length > 0) {
      await tx.deadline.deleteMany({
        where: { id: { in: duplicateIds }, userId },
      });
    }

    const wanted = new Set<string>();

    for (const entry of entries) {
      if (!entry.round) {
        await tx.application.updateMany({
          where: { userId, collegeId: entry.collegeId },
          data: { roundType: "RD", deadlineAt: null },
        });
        continue;
      }
      wanted.add(entry.collegeId);
      const resolved = resolveRoundDeadline(
        entry.round.deadlineAt,
        entry.round.timeRule,
        entry.round.collegeTimeZone,
        studentTimeZone,
      );
      const title = `${entry.college.name} — ${entry.round.name}`;
      const current = byCollege.get(entry.collegeId);

      if (!current) {
        const created = await tx.deadline.create({
          data: {
            userId,
            collegeId: entry.collegeId,
            title,
            category: "application",
            dueAt: resolved.at,
            timeRule: entry.round.timeRule,
            sourceTimeZone: resolved.effectiveTimeZone,
          },
        });
        await replaceReminders(created.id, userId, resolved.at, tx);
      } else if (
        current.dueAt.getTime() !== resolved.at.getTime() ||
        current.title !== title ||
        current.timeRule !== entry.round.timeRule ||
        current.sourceTimeZone !== resolved.effectiveTimeZone
      ) {
        await tx.deadline.update({
          where: { id: current.id },
          data: {
            title,
            dueAt: resolved.at,
            timeRule: entry.round.timeRule,
            sourceTimeZone: resolved.effectiveTimeZone,
          },
        });
        await replaceReminders(current.id, userId, resolved.at, tx);
      }

      await tx.application.updateMany({
        where: { userId, collegeId: entry.collegeId },
        data: {
          roundType: entry.round.roundType,
          deadlineAt: resolved.at,
        },
      });
    }

    const stale = existing.filter((d) => !d.collegeId || !wanted.has(d.collegeId));
    if (stale.length > 0) {
      const staleCollegeIds = stale
        .map((d) => d.collegeId)
        .filter((id): id is string => Boolean(id));
      await tx.deadline.deleteMany({
        where: { id: { in: stale.map((d) => d.id) }, userId },
      });
      if (staleCollegeIds.length > 0) {
        await tx.application.updateMany({
          where: { userId, collegeId: { in: staleCollegeIds } },
          data: { roundType: "RD", deadlineAt: null },
        });
      }
    }
  });
}

export async function syncApplicationDeadlinesForUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { timeZone: true, deletedAt: true },
  });
  if (!user || user.deletedAt) return;
  await syncApplicationDeadlines(userId, user.timeZone || "UTC");
}

export async function listDeadlines(userId: string) {
  return prisma.deadline.findMany({
    where: { userId },
    orderBy: { dueAt: "asc" },
    include: { college: { select: { id: true, name: true, slug: true } } },
  });
}

type CustomDeadline = {
  title: string;
  dueAt: Date;
  sourceTimeZone: string;
  collegeId?: string | null;
};

export async function createCustomDeadline(
  userId: string,
  input: CustomDeadline & { completed?: boolean },
) {
  return prisma.$transaction(async (tx) => {
    const deadline = await tx.deadline.create({
      data: {
        userId,
        title: input.title,
        category: "custom",
        dueAt: input.dueAt,
        timeRule: "APPLICANT_LOCAL",
        sourceTimeZone: input.sourceTimeZone,
        collegeId: input.collegeId,
        completed: input.completed,
      },
    });
    await replaceReminders(deadline.id, userId, input.dueAt, tx);
    return deadline;
  });
}

export async function editCustomDeadline(userId: string, id: string, input: CustomDeadline) {
  return prisma.$transaction(async (tx) => {
    const result = await tx.deadline.updateMany({
      where: { id, userId, category: "custom" },
      data: input,
    });
    if (!result.count) return false;
    await replaceReminders(id, userId, input.dueAt, tx);
    return true;
  });
}

export async function setDeadlineCompleted(
  userId: string,
  id: string,
  completed: boolean,
) {
  const res = await prisma.deadline.updateMany({
    where: { id, userId },
    data: { completed },
  });
  return res.count > 0;
}

export async function deleteCustomDeadline(userId: string, id: string) {
  const res = await prisma.deadline.deleteMany({
    where: { id, userId, category: "custom" },
  });
  return res.count > 0;
}

/** Sends due reminders. Called by Vercel Cron; returns counts for logging. */
export async function sendDueReminders(
  send: (to: string, subject: string, text: string) => Promise<void>,
  now = new Date(),
  batch = 200,
) {
  const due = await prisma.reminder.findMany({
    where: { sentAt: null, scheduledFor: { lte: now } },
    orderBy: { scheduledFor: "asc" },
    take: batch,
    include: {
      deadline: true,
      user: { select: { email: true, timeZone: true, deletedAt: true, deletionRequestedAt: true } },
    },
  });

  let sent = 0;
  let skipped = 0;
  for (const r of due) {
    const claimed = await prisma.reminder.updateMany({
      where: { id: r.id, sentAt: null },
      data: { sentAt: now },
    });
    if (claimed.count !== 1) continue;

    const email = r.user.email;
    // Skip finished, past, or unreachable items (already claimed as handled).
    if (
      !email ||
      r.user.deletedAt ||
      r.user.deletionRequestedAt ||
      r.deadline.completed ||
      r.deadline.dueAt.getTime() <= now.getTime()
    ) {
      skipped += 1;
      continue;
    }
    let effectiveTz = r.user.timeZone || "UTC";
    let when: string;
    try {
      when = new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: effectiveTz,
      }).format(r.deadline.dueAt);
    } catch {
      effectiveTz = "UTC";
      when = new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
      }).format(r.deadline.dueAt);
    }
    try {
      await send(
        email,
        `Due in ${r.offsetDays} day${r.offsetDays === 1 ? "" : "s"}: ${r.deadline.title}`,
        `${r.deadline.title} is due ${when} (${effectiveTz}).\n\nConfirm the exact time on the college's own site.\n\n— Caliber`,
      );
      sent += 1;
    } catch {
      // Release claim so the next cron run can retry.
      await prisma.reminder
        .updateMany({
          where: { id: r.id, sentAt: now },
          data: { sentAt: null },
        })
        .catch(() => {});
    }
  }
  return { checked: due.length, sent, skipped };
}

/*
 * Upcoming round deadlines for the colleges on a student's list, for Home
 * when no tracked deadline exists yet (Dec 19: the panel said "Add colleges"
 * while colleges were already on the list). The chosen round when there is
 * one, else every upcoming round of that college.
 */
export async function upcomingListRoundDeadlines(userId: string, now = new Date(), take = 4) {
  const [user, entries] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } }),
    prisma.listEntry.findMany({
      where: { userId },
      select: {
        roundId: true,
        college: { select: { id: true, slug: true, name: true, rounds: true } },
      },
    }),
  ]);
  const tz = user?.timeZone || "UTC";
  const rows = entries.flatMap((e) =>
    e.college.rounds
      .filter((r) => !e.roundId || r.id === e.roundId)
      .map((r) => {
        const resolved = resolveRoundDeadline(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz);
        return {
          id: `${e.college.id}-${r.id}`,
          title: `${e.college.name} — ${r.name}`,
          category: "Application",
          dueAt: resolved.at,
          sourceTimeZone: resolved.effectiveTimeZone,
          slug: e.college.slug,
        };
      })
      .filter((r) => r.dueAt >= now),
  );
  return { listCount: entries.length, rows: rows.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime()).slice(0, take) };
}

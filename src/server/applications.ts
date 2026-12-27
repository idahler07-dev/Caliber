import { canMoveStatus } from "@/lib/admissions/tracker";
import { prisma } from "@/lib/db";
import { buildChecklist } from "@/lib/admissions/checklist";
import { resolveRoundDeadline } from "@/lib/deadlines";

export async function startApplication(userId: string, collegeId: string) {
  const [entry, user] = await Promise.all([
    prisma.listEntry.findUnique({
      where: { userId_collegeId: { userId, collegeId } },
      include: {
        round: true,
        college: { include: { requirements: true, aid: true } },
      },
    }),
    prisma.user.findUnique({
      where: { id: userId },
      select: { timeZone: true },
    }),
  ]);
  if (!entry) {
    return { ok: false as const, error: "not_on_list" as const };
  }

  const existing = await prisma.application.findUnique({
    where: { userId_collegeId: { userId, collegeId } },
  });
  if (existing) {
    return { ok: true as const, id: existing.id, created: false };
  }

  const req = entry.college.requirements;
  const aid = entry.college.aid;
  const items = buildChecklist({
    platform: req?.platform ?? "OTHER",
    supplementCount: req?.supplementCount ?? 0,
    recCount: req?.recCount ?? 0,
    interviewPolicy: req?.interviewPolicy ?? null,
    englishMinIelts: req?.englishMinIelts ?? null,
    englishMinToefl: req?.englishMinToefl ?? null,
    englishMinDet: req?.englishMinDet ?? null,
    englishWaiverAvailable: req?.englishWaiverAvailable ?? false,
    appFeeUsd: req?.appFeeUsd ?? null,
    feeWaiverAvailable: req?.feeWaiverAvailable ?? false,
    testPolicy: entry.college.testPolicy ?? null,
    aid: aid
      ? {
          isfaaAccepted: aid.isfaaAccepted,
          cssProfileRequired: aid.cssProfileRequired,
          cssFeeWaiverAvailable: aid.cssFeeWaiverAvailable,
          meetsFullNeedIntl: aid.meetsFullNeedIntl,
          meritAidIntl: aid.meritAidIntl,
        }
      : null,
  });

  const tz = user?.timeZone || "UTC";
  const resolvedDeadlineAt = entry.round
    ? resolveRoundDeadline(
        entry.round.deadlineAt,
        entry.round.timeRule,
        entry.round.collegeTimeZone,
        tz,
      ).at
    : null;

  try {
    const app = await prisma.application.create({
      data: {
        userId,
        collegeId,
        // The column can't be empty, so it is never read: the round is the one on the list entry.
        ...(entry.round && { roundType: entry.round.roundType }),
        deadlineAt: resolvedDeadlineAt,
        platform: req?.platform ?? "COMMON_APP",
        status: "PLANNING",
        items: {
          create: items.map((item, position) => ({
            groupName: item.groupName,
            title: item.title,
            notes: item.notes ?? null,
            position,
          })),
        },
      },
    });
    return { ok: true as const, id: app.id, created: true };
  } catch (err) {
    if ((err as { code?: string })?.code === "P2002") {
      const raced = await prisma.application.findUnique({
        where: { userId_collegeId: { userId, collegeId } },
      });
      if (raced) return { ok: true as const, id: raced.id, created: false };
    }
    throw err;
  }
}

export async function listApplications(userId: string) {
  const [apps, entries, essays] = await Promise.all([
    prisma.application.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      include: {
        college: {
          select: {
            slug: true,
            name: true,
            aid: { select: { isfaaAccepted: true, cssProfileRequired: true } },
            rounds: {
              orderBy: { deadlineAt: "asc" },
              select: { id: true, name: true, isBinding: true, deadlineAt: true, timeRule: true, collegeTimeZone: true },
            },
          },
        },
        items: { orderBy: { position: "asc" } },
      },
    }),
    prisma.listEntry.findMany({
      where: { userId },
      include: { round: true },
    }),
    // titles and word counts only: essay text never leaves the essays pages
    prisma.essay.findMany({
      where: { userId, collegeId: { not: null } },
      select: { collegeId: true, wordCount: true },
    }),
  ]);
  const roundByCollege = new Map(
    entries.map((entry) => [entry.collegeId, entry.round] as const),
  );
  return apps.map((app) => {
    const mine = essays.filter((e) => e.collegeId === app.collegeId);
    const round = roundByCollege.get(app.collegeId) ?? null;
    return {
      ...app,
      round,
      roundType: round?.roundType ?? null,
      deadlineAt: round ? app.deadlineAt : null,
      onList: roundByCollege.has(app.collegeId),
      essays: { total: mine.length, started: mine.filter((e) => e.wordCount > 0).length },
    };
  });
}

export async function startableColleges(userId: string) {
  const [entries, apps] = await Promise.all([
    prisma.listEntry.findMany({
      where: { userId },
      orderBy: { position: "asc" },
      include: { college: { select: { id: true, name: true } } },
    }),
    prisma.application.findMany({ where: { userId }, select: { collegeId: true } }),
  ]);
  const started = new Set(apps.map((a) => a.collegeId));
  return entries
    .filter((e) => !started.has(e.collegeId))
    .map((e) => ({ collegeId: e.collegeId, name: e.college.name }));
}

export async function setItemDone(userId: string, itemId: string, done: boolean) {
  const res = await prisma.applicationItem.updateMany({
    where: { id: itemId, application: { userId } },
    data: { done },
  });
  return res.count > 0;
}

export async function setApplicationStatus(
  userId: string,
  applicationId: string,
  status:
    | "PLANNING"
    | "IN_PROGRESS"
    | "SUBMITTED"
    | "ACCEPTED"
    | "WAITLISTED"
    | "DEFERRED"
    | "REJECTED",
): Promise<"ok" | "not_found" | "invalid_transition"> {
  const current = await prisma.application.findFirst({
    where: { id: applicationId, userId },
    select: { status: true },
  });
  if (!current) return "not_found";
  if (!canMoveStatus(current.status, status)) return "invalid_transition";
  const res = await prisma.application.updateMany({
    where: { id: applicationId, userId, status: current.status },
    data: { status },
  });
  return res.count > 0 ? "ok" : "invalid_transition";
}

export async function deleteApplication(userId: string, applicationId: string) {
  const res = await prisma.application.deleteMany({
    where: { id: applicationId, userId },
  });
  return res.count > 0;
}

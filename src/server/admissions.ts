import { prisma } from "@/lib/db";
import { isPassed, safeTimeZone } from "@/lib/deadlines";
import type { EvaluationInput } from "@/lib/admissions/evaluation";

/*
 * Loads what the admissions evaluation and roadmap read (issue #56): list, rounds, applications,
 * checklist progress and essay titles. Essay text is never loaded here, only titles and counts.
 */
export async function loadAdmissionsSignals(userId: string) {
  const [user, entries, apps, essays] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { timeZone: true } }),
    prisma.listEntry.findMany({ where: { userId }, select: { collegeId: true, roundId: true, college: { select: { rounds: true } } } }),
    prisma.application.findMany({
      where: { userId },
      select: { items: { select: { done: true } } },
    }),
    prisma.essay.findMany({ where: { userId }, select: { title: true, wordCount: true } }),
  ]);
  const studentTz = safeTimeZone(user?.timeZone);
  const items = apps.flatMap((a) => a.items);
  return {
    listIds: entries.map((e) => e.collegeId),
    listCount: entries.length,
    // a college whose rounds have all passed has nothing left to pick
    roundsPicked: entries.filter(
      (e) =>
        e.roundId ||
        (e.college.rounds.length > 0 &&
          e.college.rounds.every((r) => isPassed(r.deadlineAt, r.timeRule, r.collegeTimeZone, studentTz))),
    ).length,
    applicationsStarted: apps.length,
    checklistDone: items.filter((i) => i.done).length,
    checklistTotal: items.length,
    essaysStarted: essays.filter((e) => e.wordCount > 0).length,
    essayTitles: essays.map((e) => e.title),
  };
}

type ProfileLike = {
  gpaNormalized4: number | null;
  curriculum: string | null;
  intendedMajor: string | null;
  satTakenScore: number | null;
  satStatus: string | null;
  satTargetScore: number | null;
  englishTestType: string | null;
} | null;

type ActivityLike = {
  title: string;
  role: string | null;
  organization: string | null;
  description: string | null;
  hoursPerWeek: number | null;
  weeksPerYear: number | null;
};

/** Builds the evaluation input from the signed-in user (getCurrentUser) and the signals above. */
export function toEvaluationInput(
  user: { profile: ProfileLike; activities: ActivityLike[]; honors: { title: string; level: string | null }[] },
  signals: Awaited<ReturnType<typeof loadAdmissionsSignals>>,
): EvaluationInput {
  const p = user.profile;
  return {
    gpaNormalized4: p?.gpaNormalized4 ?? null,
    curriculum: p?.curriculum ?? null,
    intendedMajor: p?.intendedMajor ?? null,
    satTakenScore: p?.satTakenScore ?? null,
    satStatus: p?.satStatus ?? null,
    satTargetScore: p?.satTargetScore ?? null,
    englishTestType: p?.englishTestType ?? null,
    activities: user.activities.map((a) => ({
      title: a.title,
      role: a.role,
      organization: a.organization,
      description: a.description,
      hoursPerWeek: a.hoursPerWeek,
      weeksPerYear: a.weeksPerYear,
    })),
    honors: user.honors.map((h) => ({ title: h.title, level: h.level })),
    listCount: signals.listCount,
    roundsPicked: signals.roundsPicked,
    essaysStarted: signals.essaysStarted,
    applicationsStarted: signals.applicationsStarted,
    checklistDone: signals.checklistDone,
    checklistTotal: signals.checklistTotal,
  };
}

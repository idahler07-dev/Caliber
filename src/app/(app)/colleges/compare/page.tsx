import { eligibleIntlAward } from "@/lib/money";
import { CompareView, type CompareCollegeProp } from "@/components/colleges/compare-view";
import { isPassed, resolveRoundDeadline, safeTimeZone } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { getCollegesForCompare, listAllCollegeOptions } from "@/server/colleges";
import { collegeFit } from "@/server/college-fit";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compare colleges" };

export default async function CompareCollegesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const user = await requireCurrentUser("/colleges/compare");
  const tz = safeTimeZone(user.timeZone, "UTC");
  const params = await searchParams;

  const [allOptions, saved] = await Promise.all([
    listAllCollegeOptions(),
    prisma.listEntry.findMany({
      where: { userId: user.id },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select: { collegeId: true, roundId: true, college: { select: { slug: true } } },
    }),
  ]);

  let targetSlugs: string[] = [];
  if (params.c === "none") {
    targetSlugs = [];
  } else if (typeof params.c === "string" && params.c.trim().length > 0) {
    const requested = params.c
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    targetSlugs = Array.from(new Set(requested)).slice(0, 4);
  } else {
    if (saved.length >= 2) targetSlugs = saved.slice(0, 2).map((e) => e.college.slug);
  }

  const rows = await getCollegesForCompare(targetSlugs);
  const now = new Date();
  const pickedRound = new Map(saved.map((e) => [e.collegeId, e.roundId]));
  const colleges: CompareCollegeProp[] = rows.map((c) => {
    const fit = collegeFit(user, c);

    const englishParts: string[] = [];
    if (c.requirements?.englishMinIelts != null) {
      englishParts.push(`IELTS ${c.requirements.englishMinIelts}+`);
    }
    if (c.requirements?.englishMinToefl != null) {
      englishParts.push(`TOEFL ${c.requirements.englishMinToefl}+`);
    }
    if (c.requirements?.englishMinDet != null) {
      englishParts.push(`DET ${c.requirements.englishMinDet}+`);
    }
    if (c.requirements?.englishWaiverAvailable) {
      englishParts.push("Waiver eligible");
    }

    const resolvedRounds = c.rounds.map((r) => ({
      round: r,
      resolved: resolveRoundDeadline(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz),
    }));
    // the picked round; else the next one still open; else the last one that closed
    const passed = (x: (typeof resolvedRounds)[number]) =>
      isPassed(x.round.deadlineAt, x.round.timeRule, x.round.collegeTimeZone, tz, now);
    const shown =
      resolvedRounds.find((x) => x.round.id === pickedRound.get(c.id)) ??
      resolvedRounds.find((x) => !passed(x)) ??
      resolvedRounds.at(-1);
    const earliestDeadline = shown
      ? `${shown.round.name}: ${shown.resolved.display}${passed(shown) ? " (passed)" : ""}`
      : "Not verified";

    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      saved: pickedRound.has(c.id),
      award: eligibleIntlAward(c.aid ?? {}),
      graduationRate: c.graduationRate,
      medianEarnings10yr: c.medianEarnings10yr,
      studentFacultyRatio: c.studentFacultyRatio,
      popularMajors: c.popularMajors.slice(0, 3),
      undergradCount: c.undergradCount,
      shortName: c.shortName,
      location: `${c.city}, ${c.state}`,
      control: c.control,
      admitRate: c.admitRate,
      openAdmission: c.openAdmission,
      sat25: c.sat25,
      sat75: c.sat75,
      testPolicy: c.testPolicy,
      costOfAttendance: c.costOfAttendance,
      tuitionInState: c.tuitionInState,
      tuitionOutOfState: c.tuition,
      roomBoardOnCampus: c.roomBoardOnCampus,
      booksSupplies: c.booksSupplies,
      intlAidPolicy: c.aid?.intlAidPolicy ?? "UNKNOWN",
      meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? null,
      isfaaAccepted: c.aid?.isfaaAccepted ?? null,
      cssProfileRequired: c.aid?.cssProfileRequired ?? null,
      cssFeeWaiverAvailable: c.aid?.cssFeeWaiverAvailable ?? null,
      platform: c.requirements?.platform ?? null,
      supplementCount: c.requirements?.supplementCount ?? null,
      englishSummary: englishParts.length > 0 ? englishParts.join(" · ") : "Not verified",
      earliestDeadline,
      fit: {
        category: fit.category,
        prompt: fit.prompt,
        fitScore: fit.fitScore,
        signalsCompared: fit.signalsCompared,
        affordabilityRisk: fit.affordabilityRisk,
      },
    };
  });

  return (
    <CompareView colleges={colleges} allOptions={allOptions} yourSat={user.profile?.satTakenScore ?? null} />
  );
}

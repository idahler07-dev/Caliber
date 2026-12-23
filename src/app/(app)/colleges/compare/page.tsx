import { PageHeader } from "@/components/ui/layout";
import {
  CompareView,
  type CompareCollegeProp,
} from "@/components/colleges/compare-view";
import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { resolveRoundDeadline } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import {
  getCollegesForCompare,
  listAllCollegeOptions,
} from "@/server/colleges";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Compare colleges" };

export default async function CompareCollegesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const user = await requireCurrentUser("/colleges/compare");
  const tz = user.timeZone || "UTC";
  const params = await searchParams;

  const allOptions = await listAllCollegeOptions();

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
    const listEntries = await prisma.listEntry.findMany({
      where: { userId: user.id },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      take: 4,
      include: { college: { select: { slug: true } } },
    });
    if (listEntries.length > 0) {
      targetSlugs = listEntries.map((e) => e.college.slug);
    } else {
      targetSlugs = allOptions.slice(0, 3).map((o) => o.slug);
    }
  }

  const rows = await getCollegesForCompare(targetSlugs);

  const now = new Date();
  const studentFit = {
    satScore: user.profile?.satTakenScore ?? null,
    gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
    intendedMajor: user.profile?.intendedMajor ?? null,
    budgetBand: user.profile?.budgetBand ?? null,
    budgetUsd: user.profile?.budgetUsd ?? null,
    country: user.profile?.country ?? null,
    preferredSize: user.preference?.preferredSize ?? null,
    preferredSetting: user.preference?.preferredSetting ?? null,
    preferredRegions: user.preference?.preferredRegions ?? [],
  };

  const colleges: CompareCollegeProp[] = rows.map((c) => {
    const fit = evaluateCollegeFit(studentFit, {
      id: c.id,
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      city: c.city,
      state: c.state,
      region: c.region,
      control: c.control,
      setting: c.setting,
      size: c.size,
      admitRate: c.admitRate,
      openAdmission: c.openAdmission,
      sat25: c.sat25,
      sat75: c.sat75,
      gpaAvg: c.gpaAvg,
      costOfAttendance: c.costOfAttendance,
      tuitionInState: c.tuitionInState,
      tuitionOutOfState: c.tuition,
      roomBoardOnCampus: c.roomBoardOnCampus,
      booksSupplies: c.booksSupplies,
      testPolicy: c.testPolicy,
      popularMajors: c.popularMajors,
      aid: c.aid
        ? {
            intlAidPolicy: c.aid.intlAidPolicy,
            meetsFullNeedIntl: c.aid.meetsFullNeedIntl,
            meritAidIntl: c.aid.meritAidIntl,
            isfaaAccepted: c.aid.isfaaAccepted,
            avgIntlAwardUsd: c.aid.avgIntlAwardUsd,
          }
        : null,
    });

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
      resolved: resolveRoundDeadline(
        r.deadlineAt,
        r.timeRule,
        r.collegeTimeZone,
        tz,
      ),
    }));
    const upcomingRound = resolvedRounds.find((x) => x.resolved.at.getTime() >= now.getTime());
    const chosenRound = upcomingRound ?? resolvedRounds[0];
    const earliestDeadline = chosenRound
      ? `${chosenRound.round.name}: ${chosenRound.resolved.display}`
      : "Not verified";

    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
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
      englishSummary:
        englishParts.length > 0 ? englishParts.join(" · ") : "Not verified",
      earliestDeadline,
      fit: {
        category: fit.category,
        fitScore: fit.fitScore,
        signalsCompared: fit.signalsCompared,
        affordabilityRisk: fit.affordabilityRisk,
      },
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Colleges"
        title="Compare colleges"
        lede="Cost, admit rate, SAT and aid, side by side."
      />
      <CompareView colleges={colleges} allOptions={allOptions} yourSat={user.profile?.satTakenScore ?? null} />
    </div>
  );
}

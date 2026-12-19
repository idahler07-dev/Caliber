import { AppShell } from "@/components/app-shell";
import { ExploreView, type ExploreCollegeRow } from "@/components/colleges/explore-view";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore US Colleges",
  description:
    "Compare aid policies, net price, application forms and SAT ranges across US colleges.",
};

export default async function ExploreCollegesPage() {
  const [user, colleges] = await Promise.all([
    getCurrentUser(),
    prisma.college.findMany({
      include: { aid: true, requirements: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const isSignedInOnboarded = Boolean(
    user && user.ageConfirmedAt && user.onboardedAt,
  );

  const studentInput = user
    ? {
        satScore: user.profile?.satTakenScore ?? null,
        gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
        intendedMajor: user.profile?.intendedMajor ?? null,
        budgetBand: user.profile?.budgetBand ?? null,
        country: user.profile?.country ?? null,
        preferredSize: user.preference?.preferredSize ?? null,
        preferredSetting: user.preference?.preferredSetting ?? null,
        preferredRegions: user.preference?.preferredRegions ?? [],
      }
    : null;

  const rows: ExploreCollegeRow[] = colleges.map((c) => {
    const fit = studentInput
      ? evaluateCollegeFit(studentInput, {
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
          sat25: c.sat25,
          sat75: c.sat75,
          gpaAvg: c.gpaAvg,
          costOfAttendance: c.costOfAttendance,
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
        })
      : null;

    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      city: c.city,
      state: c.state,
      control: c.control,
      undergradCount: c.undergradCount,
      satAverage: c.satAverage,
      tuitionOutOfState: c.tuition,
      medianEarnings10yr: c.medianEarnings10yr,
      testPolicy2027: c.testPolicyVerified && c.testPolicy !== "UNKNOWN" ? c.testPolicy : null,
      admitRate: c.admitRate,
      sat25: c.sat25,
      sat75: c.sat75,
      costOfAttendance: c.costOfAttendance,
      testPolicy: c.testPolicy,
      popularMajors: c.popularMajors,
      aidPolicy: c.aid?.intlAidPolicy ?? "UNKNOWN",
      meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? false,
      meritAidIntl: c.aid?.meritAidIntl ?? false,
      isfaaAccepted: c.aid?.isfaaAccepted ?? false,
      cssFeeWaiverAvailable: c.aid?.cssFeeWaiverAvailable ?? false,
      fitCategory: fit?.category ?? null,
      affordabilityRisk: fit?.affordabilityRisk ?? null,
    };
  });

  if (isSignedInOnboarded && user) {
    const initialListIds = (
      await prisma.listEntry.findMany({ where: { userId: user.id }, select: { collegeId: true } })
    ).map((e) => e.collegeId);
    const profileSummary = computeProfileCompletion({
      ageConfirmedAt: user.ageConfirmedAt,
      preferredName: user.profile?.preferredName ?? user.name,
      gradeLevel: user.profile?.gradeLevel,
      graduationYear: user.profile?.graduationYear,
      country: user.profile?.country,
      budgetBand: user.profile?.budgetBand,
      intendedMajor: user.profile?.intendedMajor,
      satStatus: user.profile?.satStatus,
      satTakenScore: user.profile?.satTakenScore,
      satTargetScore: user.profile?.satTargetScore,
      gpaNormalized4: user.profile?.gpaNormalized4,
      gpaRaw: user.profile?.gpaRaw,
      englishTestType: user.profile?.englishTestType,
      studyWindow: user.profile?.studyWindow,
      activitiesCount: user.activities.length,
      honorsCount: user.honors.length,
      listCount: user._count.listEntries,
    });

    return (
      <AppShell
        user={{
          name: user.profile?.preferredName ?? user.name ?? "Student",
          email: user.email,
          tier: user.subscription?.tier ?? "FREE",
          profilePercent: profileSummary.percent,
        }}
      >
        <ExploreView colleges={rows} isSignedIn initialListIds={initialListIds} />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <ExploreView colleges={rows} isSignedIn={false} />
      </main>
      <PublicFooter />
    </div>
  );
}

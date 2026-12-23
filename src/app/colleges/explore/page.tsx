import { AppShell } from "@/components/app-shell";
import { ExploreView, type ExploreCollegeRow } from "@/components/colleges/explore-view";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { profileStrength } from "@/server/profile-strength";
import { evaluateCollegeFit } from "@/lib/admissions/suggestions";
import { prisma } from "@/lib/db";
import { resolveActiveTier } from "@/lib/tier";
import { getCurrentUser } from "@/server/session";
import { collegeWhere, dedupeColleges } from "@/server/college-scope";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Explore US Colleges",
  description:
    "Compare aid policies, net price, application forms and SAT ranges across US colleges.",
};

export default async function ExploreCollegesPage() {
  const where = await collegeWhere();
  const [user, all] = await Promise.all([
    getCurrentUser(),
    prisma.college.findMany({
      where,
      include: { aid: true, requirements: true },
      orderBy: { name: "asc" },
    }),
  ]);
  const colleges = dedupeColleges(all);

  const isSignedInOnboarded = Boolean(
    user && user.ageConfirmedAt && user.onboardedAt,
  );

  const studentInput = user
    ? {
        satScore: user.profile?.satTakenScore ?? null,
        gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
        intendedMajor: user.profile?.intendedMajor ?? null,
        budgetBand: user.profile?.budgetBand ?? null,
        budgetUsd: user.profile?.budgetUsd ?? null,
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
      tuitionInState: c.tuitionInState,
      tuitionOutOfState: c.tuition,
      roomBoardOnCampus: c.roomBoardOnCampus,
      booksSupplies: c.booksSupplies,
      medianEarnings10yr: c.medianEarnings10yr,
      testPolicy2027: c.testPolicyVerified && c.testPolicy !== "UNKNOWN" ? c.testPolicy : null,
      admitRate: c.admitRate,
      openAdmission: c.openAdmission,
      sat25: c.sat25,
      sat75: c.sat75,
      costOfAttendance: c.costOfAttendance,
      avgIntlAwardUsd: c.aid?.avgIntlAwardUsd ?? null,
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

    return (
      <AppShell
        user={{
          name: user.profile?.preferredName ?? user.name ?? "Student",
          email: user.email,
          tier: resolveActiveTier(user.subscription),
          profilePercent: await profileStrength(user),
        }}
      >
        <ExploreView colleges={rows} isSignedIn initialListIds={initialListIds} />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-background text-ink [--toolbar-bg:var(--background)] md:[--toolbar-top:4rem]">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <ExploreView colleges={rows} isSignedIn={false} />
      </main>
      <PublicFooter />
    </div>
  );
}

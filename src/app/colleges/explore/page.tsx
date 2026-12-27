import { AppShell } from "@/components/app-shell";
import { ExploreView, type ExploreCollegeRow } from "@/components/colleges/explore-view";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { profileStrength } from "@/server/profile-strength";
import { budgetUsdOf } from "@/lib/budget";
import { eligibleIntlAward, intlCostOfAttendance } from "@/lib/money";
import { prisma } from "@/lib/db";
import { resolveActiveTier } from "@/lib/tier";
import { getCurrentUser } from "@/server/session";
import { collegeWhere, dedupeColleges } from "@/server/college-scope";
import { collegeFit } from "@/server/college-fit";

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
      include: { aid: true },
      orderBy: { name: "asc" },
    }),
  ]);
  const colleges = dedupeColleges(all);

  const isSignedInOnboarded = Boolean(
    user && user.ageConfirmedAt && user.onboardedAt,
  );

  const rows: ExploreCollegeRow[] = colleges.map((c) => {
    const fit = isSignedInOnboarded ? collegeFit(user, c) : null;
    const cost = intlCostOfAttendance(c);
    const award = c.aid ? eligibleIntlAward(c.aid) : null;
    // Keep every school searchable, but only recommend four-year colleges
    // with evidence of international enrollment.
    const eligible = c.predominantDegree === "BACHELOR" && (c.intlPercent ?? 0) > 0
      && !c.distanceOnly && !c.forProfit && !/^united-states-.*academy/.test(c.slug);

    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      city: c.city,
      state: c.state,
      undergradCount: c.undergradCount,
      cost: cost == null ? null : Math.max(0, cost - (award ?? 0)),
      fitScore: eligible && fit?.category ? fit.fitScore : null,
      admitRate: c.admitRate,
      openAdmission: c.openAdmission,
      sat25: c.sat25,
      testPolicy: c.testPolicy,
      popularMajors: c.popularMajors,
      aidPolicy: c.aid?.intlAidPolicy ?? "UNKNOWN",
      meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? false,
      meritAidIntl: c.aid?.meritAidIntl ?? false,
      isfaaAccepted: c.aid?.isfaaAccepted ?? false,
      fitCategory: eligible ? fit?.category ?? null : null,
      fitPrompt: fit?.prompt ?? null,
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
        <ExploreView colleges={rows} isSignedIn budget={budgetUsdOf(user.profile)} initialListIds={initialListIds} />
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

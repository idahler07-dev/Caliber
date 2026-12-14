import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import type { ToolCollegeRow } from "@/components/tools/gpa-converter-tool";
import { SatTargetTool } from "@/components/tools/sat-target-tool";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { listCollegesForTools } from "@/server/colleges";
import { getCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SAT Target Score Calculator for US Colleges",
  description:
    "Calculate your target SAT score for Reach, Match, and Safety US colleges and estimate weekly study hours until test day.",
};

export default async function SatTargetPage() {
  const [user, rawColleges] = await Promise.all([
    getCurrentUser(),
    listCollegesForTools(),
  ]);

  const colleges: ToolCollegeRow[] = rawColleges.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    state: c.state,
    admitRate: c.admitRate,
    sat25: c.sat25,
    sat75: c.sat75,
    gpaAvg: c.gpaAvg,
    costOfAttendance: c.costOfAttendance,
    testPolicy: c.testPolicy,
    meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? false,
    isfaaAccepted: c.aid?.isfaaAccepted ?? false,
  }));

  const isSignedInOnboarded = Boolean(
    user && user.ageConfirmedAt && user.onboardedAt,
  );

  if (isSignedInOnboarded && user) {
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
        <SatTargetTool
          colleges={colleges}
          isSignedIn
          initialSatScore={user.profile?.satTakenScore ?? null}
        />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 lg:px-8">
        <SatTargetTool
          colleges={colleges}
          isSignedIn={Boolean(user)}
          initialSatScore={user?.profile?.satTakenScore ?? null}
        />
      </main>
      <PublicFooter />
    </div>
  );
}

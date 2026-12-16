import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ClaimFreeCheck } from "@/components/sat/claim-free-check";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const nextPath = hdrs.get("x-pathname") ?? "/home";
  const user = await requireCurrentUser(nextPath);

  if (!user.ageConfirmedAt || !user.onboardedAt) {
    redirect("/onboarding");
  }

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
        role: user.role,
        tier: user.subscription?.tier ?? "FREE",
        profilePercent: profileSummary.percent,
      }}
    >
      <ClaimFreeCheck />
      {children}
    </AppShell>
  );
}

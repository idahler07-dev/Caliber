import { AppShell } from "@/components/app-shell";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { getCurrentUser } from "@/server/session";

/**
 * Frame for the free tools: the app shell for a signed-in, onboarded student,
 * the public header and footer for everyone else. Same as the GPA converter.
 */
export async function ToolPage({ children }: { children: (signedIn: boolean) => React.ReactNode }) {
  const user = await getCurrentUser();
  if (user && user.ageConfirmedAt && user.onboardedAt) {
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
        {children(true)}
      </AppShell>
    );
  }
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-20 lg:px-8">{children(Boolean(user))}</main>
      <PublicFooter />
    </div>
  );
}

import { redirect } from "next/navigation";
import { OnboardingChat } from "@/components/onboarding/onboarding-chat";
import { safeNextPath } from "@/lib/safe-redirect";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next, "/home");
  const returnTo =
    nextPath !== "/home"
      ? `/onboarding?next=${encodeURIComponent(nextPath)}`
      : "/onboarding";
  const user = await requireCurrentUser(returnTo);

  if (user.ageConfirmedAt && user.onboardedAt) {
    redirect(nextPath);
  }

  return (
    <OnboardingChat
      nextPath={nextPath}
      initial={{
        preferredName: user.profile?.preferredName ?? "",
        ageConfirmed: Boolean(user.ageConfirmedAt),
        gradeLevel: user.profile?.gradeLevel ?? "",
        graduationYear: user.profile?.graduationYear ?? null,
        country: user.profile?.country ?? "",
        budgetBand: user.profile?.budgetBand ?? "",
        intendedMajor: user.profile?.intendedMajor ?? "",
        satTestDate: user.profile?.satTestDate?.toISOString().slice(0,10) ?? "",
        satStatus: user.profile?.satStatus ?? "",
        satTakenScore: user.profile?.satTakenScore
          ? String(user.profile.satTakenScore)
          : "",
        onboardingStep: user.profile?.onboardingStep ?? 0,
      }}
    />
  );
}

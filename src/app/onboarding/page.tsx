import { redirect } from "next/navigation";
import { OnboardingChat } from "@/components/onboarding/onboarding-chat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await requireCurrentUser("/onboarding");

  if (user.ageConfirmedAt && user.onboardedAt) {
    redirect("/home");
  }

  return (
    <OnboardingChat
      initial={{
        preferredName: user.profile?.preferredName ?? user.name ?? "",
        ageConfirmed: Boolean(user.ageConfirmedAt),
        gradeLevel: user.profile?.gradeLevel ?? "",
        graduationYear: user.profile?.graduationYear ?? null,
        country: user.profile?.country ?? "",
        budgetBand: user.profile?.budgetBand ?? "",
        intendedMajor: user.profile?.intendedMajor ?? "",
        satStatus: user.profile?.satStatus ?? "",
        satTakenScore: user.profile?.satTakenScore
          ? String(user.profile.satTakenScore)
          : "",
        onboardingStep: user.profile?.onboardingStep ?? 0,
      }}
    />
  );
}

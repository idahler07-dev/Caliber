import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ClaimFreeCheck } from "@/components/sat/claim-free-check";
import { safeNextPath } from "@/lib/safe-redirect";
import { resolveActiveTier } from "@/lib/tier";
import { profileStrength } from "@/server/profile-strength";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const hdrs = await headers();
  const nextPath = safeNextPath(hdrs.get("x-pathname"), "/home");
  const user = await requireCurrentUser(nextPath);

  if (!user.ageConfirmedAt || !user.onboardedAt) {
    redirect(
      nextPath !== "/home"
        ? `/onboarding?next=${encodeURIComponent(nextPath)}`
        : "/onboarding",
    );
  }


  return (
    <AppShell
      user={{
        name: user.profile?.preferredName ?? user.name ?? "Student",
        email: user.email,
        role: user.role,
        tier: resolveActiveTier(user.subscription),
        profilePercent: await profileStrength(user),
        classOf: user.profile?.graduationYear ?? null,
      }}
    >
      <ClaimFreeCheck />
      {children}
    </AppShell>
  );
}

import { AppShell } from "@/components/app-shell";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { resolveActiveTier } from "@/lib/tier";
import { profileStrength } from "@/server/profile-strength";
import { getCurrentUser } from "@/server/session";

/**
 * Frame for the free tools: the app shell for a signed-in, onboarded student,
 * the public header and footer for everyone else. Same as the GPA converter.
 */
export async function ToolPage({ children }: {
  children: (signedIn: boolean, profile: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>["profile"]) => React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (user && user.ageConfirmedAt && user.onboardedAt) {
    return (
      <AppShell
        user={{
          name: user.profile?.preferredName ?? user.name ?? "Student",
          email: user.email,
          tier: resolveActiveTier(user.subscription),
          profilePercent: await profileStrength(user),
          role: user.role,
          classOf: user.profile?.graduationYear ?? null,
        }}
      >
        {children(true, user.profile)}
      </AppShell>
    );
  }
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">{children(Boolean(user), user?.profile ?? null)}</main>
      <PublicFooter />
    </div>
  );
}

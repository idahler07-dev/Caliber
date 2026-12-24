import { redirect } from "next/navigation";
import { isDemoAuthEnabled, isGoogleAuthEnabled } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { getCurrentUser } from "@/server/session";
import { SignInCard } from "@/components/auth/sign-in-card";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; email?: string; plan?: string }>;
}) {
  const params = await searchParams;
  const planFallback =
    params.plan === "plus" || params.plan === "pass"
      ? `/settings/plan?plan=${params.plan}`
      : "/home";
  const nextPath = safeNextPath(params.next, planFallback);

  const existingUser = await getCurrentUser();
  if (existingUser) {
    redirect(`/api/post-login?next=${encodeURIComponent(nextPath)}`);
  }

  return (
    <main className="grid min-h-dvh grid-cols-1 place-items-center bg-paper px-4 py-10">
      <SignInCard
        nextPath={nextPath}
        googleEnabled={isGoogleAuthEnabled}
        demoEnabled={isDemoAuthEnabled}
        initialEmail={typeof params.email === "string" ? params.email : ""}
      />
    </main>
  );
}

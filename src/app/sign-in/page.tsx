import { redirect } from "next/navigation";
import { isDemoAuthEnabled, isGoogleAuthEnabled } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { getCurrentUser } from "@/server/session";
import { TaskArt } from "@/components/ui/task-art";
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
    <main className="grid min-h-dvh grid-cols-1 bg-surface lg:grid-cols-2">
      <div className="min-w-0 px-4 pt-[max(1.5rem,calc(50svh-18rem))] pb-8 lg:px-10 lg:pt-[max(2rem,calc(50svh-15rem))]">
        <SignInCard
          nextPath={nextPath}
          googleEnabled={isGoogleAuthEnabled}
          demoEnabled={isDemoAuthEnabled}
          initialEmail={typeof params.email === "string" ? params.email : ""}
        />
      </div>
      <div aria-hidden="true" className="relative hidden overflow-hidden bg-surface-2 lg:block">
        <TaskArt name="campus" className="absolute -right-[9%] -bottom-[2%] w-[114%] max-w-[960px]" />
      </div>
    </main>
  );
}

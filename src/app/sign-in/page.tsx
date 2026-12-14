import Link from "next/link";
import { redirect } from "next/navigation";
import { isDemoAuthEnabled, isGoogleAuthEnabled } from "@/lib/auth";
import { safeNextPath } from "@/lib/safe-redirect";
import { getCurrentUser } from "@/server/session";
import { CaliberLogo } from "@/components/ui/logo";
import { SignInCard } from "@/components/auth/sign-in-card";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; email?: string; code?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next, "/home");

  const existingUser = await getCurrentUser();
  if (existingUser) {
    redirect(`/api/post-login?next=${encodeURIComponent(nextPath)}`);
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-subtle px-4 py-12">
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center">
          <CaliberLogo className="h-8" />
        </Link>
      </div>

      <SignInCard
        nextPath={nextPath}
        googleEnabled={isGoogleAuthEnabled}
        demoEnabled={isDemoAuthEnabled}
        initialEmail={typeof params.email === "string" ? params.email : ""}
        initialCode={typeof params.code === "string" ? params.code : ""}
      />
    </main>
  );
}

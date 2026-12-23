import type { Metadata } from "next";
import { AppShell } from "@/components/app-shell";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import {
  GpaConverterTool,
  type ToolCollegeRow,
} from "@/components/tools/gpa-converter-tool";
import { resolveActiveTier } from "@/lib/tier";
import { profileStrength } from "@/server/profile-strength";
import { listCollegesForTools } from "@/server/colleges";
import { getCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GPA converter: IB, A-level, 100% and 5.0 to US 4.0",
  description:
    "Convert percentage, 5.0, IB Diploma (/45), and UK A-Level grades to an estimated US 4.0 GPA and compare against US colleges near that GPA.",
};

export default async function GpaConverterPage() {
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

    return (
      <AppShell
        user={{
          name: user.profile?.preferredName ?? user.name ?? "Student",
          email: user.email,
          tier: resolveActiveTier(user.subscription),
          profilePercent: await profileStrength(user),
        }}
      >
        <GpaConverterTool colleges={colleges} isSignedIn />
      </AppShell>
    );
  }

  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-[1120px] px-4 pb-16 sm:px-6 lg:px-8">
        <GpaConverterTool colleges={colleges} isSignedIn={Boolean(user)} />
      </main>
      <PublicFooter />
    </div>
  );
}

import Link from "next/link";
import { Award, GraduationCap, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CRing } from "@/components/ui/c-ring";
import { Card, Overline } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { BUDGET_BAND_META } from "@/lib/admissions/countries";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { requireCurrentUser } from "@/server/session";
import { en } from "@/messages/en";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireCurrentUser("/profile");
  const profile = user.profile;

  const summary = computeProfileCompletion({
    ageConfirmedAt: user.ageConfirmedAt,
    preferredName: profile?.preferredName ?? user.name,
    gradeLevel: profile?.gradeLevel,
    graduationYear: profile?.graduationYear,
    country: profile?.country,
    budgetBand: profile?.budgetBand,
    intendedMajor: profile?.intendedMajor,
    satStatus: profile?.satStatus,
    satTakenScore: profile?.satTakenScore,
    satTargetScore: profile?.satTargetScore,
    gpaNormalized4: profile?.gpaNormalized4,
    gpaRaw: profile?.gpaRaw,
    englishTestType: profile?.englishTestType,
    studyWindow: profile?.studyWindow,
    activitiesCount: user.activities.length,
    honorsCount: user.honors.length,
    listCount: user._count.listEntries,
  });

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare"
        title="Profile"
        lede="Enter your academics, scores, activities, and preferences once—every Caliber tool reads from here."
        aside={
          <div className="flex items-center gap-3">
            <CRing value={summary.percent / 100} size={56} label />
            <div className="text-xs text-muted-foreground">
              {summary.percent}% complete
            </div>
          </div>
        }
      />

      <Card className="gap-4 p-6">
        <Overline className="mb-0">Stage 1 answers saved</Overline>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: "Preferred name",
              value: profile?.preferredName ?? user.name ?? en.brand.notVerified,
            },
            {
              label: "Grade & start year",
              value:
                [
                  profile?.gradeLevel,
                  profile?.graduationYear ? `Fall ${profile.graduationYear}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ") || en.brand.notVerified,
            },
            {
              label: "Country",
              value: profile?.country ?? en.brand.notVerified,
            },
            {
              label: "Annual budget (private)",
              value: profile?.budgetBand
                ? BUDGET_BAND_META[profile.budgetBand].label
                : en.brand.notVerified,
            },
            {
              label: "Intended major",
              value: profile?.intendedMajor ?? en.brand.notVerified,
            },
            {
              label: "SAT status",
              value:
                profile?.satStatus === "TAKEN" && profile.satTakenScore
                  ? `Score ${profile.satTakenScore}`
                  : profile?.satStatus === "BOOKED"
                    ? "Booked"
                    : profile?.satStatus === "NOT_YET"
                      ? "Not taken yet"
                      : en.brand.notVerified,
            },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-subtle p-3.5">
              <div className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                {item.label}
              </div>
              <div className="mt-1 text-sm font-bold text-ink">{item.value}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {en.brand.nonAdmissionDisclaimer}
        </p>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState
          icon={<GraduationCap className="size-5" aria-hidden="true" />}
          title="Stage 2: Academics & English test"
          description="Detailed GPA conversion, transcript notes, and IELTS/TOEFL/Duolingo waiver & 2-year expiry editing arrive in Phase 1."
          action={
            <Button asChild variant="secondary">
              <Link href="/home">Back to checklist</Link>
            </Button>
          }
        />
        <EmptyState
          icon={<Award className="size-5" aria-hidden="true" />}
          title="Stage 2: Activities (0/10) & Honors (0/5)"
          description="Common App activity slots, 150-character descriptions, and honor tiers unlock in Phase 1."
          action={
            <Button asChild variant="secondary">
              <Link href="/colleges/explore">Explore colleges</Link>
            </Button>
          }
        />
      </div>

      <Card className="flex-row items-center gap-3 bg-subtle/60 p-4 text-xs text-muted-foreground shadow-none">
        <User className="size-4 shrink-0 text-ink-2" aria-hidden="true" />
        <span>13+ age gate verified · Budget band hidden from all parent links at the database query layer.</span>
      </Card>
    </div>
  );
}

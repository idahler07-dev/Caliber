import { User } from "@/components/ui/icons";
import { CRing } from "@/components/ui/c-ring";
import { Card, Overline } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import {
  ProfileEditor,
  type ProfileEditorInitialProps,
} from "@/components/profile/profile-editor";
import { BUDGET_BAND_META } from "@/lib/admissions/countries";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { requireCurrentUser } from "@/server/session";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { checkNarrativeCohesion, evaluateProfile } from "@/lib/admissions/evaluation";
import { NarrativeCheckCard, ProfileEvaluationCard } from "@/components/profile/admissions-evaluation";
import { en } from "@/messages/en";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profile" };

function toDateInput(d: Date | null | undefined): string {
  if (!d) return "";
  return d.toISOString().slice(0, 10);
}

export default async function ProfilePage() {
  const user = await requireCurrentUser("/profile");
  const profile = user.profile;
  const pref = user.preference;
  const signals = await loadAdmissionsSignals(user.id);
  const evalInput = toEvaluationInput(user, signals);
  const evaluation = evaluateProfile(evalInput);
  const narrative = checkNarrativeCohesion({
    intendedMajor: evalInput.intendedMajor,
    activities: evalInput.activities,
    honors: evalInput.honors,
    essayTitles: signals.essayTitles,
  });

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

  const initial: ProfileEditorInitialProps = {
    academics: {
      schoolName: profile?.schoolName ?? "",
      curriculum: profile?.curriculum ?? "",
      gpaScale: profile?.gpaScale ?? "",
      gpaRaw: profile?.gpaRaw ?? "",
      gpaNormalized4: profile?.gpaNormalized4 ?? null,
      intendedMajor: profile?.intendedMajor ?? "",
      budgetBand: profile?.budgetBand ?? "",
      satStatus: profile?.satStatus ?? "",
      satTakenScore:
        profile?.satTakenScore != null ? String(profile.satTakenScore) : "",
      satTargetScore:
        profile?.satTargetScore != null ? String(profile.satTargetScore) : "",
      satTestDate: toDateInput(profile?.satTestDate),
      studyWindow: profile?.studyWindow ?? "",
      englishTestType: profile?.englishTestType ?? "NONE",
      englishTestScore: profile?.englishTestScore ?? "",
      englishTestDate: toDateInput(profile?.englishTestDate),
      englishWaiverNote: profile?.englishWaiverNote ?? "",
    },
    activities: user.activities.map((a) => ({
      id: a.id,
      title: a.title,
      type: a.type,
      role: a.role,
      organization: a.organization,
      description: a.description,
      hoursPerWeek: a.hoursPerWeek,
      weeksPerYear: a.weeksPerYear,
    })),
    honors: user.honors.map((h) => ({
      id: h.id,
      title: h.title,
      level: h.level,
      gradeLevel: h.gradeLevel,
    })),
    preferences: {
      preferredSize: pref?.preferredSize ?? "",
      preferredSetting: pref?.preferredSetting ?? "",
      preferredRegions: pref?.preferredRegions ?? [],
      needAid: pref?.needAid ?? true,
      testOptionalOnly: pref?.testOptionalOnly ?? false,
      earlyInterest: pref?.earlyInterest ?? false,
    },
  };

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

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <ProfileEvaluationCard evaluation={evaluation} />
        <NarrativeCheckCard check={narrative} />
      </div>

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
              label: "Normalized GPA",
              value:
                profile?.gpaNormalized4 != null
                  ? `${profile.gpaNormalized4.toFixed(2)} / 4.0`
                  : en.brand.notVerified,
            },
          ].map((item) => (
            <div key={item.label} className="rounded-xl bg-subtle p-3.5">
              <div className="text-label font-medium text-muted-foreground">
                {item.label}
              </div>
              <div className="mt-1 text-sm font-semibold text-ink">{item.value}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {en.brand.nonAdmissionDisclaimer}
        </p>
      </Card>

      <ProfileEditor initial={initial} />

      <Card className="flex-row items-center gap-3 bg-subtle/60 p-4 text-xs text-muted-foreground shadow-none">
        <User className="size-4 shrink-0 text-ink-2" aria-hidden="true" />
        <span>
          13+ age gate verified · Budget band hidden from all parent links at the database query layer.
        </span>
      </Card>
    </div>
  );
}

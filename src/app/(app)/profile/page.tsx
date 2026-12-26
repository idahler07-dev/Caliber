import { StudentCard } from "@/components/profile/student-card";
import { PageHeader } from "@/components/ui/layout";
import { ProfileEditor, type ProfileEditorInitialProps } from "@/components/profile/profile-editor";
import { budgetUsdOf } from "@/lib/budget";
import { requireCurrentUser } from "@/server/session";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { checkNarrativeCohesion, evaluateProfile } from "@/lib/admissions/evaluation";
import { NarrativeCheckCard, ProfileEvaluationCard } from "@/components/profile/admissions-evaluation";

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

  const initial: ProfileEditorInitialProps = {
    academics: {
      schoolName: profile?.schoolName ?? "",
      curriculum: profile?.curriculum ?? "",
      gpaScale: profile?.gpaScale ?? "",
      gpaRaw: profile?.gpaRaw ?? "",
      gpaNormalized4: profile?.gpaNormalized4 ?? null,
      intendedMajor: profile?.intendedMajor ?? "",
      budgetBand: profile?.budgetBand ?? "",
      budgetUsd: budgetUsdOf(profile),
      satStatus: profile?.satStatus ?? "",
      satTakenScore: profile?.satTakenScore != null ? String(profile.satTakenScore) : "",
      satTargetScore: profile?.satTargetScore != null ? String(profile.satTargetScore) : "",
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

  const strength = evaluation.dimensions.filter((d) => d.hasData).length >= 2;
  const story = initial.activities.length >= 3;
  return (
    <ProfileEditor initial={initial}>
      <PageHeader title="Profile" />
      <div
        className={
          strength || story
            ? "grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"
            : "mx-auto max-w-[712px]"
        }
      >
        <StudentCard
          initial={initial}
          name={profile?.preferredName?.trim() || user.name?.trim() || "Student"}
          country={profile?.country}
          year={profile?.graduationYear}
        />
        {(strength || story) && (
          <aside className="min-w-0 space-y-5">
            {strength && <ProfileEvaluationCard evaluation={evaluation} />}
            {story && <NarrativeCheckCard check={narrative} />}
          </aside>
        )}
      </div>
    </ProfileEditor>
  );
}

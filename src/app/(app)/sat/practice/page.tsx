import { PageHeader } from "@/components/ui/layout";
import { PracticeClient } from "@/components/sat/practice-client";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { SKILL_SLUGS } from "@/lib/sat/skills";

export const metadata = { title: "SAT practice" };

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string; skills?: string; source?: string; difficulty?: string; status?: string; excludeBluebook?: string }>;
}) {
  const { skill, skills, source, difficulty, status, excludeBluebook } = await searchParams;
  const parsedSource: BankSource = source === "cb" || source === "caliber" ? source : "all";
  const parsedSkills = (skills ?? skill ?? "").split(",").filter((s) => SKILL_SLUGS.includes(s));
  const parsedDiff = [...new Set((difficulty ?? "").split(",").map(Number).filter((d) => d === 1 || d === 2 || d === 3))];
  const parsedStatus: BankStatus = status === "unseen" || status === "missed" ? status : "all";
  const parsedExcludeBluebook = excludeBluebook === "1" || excludeBluebook === "true";
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Practice" lede="Hint first, then the full explanation." />
      <PracticeClient
        initialSkills={parsedSkills}
        initialSource={parsedSource}
        initialDifficulty={parsedDiff}
        initialStatus={parsedStatus}
        initialExcludeBluebook={parsedExcludeBluebook}
      />
    </div>
  );
}

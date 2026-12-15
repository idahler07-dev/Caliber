import { PageHeader } from "@/components/ui/layout";
import { PracticeClient } from "@/components/sat/practice-client";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { SKILL_SLUGS } from "@/lib/sat/skills";

export const metadata = { title: "SAT practice" };

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string; source?: string; difficulty?: string; status?: string }>;
}) {
  const { skill, source, difficulty, status } = await searchParams;
  const parsedSource: BankSource = source === "cb" || source === "caliber" ? source : "all";
  const dNum = Number(difficulty);
  const parsedDiff = dNum === 1 || dNum === 2 || dNum === 3 ? dNum : null;
  const parsedStatus: BankStatus = status === "unseen" || status === "missed" ? status : "all";
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Practice" lede="Hint first, then the full explanation." />
      <PracticeClient
        initialSkill={skill && SKILL_SLUGS.includes(skill) ? skill : null}
        initialSource={parsedSource}
        initialDifficulty={parsedDiff}
        initialStatus={parsedStatus}
      />
    </div>
  );
}

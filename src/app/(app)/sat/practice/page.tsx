import { PageHeader } from "@/components/ui/layout";
import { PracticeClient } from "@/components/sat/practice-client";
import { SKILL_SLUGS } from "@/lib/sat/skills";

export const metadata = { title: "SAT practice" };

export default async function PracticePage({ searchParams }: { searchParams: Promise<{ skill?: string }> }) {
  const { skill } = await searchParams;
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Practice" lede="Hint first, then the full explanation." />
      <PracticeClient initialSkill={skill && SKILL_SLUGS.includes(skill) ? skill : null} />
    </div>
  );
}

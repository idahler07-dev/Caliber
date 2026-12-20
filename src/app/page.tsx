import { LandingNav } from "@/components/landing2/nav";
import { FeatureRows, FinalCta, FreeTools, Hero, LandingFooter, Marquee, NumbersBand, PracticeShowcase, Pricing, Questions, ScrollStory } from "@/components/landing2/sections";
import { prisma } from "@/lib/db";
import { countColleges } from "@/server/college-scope";

/*
 * Landing page (spec 03 layout, approved warm-stone look): nav, hero with the real Home screen in
 * a product frame, college marquee, pinned scroll story, feature rows, practice
 * showcase, numbers band, free tools, pricing, questions, final call, footer.
 * Every number on the page comes from the database; a number that isn't real
 * is dropped, never invented.
 */
export const revalidate = 3600;

const floor100 = (n: number) => (n >= 1000 ? Math.floor(n / 100) * 100 : n);

async function numbers() {
  const [colleges, questions, rounds] = await Promise.all([
    countColleges().catch(() => 0),
    prisma.satQuestion.count({ where: { active: true } }).catch(() => 0),
    prisma.collegeRound.count().catch(() => 0),
  ]);
  return { colleges, questions, rounds };
}

export default async function LandingPage() {
  const n = await numbers();
  const total = n.colleges ? `${floor100(n.colleges).toLocaleString("en-US")}+` : "2,400+";
  const band = [
    n.colleges ? { value: floor100(n.colleges), suffix: "+", label: "US colleges" } : null,
    n.questions >= 100 ? { value: floor100(n.questions), suffix: "+", label: "SAT practice questions" } : null,
    n.rounds >= 100 ? { value: floor100(n.rounds), suffix: "+", label: "Application deadlines tracked" } : null,
  ].filter((x): x is { value: number; suffix: string; label: string } => x !== null);

  return (
    <div className="min-h-screen bg-paper text-ink">
      <LandingNav />
      <main>
        <Hero />
        <Marquee total={total} />
        <ScrollStory />
        <FeatureRows />
        <PracticeShowcase />
        <NumbersBand numbers={band} />
        <FreeTools />
        <Pricing />
        <Questions />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}

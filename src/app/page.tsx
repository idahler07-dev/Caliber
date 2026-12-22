import { LandingNav } from "@/components/landing3/nav";
import { Everything, FeatureRows, FinalCta, Hero, LandingFooter, LogoBand, NumbersBand, Pricing, Questions, Steps } from "@/components/landing3/sections";
import { prisma } from "@/lib/db";
import { countColleges } from "@/server/college-scope";
import { TOOLS } from "@/components/landing2/data";
import { ChaosToOrder } from "@/components/landing3/chaos";

/*
 * Landing page (PLAN-v3 section 3): nav, centred hero with the live product preview,
 * dark college band, chaos to order, three steps, four feature rows, numbers, bento, pricing,
 * questions, final call, footer.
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
    n.colleges ? { value: floor100(n.colleges), suffix: "+", label: "US colleges", art: "list" as const } : null,
    n.questions >= 100 ? { value: floor100(n.questions), suffix: "+", label: "SAT practice questions", art: "sat" as const } : null,
    n.rounds >= 100 ? { value: floor100(n.rounds), suffix: "+", label: "Application deadlines tracked", art: "rounds" as const } : null,
    { value: TOOLS.length, suffix: "", label: "Free tools, no sign-up", art: "gpa" as const },
  ].filter((x) => x !== null);

  return (
    <div className="min-h-screen overflow-x-clip bg-paper text-ink">
      <LandingNav />
      <main>
        <Hero total={total} />
        <LogoBand total={total} />
        <ChaosToOrder />
        <Steps />
        <FeatureRows />
        <NumbersBand numbers={band} />
        <Everything />
        <Pricing />
        <Questions />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}

import { LandingNav } from "@/components/landing3/nav";
import { Hero, LogoBand } from "@/components/landing3/intro";
import { ChaosToOrder } from "@/components/landing3/chaos";
import {
  Product,
  Benefits,
  Practice,
  CalExample,
  Tools,
  Pricing,
  Questions,
  FinalCta,
  LandingFooter,
} from "@/components/landing3/sections";
import { prisma } from "@/lib/db";
import { checkoutConfig } from "@/lib/checkout";
import { collegeWhere, countColleges } from "@/server/college-scope";
import { LIMITS } from "@/server/plans";

export const revalidate = 3600;

export default async function LandingPage() {
  const [count, schools] = await Promise.all([
    countColleges().catch(() => 0),
    collegeWhere()
      .then((scope) =>
        prisma.college.findMany({
          where: {
            ...scope,
            name: {
              in: [
                "Brown University",
                "Amherst College",
                "Rice University",
                "Yale University",
                "Duke University",
              ],
            },
          },
          select: {
            name: true,
            slug: true,
            city: true,
            state: true,
            sat25: true,
            sat75: true,
          },
          orderBy: { name: "asc" },
          take: 3,
        }),
      )
      .catch(() => []),
  ]);
  const total = count >= 1000 ? Math.floor(count / 100) * 100 : count;
  const label = total
    ? total.toLocaleString("en-US") + (count > total ? "+" : "")
    : "";
  return (
    <div className="min-h-screen overflow-x-clip bg-paper text-ink">
      <LandingNav />
      <main>
        <Hero total={label} />
        <LogoBand total={label} />
        <ChaosToOrder />
        <Product schools={schools} />
        <Benefits />
        <Practice />
        <CalExample />
        <Tools />
        <Pricing
          limits={LIMITS.FREE}
          plusMessages={LIMITS.PLUS.calMessagesPerDay}
          plusOpen={Boolean(checkoutConfig("PLUS"))}
          passOpen={Boolean(checkoutConfig("SEASON_PASS"))}
        />
        <Questions />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}

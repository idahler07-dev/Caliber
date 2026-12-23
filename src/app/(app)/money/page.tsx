
import { PageHeader } from "@/components/ui/layout";
import { FeaturePrompt } from "@/components/ui/feature-prompt";
import { CostCalculator, type MoneyRow } from "@/components/money/cost-calculator";
import { MIN_REPORTS, summarizeAid } from "@/lib/aid-outcomes";
import { budgetUsdOf } from "@/lib/budget";
import { policyGivesAid } from "@/lib/money";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Money & aid" };

export default async function MoneyPage() {
  const user = await requireCurrentUser("/money");
  const entries = await prisma.listEntry.findMany({
    where: { userId: user.id },
    orderBy: { position: "asc" },
    select: { college: { select: { id: true, name: true, costOfAttendance: true, aid: true } } },
  });
  const ids = entries.map((e) => e.college.id);
  const outcomes = ids.length
    ? await prisma.aidOutcome.findMany({ where: { collegeId: { in: ids } }, select: { collegeId: true, awardUsd: true } })
    : [];
  const byCollege = new Map<string, number[]>();
  for (const o of outcomes) byCollege.set(o.collegeId, [...(byCollege.get(o.collegeId) ?? []), o.awardUsd]);

  const rows: MoneyRow[] = entries.map(({ college: c }) => {
    const sum = summarizeAid(byCollege.get(c.id) ?? []);
    return {
      id: c.id,
      name: c.name,
      policy: c.aid?.intlAidPolicy ?? "UNKNOWN",
      givesIntlAid: policyGivesAid(c.aid?.intlAidPolicy ?? "UNKNOWN"),
      meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? false,
      costOfAttendance: c.costOfAttendance,
      avgIntlAwardUsd: c.aid?.avgIntlAwardUsd ?? null,
      isfaa: c.aid?.isfaaAccepted ?? false,
      css: c.aid?.cssProfileRequired ?? false,
      netPriceCalcUrl: c.aid?.netPriceCalcUrl ?? null,
      aidNote: c.aid?.aidDeadlineNote ?? null,
      reported: sum.shown && sum.count >= MIN_REPORTS && sum.median != null ? { median: sum.median, count: sum.count } : null,
    };
  });

  return (
    <div className="mx-auto max-w-[1040px] pb-14">
      <PageHeader title="Money & Aid" lede="Compare yearly costs after financial aid." />
      {rows.length === 0 ? (
        <div className="mt-5">
          <FeaturePrompt art="receipt" title="Compare your college costs" body="Save a college to see its estimated yearly cost, compare it with your budget and check aid forms." href="/colleges/explore" label="Explore colleges" />
        </div>
      ) : (
        <CostCalculator rows={rows} initialBudgetUsd={budgetUsdOf(user.profile)} />
      )}
    </div>
  );
}

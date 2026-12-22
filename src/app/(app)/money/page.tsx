import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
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
    <div className="pb-14">
      <PageHeader title="Money & aid" lede="What each college on your list may cost, and the aid forms it needs." />
      {rows.length === 0 ? (
        <EmptyState
          art="costs"
          className="mt-6"
          title="Add colleges to see costs"
          description="Add colleges from Explore to compare costs and the aid forms each one needs."
          action={
            <Button asChild>
              <Link href="/colleges/explore">Explore colleges</Link>
            </Button>
          }
        />
      ) : (
        <CostCalculator rows={rows} initialBudgetUsd={budgetUsdOf(user.profile)} />
      )}
    </div>
  );
}

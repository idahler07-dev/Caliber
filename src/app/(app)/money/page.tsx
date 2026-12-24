
import { PageHeader } from "@/components/ui/layout";
import { FeaturePrompt } from "@/components/ui/feature-prompt";
import { CostCalculator, type MoneyRow } from "@/components/money/cost-calculator";
import { MIN_REPORTS, summarizeAid } from "@/lib/aid-outcomes";
import { budgetUsdOf } from "@/lib/budget";
import { eligibleIntlAward, intlCostOfAttendance, policyGivesAid } from "@/lib/money";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Money & aid" };

export default async function MoneyPage() {
  const user = await requireCurrentUser("/money");
  const entries = await prisma.listEntry.findMany({
    where: { userId: user.id },
    orderBy: { position: "asc" },
    select: {
      college: {
        select: {
          id: true,
          name: true,
          control: true,
          costOfAttendance: true,
          tuition: true,
          tuitionInState: true,
          roomBoardOnCampus: true,
          booksSupplies: true,
          aid: true,
        },
      },
    },
  });
  const ids = entries.map((e) => e.college.id);
  const outcomes = ids.length
    ? await prisma.aidOutcome.findMany({ where: { collegeId: { in: ids } }, select: { collegeId: true, awardUsd: true } })
    : [];
  const byCollege = new Map<string, number[]>();
  for (const o of outcomes) byCollege.set(o.collegeId, [...(byCollege.get(o.collegeId) ?? []), o.awardUsd]);

  const rows: MoneyRow[] = entries.map(({ college: c }) => {
    const sum = summarizeAid(byCollege.get(c.id) ?? []);
    const policy = c.aid?.intlAidPolicy ?? "UNKNOWN";
    const meritAidIntl = c.aid?.meritAidIntl ?? false;
    const cost = intlCostOfAttendance({
      control: c.control,
      costOfAttendance: c.costOfAttendance,
      tuitionInState: c.tuitionInState,
      tuitionOutOfState: c.tuition,
      roomBoardOnCampus: c.roomBoardOnCampus,
      booksSupplies: c.booksSupplies,
    });
    const avgAward = eligibleIntlAward({
      intlAidPolicy: policy,
      meritAidIntl,
      avgIntlAwardUsd: c.aid?.avgIntlAwardUsd ?? null,
    });
    return {
      id: c.id,
      name: c.name,
      control: c.control,
      policy,
      intlAidPolicy: policy,
      meritAidIntl,
      givesIntlAid: policyGivesAid(policy) || meritAidIntl,
      meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? false,
      costOfAttendance: cost,
      tuitionInState: c.tuitionInState,
      tuitionOutOfState: c.tuition,
      roomBoardOnCampus: c.roomBoardOnCampus,
      booksSupplies: c.booksSupplies,
      avgIntlAwardUsd: avgAward,
      isfaa: c.aid?.isfaaAccepted ?? false,
      css: c.aid?.cssProfileRequired ?? false,
      netPriceCalcUrl: c.aid?.netPriceCalcUrl ?? null,
      aidNote: c.aid?.aidDeadlineNote ?? null,
      reported: sum.shown && sum.count >= MIN_REPORTS && sum.median != null ? { median: sum.median, count: sum.count } : null,
    };
  });

  return (
    <div className="pb-14">
      <PageHeader title="Money & aid" lede="Compare yearly costs after financial aid." />
      {rows.length === 0 && (
        <div className="mt-5">
          <FeaturePrompt art="receipt" title="Compare college costs" body="Save colleges to compare yearly costs with your budget and see which aid forms you need." href="/colleges/explore" label="Explore colleges" />
        </div>
      )}
      <CostCalculator rows={rows} initialBudgetUsd={budgetUsdOf(user.profile)} />
    </div>
  );
}

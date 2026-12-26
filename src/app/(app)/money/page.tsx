import { TaskArt } from "@/components/ui/task-art";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { CostCalculator, type MoneyRow } from "@/components/money/cost-calculator";
import { MIN_REPORTS, summarizeAid } from "@/lib/aid-outcomes";
import { budgetUsdOf } from "@/lib/budget";
import { eligibleIntlAward, intlCostOfAttendance, policyGivesAid } from "@/lib/money";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Money & aid" };

export default async function MoneyPage({ searchParams }: { searchParams: Promise<{ college?: string }> }) {
  const { college } = await searchParams;
  const slug = typeof college === "string" && college.trim() ? college.trim() : null;
  const user = await requireCurrentUser("/money");
  const select = {
    id: true,
    name: true,
    control: true,
    costOfAttendance: true,
    tuition: true,
    tuitionInState: true,
    roomBoardOnCampus: true,
    booksSupplies: true,
    aid: true,
  } as const;
  // A detail link can run one calculation without changing the student's list.
  const focus = slug ? await prisma.college.findUnique({ where: { slug }, select }) : null;
  const entries = focus ? [{ college: focus }] : await prisma.listEntry.findMany({
    where: { userId: user.id },
    orderBy: { position: "asc" },
    select: { college: { select } },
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
      <PageHeader title="Money & aid" lede={focus ? focus.name : "What each college on your list may cost, and the aid forms it needs."} />
      {focus && <Link className="inline-flex min-h-11 items-center text-sm font-medium underline" href="/money">See my full list</Link>}
      {rows.length === 0 ? (
        <EmptyState
          art={<TaskArt name="aid" className="w-full max-w-[260px]" />}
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

import { TaskArt } from "@/components/ui/task-art";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { CostCalculator, type MoneyRow } from "@/components/money/cost-calculator";
import { MIN_REPORTS, summarizeAid } from "@/lib/aid-outcomes";
import { budgetUsdOf } from "@/lib/budget";
import { eligibleIntlAward, policyGivesAid } from "@/lib/money";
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
    slug: true,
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
    const avgAward = eligibleIntlAward({
      intlAidPolicy: policy,
      meritAidIntl,
      avgIntlAwardUsd: c.aid?.avgIntlAwardUsd ?? null,
    });
    return {
      id: c.id,
      slug: c.slug,
      name: c.name,
      control: c.control,
      policy,
      intlAidPolicy: policy,
      meritAidIntl,
      givesIntlAid: policyGivesAid(policy) || meritAidIntl,
      meetsFullNeedIntl: c.aid?.meetsFullNeedIntl ?? false,
      // yearlyCost applies the international tuition adjustment once.
      costOfAttendance: c.costOfAttendance,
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
    <div className="mx-auto max-w-[1060px] space-y-5">
      <PageHeader title="Money & aid" aside={focus ? (
        <Link className="inline-flex min-h-11 items-center text-sm font-medium underline" href="/money">See my full list</Link>
      ) : undefined} />
      {rows.length === 0 ? (
        <section className="relative isolate overflow-hidden rounded-[20px] border border-line bg-linear-to-br from-surface via-surface to-brand-tint p-5 sm:p-8">
          <TaskArt name="aid" className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[40%] max-w-[320px]" />
          <h2 className="max-w-[18ch] text-2xl font-semibold tracking-tight sm:text-3xl">See what college will cost you</h2>
          <Button className="mt-6 max-sm:px-3" asChild><Link href="/colleges/explore">Explore colleges</Link></Button>
        </section>
      ) : (
        <CostCalculator rows={rows} initialBudgetUsd={budgetUsdOf(user.profile)} currentYear={new Date().getFullYear()} />
      )}
    </div>
  );
}

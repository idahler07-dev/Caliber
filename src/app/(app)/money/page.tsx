import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import Image from "next/image";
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
        <section className="mt-5 flex flex-col-reverse items-center gap-3 rounded-[20px] bg-linear-to-br from-paper to-brand-tint p-5 text-center ring-1 ring-line ring-inset sm:flex-row sm:justify-between sm:gap-6 sm:p-8 sm:text-left">
          <div className="max-w-md">
            <h2 className="text-[22px] leading-tight font-semibold tracking-tight text-balance text-ink md:text-2xl">Add colleges to see costs</h2>
            <p className="mt-2 mb-5 text-[15px] leading-6 text-pretty text-ink-2">Save a college to compare its estimated cost with your budget and check which aid forms you need.</p>
            <Button asChild><Link href="/colleges/explore">Explore colleges</Link></Button>
          </div>
          <Image src="/review-art/receipt.svg" alt="" width={400} height={240} className="h-auto w-40 max-w-[250px] shrink-0 sm:w-[36%]" />
        </section>
      ) : (
        <CostCalculator rows={rows} initialBudgetUsd={budgetUsdOf(user.profile)} />
      )}
    </div>
  );
}

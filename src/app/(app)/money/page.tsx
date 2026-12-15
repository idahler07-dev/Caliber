import Link from "next/link";
import { Wallet } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { CostCalculator, type MoneyRow } from "@/components/money/cost-calculator";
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
  const rows: MoneyRow[] = entries.map(({ college: c }) => ({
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
  }));
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Money & international aid"
        lede="See what each college on your list may cost and which aid forms it needs."
      />
      {rows.length === 0 ? (
        <EmptyState
          icon={<Wallet className="size-5" aria-hidden="true" />}
          title="Add colleges to see costs"
          description="Your budget stays private to you. Add colleges from Explore to compare costs and required aid forms."
          action={
            <Button asChild>
              <Link href="/colleges/explore">Explore colleges</Link>
            </Button>
          }
        />
      ) : (
        <CostCalculator rows={rows} />
      )}
    </div>
  );
}

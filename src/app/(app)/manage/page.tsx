import Link from "next/link";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import {
  ManageConsole,
  type AdminCollegeProp,
} from "@/components/manage/manage-console";
import { listCollegesForAdmin } from "@/server/admin";
import { getAdminOverview } from "@/server/admin-overview";
import { Card } from "@/components/ui/controls";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Manage colleges" };

export default async function ManagePage() {
  const user = await requireCurrentUser("/manage");

  if (user.role !== "ADMIN") {
    return (
      <div className="space-y-8">
        <PageHeader
          kicker="Admin"
          title="College admin"
          lede="Restricted to Caliber administrators."
        />
        <EmptyState
          art="private"
          title="Admin access required"
          description="Your account does not have administrator access. Promote an account locally with pnpm db:make-admin."
          action={
            <Button asChild variant="secondary">
              <Link href="/home">Back to Home</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const [rawColleges, ov] = await Promise.all([listCollegesForAdmin(), getAdminOverview()]);

  const colleges: AdminCollegeProp[] = rawColleges.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    state: c.state,
    region: c.region,
    control: c.control,
    setting: c.setting,
    size: c.size,
    undergradCount: c.undergradCount,
    admitRate: c.admitRate,
    sat25: c.sat25,
    sat75: c.sat75,
    gpaAvg: c.gpaAvg,
    costOfAttendance: c.costOfAttendance,
    tuition: c.tuition,
    intlPercent: c.intlPercent,
    retentionRate: c.retentionRate,
    graduationRate: c.graduationRate,
    testPolicy: c.testPolicy,
    popularMajors: c.popularMajors,
    websiteUrl: c.websiteUrl,
    isSample: c.isSample,
    listCount: c._count.listEntries,
    appCount: c._count.applications,
    freshness: {
      status: c.freshness.status,
      staleCategories: c.freshness.staleCategories,
      newestCheckedAt: c.freshness.newestCheckedAt
        ? c.freshness.newestCheckedAt.toISOString()
        : null,
      daysSinceNewest: c.freshness.daysSinceNewest,
    },
    aid: c.aid
      ? {
          intlAidPolicy: c.aid.intlAidPolicy,
          meetsFullNeedIntl: c.aid.meetsFullNeedIntl,
          meritAidIntl: c.aid.meritAidIntl,
          isfaaAccepted: c.aid.isfaaAccepted,
          cssProfileRequired: c.aid.cssProfileRequired,
          cssFeeWaiverAvailable: c.aid.cssFeeWaiverAvailable,
          intlRecipientsCount: c.aid.intlRecipientsCount,
          avgIntlAwardUsd: c.aid.avgIntlAwardUsd,
          aidDeadlineNote: c.aid.aidDeadlineNote,
          netPriceCalcUrl: c.aid.netPriceCalcUrl,
        }
      : null,
    requirements: c.requirements
      ? {
          platform: c.requirements.platform,
          supplementCount: c.requirements.supplementCount,
          recCount: c.requirements.recCount,
          interviewPolicy: c.requirements.interviewPolicy,
          englishMinIelts: c.requirements.englishMinIelts,
          englishMinToefl: c.requirements.englishMinToefl,
          englishMinDet: c.requirements.englishMinDet,
          englishWaiverAvailable: c.requirements.englishWaiverAvailable,
          appFeeUsd: c.requirements.appFeeUsd,
          feeWaiverAvailable: c.requirements.feeWaiverAvailable,
          notes: c.requirements.notes,
        }
      : null,
    rounds: c.rounds.map((r) => ({
      id: r.id,
      name: r.name,
      roundType: r.roundType,
      deadlineIso: r.deadlineAt.toISOString(),
      timeRule: r.timeRule,
      collegeTimeZone: r.collegeTimeZone,
      isBinding: r.isBinding,
      isRestrictive: r.isRestrictive,
    })),
    dataSources: c.dataSources.map((s) => ({
      id: s.id,
      category: s.category,
      sourceName: s.sourceName,
      sourceUrl: s.sourceUrl,
      checkedAtIso: s.checkedAt.toISOString(),
      notes: s.notes,
    })),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Admin"
        title="College admin"
        lede="Manage source-verified college facts, stale checks, College Scorecard imports, and CDS Section H6 aid extraction."
      />
      <Card className="gap-1" data-testid="admin-overview">
        <h2 className="font-semibold">Overview</h2>
        <dl className="my-3 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Users", ov.users], ["Plus", ov.plus], ["Season Pass", ov.season],
            ["Essays", ov.essays], ["Pending deletion", ov.pendingDeletion],
            ["SAT questions reported", ov.reportedQuestions],
          ].map(([label, count]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-ink-2">{label}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{count}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t pt-3 text-sm">
          <span className="font-semibold">Cal this month</span>
          <span>{ov.cal.requests} requests</span>
          <span className="tabular-nums">${ov.cal.spendUsd.toFixed(2)} of ${ov.cal.budgetUsd.toFixed(0)} budget</span>
          {ov.cal.overBudget && <strong className="text-bad-dark">Over budget. Cal is in basic mode.</strong>}
        </div>
      </Card>
      <ManageConsole initialColleges={colleges} />
    </div>
  );
}

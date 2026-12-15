import Link from "next/link";
import { ShieldAlert } from "@/components/ui/icons";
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
          icon={<ShieldAlert className="size-5" aria-hidden="true" />}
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
        <p className="text-sm">
          {ov.users} users · {ov.plus} Plus · {ov.season} Season Pass · {ov.essays} essays · {ov.pendingDeletion} pending deletion
        </p>
        <p className="text-sm">
          Cal this month: {ov.cal.requests} requests, ${ov.cal.spendUsd.toFixed(2)} of ${ov.cal.budgetUsd.toFixed(0)} budget
          {ov.cal.overBudget ? " (over budget: Cal is in basic mode)" : ""} · {ov.reportedQuestions} SAT questions reported
        </p>
      </Card>
      <ManageConsole initialColleges={colleges} />
    </div>
  );
}

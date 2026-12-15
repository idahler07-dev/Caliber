import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Play } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { studyPlan } from "@/lib/sat/engine";
import { progress, latestEstimates, practiceQuota, reviewCounts } from "@/server/sat";
import { ScoreImport } from "@/components/sat/score-import";
import { requireCurrentUser } from "@/server/session";
import { en } from "@/messages/en";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT" };

export default async function SatOverviewPage() {
  const user = await requireCurrentUser("/sat");
  const [quota, review, prog, est] = await Promise.all([
    practiceQuota(user.id), reviewCounts(user.id), progress(user.id), latestEstimates(user.id),
  ]);
  const p = user.profile;
  const current = est.RW != null && est.MATH != null ? est.RW + est.MATH : (p?.satTakenScore ?? null);
  const plan = studyPlan({ currentScore: current, targetScore: p?.satTargetScore ?? null, testDate: p?.satTestDate ?? null });
  const official = user.testScores.filter((t) => t.testType === "SAT" && t.isOfficial).sort((a, b) => (b.takenAt?.getTime() ?? 0) - (a.takenAt?.getTime() ?? 0));
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="SAT overview"
        lede="Practice a little each day, review what you miss, and check your progress."
        aside={
          <Button asChild>
            <Link href="/sat/practice"><Play className="size-4" aria-hidden="true" />Practice</Link>
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Today</h2>
          <p className="text-sm" data-testid="today-left">
            {Number.isFinite(quota.limit) ? `${quota.left} of ${quota.limit} free questions left` : `${quota.used} answered`}
          </p>
          <Badge variant={prog.streak > 0 ? "ok" : "muted"}>{prog.streak} day streak</Badge>
        </Card>
        <Card>
          <h2 className="font-semibold">Review</h2>
          <p className="text-sm">{review.due} due now · {review.total} waiting</p>
          <Button asChild variant="secondary"><Link href="/sat/review">Open review</Link></Button>
        </Card>
        <Card>
          <h2 className="font-semibold">Plan</h2>
          <p className="text-sm" data-testid="plan-message">{plan.message}</p>
          {current != null ? <p className="text-sm text-muted-foreground">Current estimate {current}{p?.satTargetScore ? ` · target ${p.satTargetScore}` : ""}</p> : null}
        </Card>
      </div>
      <section aria-labelledby="skills" className="space-y-3">
        <h2 id="skills" className="text-lg font-semibold">Skills</h2>
        <ul className="grid gap-3 md:grid-cols-2" data-testid="skills">
          {prog.bySkill.map((s) => (
            <li key={s.slug}>
              <Card className="gap-1">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/sat/practice?skill=${s.slug}`} className="font-medium hover:underline">{s.name}</Link>
                  <Badge variant={s.label === "Strong" ? "ok" : s.label === "Improving" ? "warn" : "muted"}>{s.label}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{s.blurb}</p>
                <p className="text-sm">{s.pct === null ? "Not started" : `${s.pct}% recent accuracy · ${s.attempts} answered`}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>
      <ScoreImport scores={official.map((t) => ({ id: t.id, score: t.score, ebrw: t.ebrw, math: t.math, takenAt: t.takenAt?.toISOString() ?? null }))} />
      <div className="flex flex-wrap gap-3">
        <Button asChild variant="secondary"><Link href="/sat/tests">Practice tests</Link></Button>
        <Button asChild variant="secondary"><Link href="/sat/progress">Progress</Link></Button>
        {officialBankEnabled() ? <Button asChild variant="secondary"><Link href="/sat/official">Official questions</Link></Button> : null}
      </div>
      <Card className="bg-subtle/60 p-4 text-xs text-muted-foreground shadow-none">{en.brand.collegeBoardDisclaimer}</Card>
    </div>
  );
}

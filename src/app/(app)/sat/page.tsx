import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Cards, Clock, Exam, FileSearch, Layers, Play, Target, TrendUp } from "@/components/ui/icons";
import { MoreWays } from "@/components/sat/more-ways";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/controls";
import { CardTitle, FocusStat, MeterBar } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import { REST_DAYS, SESSIONS_PER_WEEK, studyPlan } from "@/lib/sat/engine";
import { progress, latestRanges, practiceQuota, reviewCounts, weekPlan } from "@/server/sat";
import { WeekPlan } from "@/components/sat/week-plan";
import { ScoreImport } from "@/components/sat/score-import";
import { requireCurrentUser } from "@/server/session";
import { en } from "@/messages/en";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT" };

export default async function SatOverviewPage() {
  const user = await requireCurrentUser("/sat");
  const [quota, review, prog, ranges] = await Promise.all([
    practiceQuota(user.id), reviewCounts(user.id), progress(user.id), latestRanges(user.id),
  ]);
  const p = user.profile;
  // The total comes from practice as a range; an official score the student entered is exact.
  const current = ranges.total?.mid ?? (p?.satTakenScore ?? null);
  const currentLabel = ranges.total ? `${ranges.total.low}\u2013${ranges.total.high}` : p?.satTakenScore != null ? String(p.satTakenScore) : null;
  const plan = studyPlan({ currentScore: current, targetScore: p?.satTargetScore ?? null, testDate: p?.satTestDate ?? null });
  const week = await weekPlan(user.id, { targetScore: p?.satTargetScore ?? null, testDate: p?.satTestDate ?? null, currentScore: current, reviewDue: review.due });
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
        <Card className="gap-4 p-5">
          <CardTitle
            icon={Target}
            title="Today"
            aside={<Badge variant={week.doneCount >= SESSIONS_PER_WEEK ? "ok" : "muted"}>{week.doneCount} of {SESSIONS_PER_WEEK} this week</Badge>}
          />
          <FocusStat
            label="Daily allowance"
            value={Number.isFinite(quota.limit) ? quota.left : quota.used}
            unit={Number.isFinite(quota.limit) ? `of ${quota.limit} left` : "answered"}
            line={
              <span data-testid="today-left">
                {Number.isFinite(quota.limit) ? `${quota.left} of ${quota.limit} free questions left` : `${quota.used} answered`}
              </span>
            }
          />
        </Card>
        <Card className="gap-4 p-5">
          <CardTitle icon={Clock} title="Review" />
          <FocusStat
            label="Spaced review"
            value={review.due}
            unit="due now"
            line={`${review.total} waiting across missed questions`}
          />
          <div className="mt-auto">
            <Button asChild variant="secondary" size="sm" className="w-full"><Link href="/sat/review">Open review</Link></Button>
          </div>
        </Card>
        <Card className="gap-4 p-5">
          <CardTitle icon={TrendUp} title="Plan" />
          <FocusStat
            label={ranges.total ? (ranges.fromCheck ? "Current estimate, from your free check" : "Current estimate") : "Current score"}
            value={currentLabel ?? "—"}
            unit={currentLabel != null ? "/ 1600" : undefined}
            line={
              <span data-testid="plan-message">
                {plan.message}
                {current != null && p?.satTargetScore ? ` · Target ${p.satTargetScore}` : ""}
              </span>
            }
          />
        </Card>
      </div>
      <WeekPlan
        sessions={week.sessions.map((x) => ({ key: x.key, title: x.title, detail: x.detail, href: x.href, done: x.done, progress: x.progress, questions: x.questions }))}
        done={week.doneCount}
        perWeek={SESSIONS_PER_WEEK}
        restDays={REST_DAYS}
        hasTarget={Boolean(p?.satTargetScore && p?.satTestDate)}
      />
      <section aria-labelledby="skills" className="space-y-3">
        <h2 id="skills" className="text-body font-semibold tracking-[-.01em] text-ink">Skills</h2>
        <ul className="grid gap-3 md:grid-cols-2" data-testid="skills">
          {prog.bySkill.map((s) => (
            <li key={s.slug}>
              <Card className="gap-2.5 p-5">
                <div className="flex items-center justify-between gap-2">
                  <Link href={`/sat/practice?skill=${s.slug}`} className="font-semibold text-ink hover:underline">{s.name}</Link>
                  <Badge variant={s.label === "Strong" ? "ok" : s.label === "Improving" ? "warn" : "muted"}>{s.label}</Badge>
                </div>
                <p className="text-sm text-ink-2">{s.blurb}</p>
                <MeterBar value={s.pct ?? 0} label={s.name} />
                <p className="text-xs text-muted-foreground tabular-nums">
                  {s.pct === null ? "Not started" : `${s.pct}% recent accuracy · ${s.attempts} answered`}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      </section>
      <ScoreImport scores={official.map((t) => ({ id: t.id, score: t.score, ebrw: t.ebrw, math: t.math, takenAt: t.takenAt?.toISOString() ?? null }))} />
      <MoreWays
        ways={[
          { href: "/sat/tests", title: "Practice tests", line: "Timed and adaptive, like test day", icon: Exam },
          { href: "/sat/vocab", title: "Vocab flashcards", line: "60 Words in Context terms", icon: Cards },
          { href: "/sat/bank", title: "Question bank", line: "Every skill, by level", icon: Layers },
          { href: "/sat/progress", title: "Progress", line: "Skills and why you miss questions", icon: TrendUp },
          ...(officialBankEnabled() ? [{ href: "/sat/official", title: "Official question codes", line: "Find them on the College Board bank", icon: FileSearch }] : []),
        ]}
      />
      <Card className="bg-subtle/60 p-4 text-xs text-muted-foreground shadow-none">{en.brand.collegeBoardDisclaimer}</Card>
    </div>
  );
}

import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Cards, Clock, Exam, FileSearch, Layers, Play, Target, TrendUp } from "@/components/ui/icons";
import { MoreWays } from "@/components/sat/more-ways";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import { CardTitle, FocusStat, MeterBar } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import { SectionHead } from "@/components/ui/section-head";
import { progress, latestRanges, practiceQuota, reviewCounts } from "@/server/sat";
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
  const currentLabel = ranges.total ? `${ranges.total.low}\u2013${ranges.total.high}` : p?.satTakenScore != null ? String(p.satTakenScore) : null;
  const official = user.testScores.filter((t) => t.testType === "SAT" && t.isOfficial).sort((a, b) => (b.takenAt?.getTime() ?? 0) - (a.takenAt?.getTime() ?? 0));
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="SAT overview"
        lede="Practice daily. Review what you miss."
        aside={
          <Button asChild>
            <Link href="/sat/practice"><Play className="size-4" aria-hidden="true" />Practice</Link>
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="gap-4 p-5">
          <CardTitle icon={Target} title="Today" />
          <FocusStat
            label="Questions today"
            value={Number.isFinite(quota.limit) ? quota.left : quota.used}
            unit={Number.isFinite(quota.limit) ? `of ${quota.limit} left` : "answered"}
            line={
              <span data-testid="today-left">
                {Number.isFinite(quota.limit) ? `${quota.left} of ${quota.limit} on the free plan` : `${quota.used} answered`}
              </span>
            }
          />
          {/* Today's questions as a bar, so the card shows progress instead of empty space */}
          {Number.isFinite(quota.limit) && quota.limit > 0 ? (
            <MeterBar value={(quota.used / quota.limit) * 100} label="Questions used today" tone="brand" className="mt-auto" />
          ) : null}
        </Card>
        <Card className="gap-4 p-5">
          <CardTitle icon={Clock} title="Review" />
          <FocusStat
            label="Spaced review"
            value={review.due}
            unit="due now"
            line={`${review.total} waiting`}
          />
          <div className="mt-auto">
            <Button asChild variant="secondary" size="sm" className="w-full"><Link href="/sat/review">Open review</Link></Button>
          </div>
        </Card>
        <Card className="gap-4 p-5">
          <CardTitle icon={TrendUp} title="Your score" />
          <FocusStat
            label={ranges.total ? (ranges.fromCheck ? "Current estimate, from your free check" : "Current estimate") : "Current score"}
            value={currentLabel ?? "—"}
            unit={currentLabel != null ? "/ 1600" : undefined}
            line={
              <span data-testid="plan-message">
                {p?.satTargetScore ? `Your target: ${p.satTargetScore}` : "Take a practice test to narrow your range."}
              </span>
            }
          />
        </Card>
      </div>
      <section aria-labelledby="skills">
        <SectionHead id="skills" icon="review" title="Skills" href="/sat/progress" cta="Progress" />
        <Card className="gap-0 p-0">
          <ul className="divide-y" data-testid="skills">
            {prog.bySkill.map((s) => (
              <li key={s.slug}>
                <Link href={`/sat/practice?skill=${s.slug}`} className="group grid grid-cols-[minmax(0,1fr)_160px_112px] items-center gap-5 px-5 py-3.5 text-ink no-underline hover:bg-subtle max-sm:grid-cols-[minmax(0,1fr)_auto]">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium group-hover:underline group-hover:underline-offset-4">{s.name}</span>
                    <span className="block truncate text-[13px] text-muted-foreground">{s.blurb}</span>
                  </span>
                  <MeterBar value={s.pct ?? 0} label={s.name} tone="brand" className="max-sm:hidden" />
                  <span className="text-right text-[13px] text-muted-foreground tabular-nums">
                    {s.pct === null ? "Not started" : <><span className="font-semibold text-ink">{s.pct}%</span> · {s.label}</>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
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
      <p className="text-xs text-muted-foreground">{en.brand.collegeBoardDisclaimer}</p>
    </div>
  );
}

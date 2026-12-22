import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Cards, Exam, FileSearch, Layers, Play, TrendUp } from "@/components/ui/icons";
import { MoreWays } from "@/components/sat/more-ways";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import { StudyArt } from "@/components/icons/study-art";
import { MeterBar } from "@/components/ui/data";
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
      <div className="grid gap-3 lg:grid-cols-3">
        <section className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface p-5 pr-24">
          <StudyArt name="today" className="absolute right-4 top-1/2 -z-10 size-[72px] -translate-y-1/2" />
          <h2 className="font-semibold">Today</h2>
          <p data-testid="today-left" className="my-2 text-sm text-ink-2">
            <strong className="num text-2xl text-ink">{Number.isFinite(quota.limit) ? quota.left : quota.used}</strong>{" "}
            {Number.isFinite(quota.limit) ? `of ${quota.limit} questions left` : "answered"}
          </p>
          {Number.isFinite(quota.limit) && quota.limit > 0 && <MeterBar value={quota.left / quota.limit * 100} label="Questions remaining today" tone="brand" className="max-w-[60%]" />}
        </section>
        <Link href="/sat/review" className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface p-5 pr-24 no-underline hover:bg-surface-2">
          <StudyArt name="review" className="absolute right-4 top-1/2 -z-10 size-[72px] -translate-y-1/2" />
          <h2 className="font-semibold">Review</h2>
          <p className="my-2 text-sm"><strong className="num text-2xl">{review.due}</strong> due now</p>
          <span className="text-sm font-medium">Open review →</span>
        </Link>
        <Link href="/sat/tests" className="relative isolate overflow-hidden rounded-2xl border border-line bg-surface p-5 pr-24 no-underline hover:bg-surface-2">
          <StudyArt name="progress" className="absolute right-4 top-1/2 -z-10 size-[68px] -translate-y-1/2" />
          <h2 className="font-semibold">{ranges.total ? (ranges.fromCheck ? "Current estimate, from your free check" : "Estimated score") : "Your score"}</h2>
          <p className="num my-2 text-2xl font-semibold">{currentLabel ?? "—"} {currentLabel && <span className="text-sm font-normal text-ink-muted">/ 1600</span>}</p>
          <span data-testid="plan-message" className="text-sm">{p?.satTargetScore ? `Target ${p.satTargetScore}` : "Take a practice test →"}</span>
        </Link>
      </div>
      <section aria-labelledby="skills">
        <SectionHead id="skills" icon="skills" title="Skills" href="/sat/progress" cta="Progress" />
        <Card className="gap-0 p-0">
          <ul className="divide-y" data-testid="skills">
            {prog.bySkill.map((s) => (
              <li key={s.slug}>
                <Link href={`/sat/practice?skill=${s.slug}`} className="group grid grid-cols-[minmax(0,1fr)_160px_112px] items-center gap-5 px-5 py-3.5 text-ink no-underline hover:bg-subtle max-md:grid-cols-1 max-md:gap-1 max-md:px-4">
                  <span className="min-w-0">
                    <span className="block text-sm font-medium group-hover:underline group-hover:underline-offset-4">{s.name}</span>
                    <span className="block text-[13px] text-muted-foreground">{s.blurb}</span>
                  </span>
                  <MeterBar value={s.pct ?? 0} label={s.name} tone="brand" className="max-md:hidden" />
                  <span className="md:text-right text-[13px] text-muted-foreground tabular-nums">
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

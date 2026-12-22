import Image from "next/image";
import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Cards, Exam, FileSearch, Layers, Play, TrendUp } from "@/components/ui/icons";
import { MoreWays } from "@/components/sat/more-ways";
import { MeterBar } from "@/components/ui/data";
import { Button } from "@/components/ui/button";
import { SkillGroups } from "@/components/sat/skill-groups";
import { PageHeader } from "@/components/ui/layout";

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
  const capped = Number.isFinite(quota.limit) && quota.limit > 0;
  const usedPercent = capped ? Math.min(100, quota.used / quota.limit * 100) : 0;
  const p = user.profile;
  // The total comes from practice as a range; an official score the student entered is exact.
  const currentLabel = ranges.total ? `${ranges.total.low}\u2013${ranges.total.high}` : p?.satTakenScore != null ? String(p.satTakenScore) : null;
  const official = user.testScores.filter((t) => t.testType === "SAT" && t.isOfficial).sort((a, b) => (b.takenAt?.getTime() ?? 0) - (a.takenAt?.getTime() ?? 0));
  return (
    <div className="space-y-6">
      <PageHeader title="SAT overview" />
      <div className="grid gap-3 lg:grid-cols-2">
        <section className="flex items-center justify-between gap-4 rounded-[20px] bg-linear-to-br from-tint-sand to-win-tint/35 p-5 md:p-6">
          <div className="min-w-0 flex-1">
            <h2 className="text-[13px] font-semibold text-win-ink">Today</h2>
            <p className="mt-1 text-sm text-ink-2"><strong className="num text-3xl font-semibold text-ink">{quota.used}</strong> {capped ? `of ${quota.limit} answered` : "answered"}</p>
            {capped && (
              <div className="mt-2 max-w-56">
                <MeterBar label="Daily questions used" tone="brand" value={usedPercent} className="bg-[#a4b1c3]" />
                <p data-testid="today-left" className="sr-only">{quota.left} of {quota.limit} left</p>
              </div>
            )}
            <Button asChild className="mt-4 px-3 text-sm">
              <Link href="/sat/practice"><Play className="size-4" aria-hidden="true" />{capped && quota.left < 5 ? "Practice" : "Start 5 questions"}</Link>
            </Button>
          </div>
          <Image alt="" src="/scenes/study.svg" width={160} height={140} className="w-[29%] max-w-36" />
        </section>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <Link href="/sat/review" className="rounded-2xl border p-4 no-underline hover:bg-subtle">
            <h2 className="text-sm font-medium">Review</h2>
            {!review.due ? <p className="mt-1 text-sm text-ink-2">Missed questions appear here.</p> : <p className="num my-1 text-lg font-semibold sm:text-xl">{review.due} <span className="text-sm font-normal text-ink-2">due</span></p>}
          </Link>
          <Link href="/sat/tests" className="rounded-2xl border p-4 no-underline hover:bg-subtle">
            <h2 className="text-sm font-medium">{ranges.total ? (ranges.fromCheck ? "Current estimate, from your free check" : "Estimate") : "Your score"}</h2>
            <p className="num my-1 text-lg font-semibold sm:text-xl">{currentLabel ?? "Take a test"}</p>
            <span data-testid="plan-message" className="text-[13px] text-ink-2">{p?.satTargetScore ? `Target ${p.satTargetScore}` : currentLabel ? "Practice tests" : "Get a score estimate"}</span>
          </Link>
        </div>
      </div>
      <section aria-labelledby="skills">
        <div className="mb-3 flex justify-between"><h2 id="skills" className="text-lg font-semibold">Skills</h2><Link href="/sat/progress" className="text-sm font-medium">Progress →</Link></div>
        <SkillGroups skills={prog.bySkill} />
      </section>
      <ScoreImport scores={official.map((t) => ({ id: t.id, score: t.score, ebrw: t.ebrw, math: t.math, takenAt: t.takenAt?.toISOString() ?? null }))} />
      <MoreWays
        ways={[
          { href: "/sat/tests", title: "Practice tests", line: "Timed and adaptive, like test day", icon: Exam },
          { href: "/sat/vocab", title: "Vocab flashcards", line: "60 Words in Context terms", icon: Cards },
          { href: "/sat/bank", title: "Question bank", line: "Every skill, by level", icon: Layers },
          { href: "/sat/progress", title: "Progress", line: "Skills and why you miss questions", icon: TrendUp },
          ...(officialBankEnabled() ? [{ href: "/sat/official", title: "Official question codes", line: "College Board bank", icon: FileSearch }] : []),
        ]}
      />
      <p className="text-xs text-muted-foreground">{en.brand.collegeBoardDisclaimer}</p>
    </div>
  );
}

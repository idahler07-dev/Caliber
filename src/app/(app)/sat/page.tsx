import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Cards, Exam, FileSearch, Layers, Play, TrendUp } from "@/components/ui/icons";
import { MoreWays } from "@/components/sat/more-ways";
import { Button } from "@/components/ui/button";
import { SkillGroups } from "@/components/sat/skill-groups";
import { StudyImage } from "@/components/icons/study-image";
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
    <div className="space-y-6">
      <PageHeader title="SAT overview" />
      <div className="grid gap-3 lg:grid-cols-2">
        <section className="flex items-center justify-between gap-2 rounded-[22px] bg-[#ffebd9] p-5 md:p-6">
          <div className="min-w-0 flex-1">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#b63000]">Today</h2>
            <p className="my-2 text-sm text-ink-2"><strong className="num text-3xl text-ink">{quota.used}</strong> answered</p>
            {Number.isFinite(quota.limit) && quota.limit > 0 && (
              <>
                <MeterBar value={Math.min(100, quota.used / quota.limit * 100)} label="Daily questions used" tone="brand" />
                <p data-testid="today-left" className="mt-2 text-[13px] text-ink-2">{quota.left} of {quota.limit} left</p>
              </>
            )}
            <Button asChild className="mt-4">
              <Link href="/sat/practice"><Play className="size-4" aria-hidden="true" />Practice</Link>
            </Button>
          </div>
          <StudyImage name="sunrise" className="w-[38%] max-w-44" />
        </section>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
          <Link href="/sat/review" className="flex items-center justify-between rounded-2xl border p-4 no-underline hover:bg-subtle">
            <div><h2 className="text-sm font-medium">Review</h2>
              <p className="num mt-1 text-xl font-semibold">{review.due} <span className="text-sm font-normal">due</span></p>
            </div>
            <StudyImage name="cards" className="hidden size-16 lg:block" />
          </Link>
          <Link href="/sat/tests" className="rounded-2xl border p-4 no-underline hover:bg-subtle">
            <h2 className="text-sm font-medium">{ranges.total ? (ranges.fromCheck ? "Current estimate, from your free check" : "Estimate") : "Your score"}</h2>
            <p className="num my-1 text-lg font-semibold sm:text-xl">{currentLabel ?? "—"}</p>
            <span data-testid="plan-message" className="text-[13px] text-ink-2">{p?.satTargetScore ? `Target ${p.satTargetScore}` : "Take a test"}</span>
          </Link>
        </div>
      </div>
      <section aria-labelledby="skills">
        <SectionHead id="skills" icon="skills" title="Skills" href="/sat/progress" cta="Progress" />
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

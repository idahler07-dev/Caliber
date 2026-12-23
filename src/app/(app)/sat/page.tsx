import Link from "next/link";
import { officialBankEnabled } from "@/lib/sat/official";
import { Play } from "@/components/ui/icons";
import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { SkillGroups } from "@/components/sat/skill-groups";
import { MeterBar } from "@/components/ui/data";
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
  const p = user.profile;
  // The total comes from practice as a range; an official score the student entered is exact.
  const currentLabel = ranges.total ? `${ranges.total.low}\u2013${ranges.total.high}` : p?.satTakenScore != null ? String(p.satTakenScore) : null;
  const official = user.testScores.filter((t) => t.testType === "SAT" && t.isOfficial).sort((a, b) => (b.takenAt?.getTime() ?? 0) - (a.takenAt?.getTime() ?? 0));
  const limited = Number.isFinite(quota.limit) && quota.limit > 0;
  return (
    <div className="mx-auto max-w-[1000px] space-y-6 md:space-y-8">
      <PageHeader title="SAT overview" />
      <div className="grid gap-3 lg:grid-cols-[3fr_2fr] lg:gap-4">
        <section className="flex items-center justify-between rounded-[20px] bg-linear-to-br from-surface-2 via-[#fff6ea] to-[#ffdab4] py-6 pl-5 md:py-8 md:pl-8">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-semibold tracking-tight">Daily practice</h2>
            <p className="mt-3 text-sm text-ink-2"><strong className="num text-3xl font-semibold text-ink">{quota.used}</strong> answered</p>
            {limited && (
              <div className="mt-3 max-w-56">
                <MeterBar value={quota.used / quota.limit * 100} label="Daily questions used" tone="brand" className="bg-ink/10" />
                <p data-testid="today-left" className="num mt-2 text-[13px] text-ink-2">{quota.left} of {quota.limit} left today</p>
              </div>
            )}
            <Button asChild className="mt-5 min-h-11 max-[370px]:px-3">
              <Link href="/sat/practice"><Play className="size-4" aria-hidden="true" />Practice</Link>
            </Button>
          </div>
          <Image src="/review-art/daily.svg" alt="" width={400} height={240} className="h-auto w-[48%] max-w-72" />
        </section>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 lg:gap-4">
          <Link href="/sat/review" className="flex min-w-0 items-center justify-between rounded-2xl border border-line px-4 py-4 no-underline hover:bg-surface-2 md:px-5">
            <div>
              <h2 className="flex items-center gap-1 text-sm font-medium text-ink-2">Review <ChevronRight aria-hidden="true" size={15} /></h2>
              <p className="num mt-2 text-2xl font-semibold">{review.due ? <>{review.due} <span className="text-sm font-normal text-ink-2">due</span></> : <span className="block text-sm font-medium text-ink">All caught up</span>}</p>
            </div>
            <Image src="/review-art/marked.svg" alt="" width={400} height={240} className="hidden h-auto w-[35%] max-w-32 sm:block" />
          </Link>
          <Link href="/sat/tests" className="flex min-w-0 items-center justify-between rounded-2xl border border-line px-4 py-4 no-underline hover:bg-surface-2 md:px-5">
            <div>
              <h2 className="flex items-center gap-1 text-sm font-medium text-ink-2">{ranges.total ? "Estimate" : "SAT score"} <ChevronRight aria-hidden="true" size={15} /></h2>
              {currentLabel && <p className="num mt-1 text-lg font-semibold tracking-tight sm:text-2xl">{currentLabel}</p>}
              {ranges.total && ranges.fromCheck && <p className="text-[13px] text-ink-2">From your free check</p>}
              <p data-testid="plan-message" className="mt-2 text-sm font-medium text-ink">{p?.satTargetScore ? `Target ${p.satTargetScore}` : "Take a test"}</p>
            </div>
            <Image src="/review-art/test.svg" alt="" width={400} height={240} className="hidden h-auto w-[35%] max-w-32 sm:block" />
          </Link>
        </div>
      </div>
      <section aria-labelledby="skills">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 id="skills" className="text-xl font-semibold tracking-tight">Skills</h2>
          <Link href="/sat/progress" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-ink-2 no-underline hover:underline">
            Progress <ChevronRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <SkillGroups skills={prog.bySkill} />
      </section>
      <ScoreImport scores={official.map((t) => ({ id: t.id, score: t.score, ebrw: t.ebrw, math: t.math, takenAt: t.takenAt?.toISOString() ?? null }))} />
      <nav aria-label="More ways to practice" className="flex flex-wrap gap-x-6 border-t border-line pt-2 text-sm font-medium">
        {[
          ["/sat/bank", "Question bank"],
          ["/sat/tests", "Practice tests"],
          ["/sat/vocab", "Vocab flashcards"],
          ...(officialBankEnabled() ? [["/sat/official", "Official question codes"]] : []),
        ].map(([href, title]) => (
          <Link key={href} href={href} className="inline-flex min-h-11 items-center gap-1 text-ink-2 no-underline hover:underline">
            {title} <ChevronRight aria-hidden="true" size={15} />
          </Link>
        ))}
      </nav>
      <p className="text-xs text-muted-foreground">{en.brand.collegeBoardDisclaimer}</p>
    </div>
  );
}

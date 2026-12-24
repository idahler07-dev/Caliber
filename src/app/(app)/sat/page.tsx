import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { safeTimeZone } from "@/lib/deadlines";
import { officialBankEnabled } from "@/lib/sat/official";
import { ChevronRight, Flag } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { AnswerArt } from "@/components/sat/answer-art";
import { GoalSheet } from "@/components/sat/goal-sheet";
import { progress, latestRanges, practiceQuota, reviewCounts } from "@/server/sat";
import { ScoreImport } from "@/components/sat/score-import";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT" };

const card = "min-w-0 rounded-[20px] border border-line bg-surface";
const quiet = "inline-flex min-h-11 items-center text-sm font-medium text-ink-2 no-underline hover:underline";

function Bar({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-track">
      <span className="block h-full rounded-full bg-ink" style={{ width: value + "%" }} />
    </span>
  );
}

export default async function SatOverviewPage() {
  const user = await requireCurrentUser("/sat");
  const [quota, review, prog, ranges] = await Promise.all([
    practiceQuota(user.id),
    reviewCounts(user.id),
    progress(user.id),
    latestRanges(user.id),
  ]);
  const p = user.profile;
  const today = formatInTimeZone(new Date(), safeTimeZone(user.timeZone, "UTC"), "yyyy-MM-dd");
  const date = p?.satTestDate?.toISOString().slice(0, 10) ?? "";
  const days = date && date >= today ? Math.round((Date.parse(date) - Date.parse(today)) / 86400000) : null;
  const official = user.testScores
    .filter((t) => t.testType === "SAT" && t.isOfficial)
    .sort((a, b) => (b.takenAt?.getTime() ?? 0) - (a.takenAt?.getTime() ?? 0));
  const exact = p?.satTakenScore ?? official[0]?.score;
  const breakdown = official.find((t) => t.score === exact);
  const total = ranges.total ? `${ranges.total.low}–${ranges.total.high}` : exact;
  const ranked = prog.bySkill.filter((s) => s.attempts >= 5 && s.pct !== null).sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));
  const start = new URLSearchParams({ start: "1", count: "5" });
  if (ranked.length)
    start.set(
      "skills",
      ranked
        .slice(0, 2)
        .map((s) => s.slug)
        .join(","),
    );
  const count = Math.min(5, quota.left);
  const done = quota.used >= 5;
  return (
    <div className="space-y-5">
      <PageHeader title="SAT overview" />
      <div className="grid items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section
          aria-labelledby="daily-set"
          className="relative isolate flex min-h-[240px] flex-col justify-center overflow-hidden rounded-[22px] bg-surface-2 p-5 sm:p-7"
        >
          <AnswerArt className="pointer-events-none absolute -right-5 bottom-0 -z-10 w-[48%] sm:-right-7 sm:w-[45%]" />
          <h2 id="daily-set" className="text-sm font-medium text-ink-2">
            Today
          </h2>
          <p className="mt-2 text-[clamp(20px,2vw,26px)] leading-tight font-semibold tracking-tight">
            {done ? (
              "Done for today"
            ) : (
              <>
                5 questions,
                <br /> about 7 minutes
              </>
            )}
          </p>
          <div role="img" aria-label={Math.min(5, quota.used) + " of 5 questions answered today"} className="mt-4 flex gap-2">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className={"size-5 rounded-full border-2 " + (i < quota.used ? "border-ink bg-ink" : "border-ink-muted")}
              />
            ))}
          </div>
          {quota.tier === "FREE" && quota.left <= 5 && (
            <p data-testid="today-left" className="mt-2 text-sm text-ink-2">
              {quota.left} left today
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-1">
            {count ? (
              <Button asChild className="px-4">
                <Link href={"/sat/practice?" + start.toString()}>{done ? "Do " + count + " more" : "Start 5 questions"}</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/sat/review">Review questions</Link>
              </Button>
            )}
            <Button asChild variant="ghost" className="px-3 max-sm:absolute max-sm:top-3 max-sm:right-2">
              <Link href="/sat/practice">Customize</Link>
            </Button>
          </div>
        </section>
        <aside className="grid min-w-0 gap-3 sm:grid-cols-2 lg:row-span-2 lg:grid-cols-1">
          <section className={card + " relative px-5 pt-4 pb-2"}>
            <Flag aria-hidden="true" className="absolute top-4 right-4 size-9 rounded-xl bg-surface-2 p-2 text-ink-2" />
            <h2 className="pr-10 text-lg leading-tight font-semibold tracking-tight">
              {days === null
                ? "When’s your SAT?"
                : days === 0
                  ? "SAT today"
                  : days + " " + (days === 1 ? "day" : "days") + " left"}
            </h2>
            {days !== null && (
              <p className="mt-1 text-sm text-ink-2">{formatInTimeZone(date + "T00:00:00Z", "UTC", "MMMM d, yyyy")}</p>
            )}
            {p?.satTargetScore && <p className="mt-1 text-sm text-ink-2">Target {p.satTargetScore}</p>}
            <GoalSheet date={date} today={today} target={p?.satTargetScore ?? null} />
          </section>
          {total ? (
            <section className={card + " p-5 pb-2"}>
              <h2 className="text-sm font-medium text-ink-2">
                {ranges.total ? (ranges.fromCheck ? "Current estimate, from your free check" : "Estimated score") : "Your score"}
              </h2>
              <p className="num text-3xl font-semibold tracking-tight">{total}</p>
              {(["RW", "MATH"] as const).map((section) => {
                const range = ranges[section];
                const value = ranges.total ? range?.mid : section === "RW" ? breakdown?.ebrw : breakdown?.math;
                if (!value) return null;
                return (
                  <div key={section} className="mt-3 space-y-1.5">
                    <p className="flex justify-between gap-2 text-[13px]">
                      <span>{section === "RW" ? "Reading and Writing" : "Math"}</span>
                      <span className="num">{ranges.total && range ? range.low + "–" + range.high : value}</span>
                    </p>
                    <Bar value={value / 8} />
                  </div>
                );
              })}
              <Link className={quiet + " mt-1"} href="/sat/progress">
                See progress
              </Link>
            </section>
          ) : (
            <Link
              href="/sat/tests"
              className={
                card +
                " flex min-h-20 items-center justify-between gap-2 px-5 py-4 text-sm font-medium no-underline hover:bg-surface-2"
              }
            >
              Take a test to see your score <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>
          )}
          <div className="min-w-0 space-y-2">
            <ScoreImport
              scores={official.map((t) => ({
                id: t.id,
                score: t.score,
                ebrw: t.ebrw,
                math: t.math,
                takenAt: t.takenAt?.toISOString() ?? null,
              }))}
            />
            {officialBankEnabled() && (
              <Link className={quiet} href="/sat/official">
                Official question codes
              </Link>
            )}
          </div>
        </aside>
        <section aria-labelledby="skills" className="min-w-0 lg:col-start-1 lg:row-start-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="skills" className="text-xl font-semibold tracking-tight">
              Skills
            </h2>
            <div className="flex gap-5">
              <Link href="/sat/review" className={quiet}>
                {review.due > 0 ? `Review ${review.due} due` : "Review"}
              </Link>
              <Link href="/sat/vocab" className={quiet}>
                Vocab
              </Link>
            </div>
          </div>
          <div data-testid="skills" className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {(["RW", "MATH"] as const).map((section) => (
              <div key={section} className={card + " px-4"}>
                <h3 className="py-4 text-sm font-semibold">{section === "RW" ? "Reading and Writing" : "Math"}</h3>
                <ul>
                  {prog.bySkill
                    .filter((s) => s.section === section)
                    .map((s) => (
                      <li key={s.slug} className="border-t border-line-subtle">
                        <Link
                          href={"/sat/practice?skill=" + s.slug}
                          className="flex min-h-14 items-center justify-between gap-3 py-2 text-sm text-ink no-underline hover:underline"
                        >
                          <span>
                            {s.name}
                            {s.slug === ranked[0]?.slug && <span className="block text-xs text-ink-2">Weakest</span>}
                          </span>
                          {s.attempts >= 5 && s.pct !== null ? (
                            <span className="grid w-16 shrink-0 gap-1.5 text-right text-[13px] tabular-nums">
                              {s.pct}%<Bar value={s.pct} />
                            </span>
                          ) : (
                            <span className="text-[13px] text-ink-2">Practice</span>
                          )}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

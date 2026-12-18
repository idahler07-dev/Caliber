import Link from "next/link";
import { CollegeLogo } from "@/components/ui/data";
import { formatInTimeZone } from "date-fns-tz";
import { ArrowRight, Check, ChevronRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Columns, Grow, Tile } from "@/components/ui/bento";
import { PageHeader } from "@/components/ui/layout";
import { CategoryTag } from "@/components/ui/states";
import { QuickListToggle } from "@/components/colleges/quick-list-toggle";
import { buildAdmissionsRoadmap } from "@/lib/admissions/evaluation";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { evaluateCollegeFit, suggestColleges, type CollegeFitInput, type StudentFitInput } from "@/lib/admissions/suggestions";
import { daysLeft } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { listDeadlines } from "@/server/deadlines";
import { latestRanges, practiceQuota, reviewCounts } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";
import { en } from "@/messages/en";

/*
 * Home (Dec 18 redesign, design/REDESIGN.md): two columns on laptop, one on phone.
 * Main: the one dark Next step with the one main action, then Colleges for you and
 * Deadlines as rows. Side: the roadmap and one SAT panel. Each fact shows once:
 * no second "profile strength" tile repeating the next step, no illustrations
 * in empty panels, just one line and a link.
 */

export const dynamic = "force-dynamic";

function getGreetingAndDate(timeZone: string) {
  const now = new Date();
  let tz = timeZone || "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = "UTC";
  }

  const hourStr = formatInTimeZone(now, tz, "H");
  const hour = Number(hourStr);
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = formatInTimeZone(now, tz, "EEEE, MMM d");
  return { greeting, dateLabel, tz };
}

function formatMoney(usd: number | null): string {
  if (usd === null) return en.brand.notVerified;
  return `$${usd.toLocaleString("en-US")}/yr`;
}

function formatAdmitOneIn(rate: number | null | undefined): string {
  if (rate == null || rate <= 0) return en.brand.notVerified;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac <= 0) return en.brand.notVerified;
  const pct = Math.round(frac * 100);
  return pct < 1 ? "<1%" : `${pct}%`;
}

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const [colleges, deadlines, satQuota, satReview, satEst, tests, attempts, signals] = await Promise.all([
    prisma.college.findMany({ include: { aid: true }, orderBy: { name: "asc" } }),
    listDeadlines(user.id),
    practiceQuota(user.id),
    reviewCounts(user.id),
    latestRanges(user.id),
    prisma.satTest.findMany({
      where: { userId: user.id, status: "DONE", scoreEstimate: { not: null } },
      orderBy: { finishedAt: "desc" },
      take: 6,
      select: { section: true, scoreEstimate: true, finishedAt: true, startedAt: true },
    }),
    prisma.satAttempt.findMany({ where: { userId: user.id, createdAt: { gte: weekAgo } }, select: { createdAt: true, timeMs: true } }),
    loadAdmissionsSignals(user.id),
  ]);
  const onList = new Set(signals.listIds);
  const roadmap = buildAdmissionsRoadmap(toEvaluationInput(user, signals));

  const displayName = user.profile?.preferredName ?? user.name ?? "Student";
  const { greeting, dateLabel, tz } = getGreetingAndDate(user.timeZone);
  const now = new Date();

  const upcoming = deadlines
    .filter((d) => !d.completed)
    .slice(0, 3)
    .map((d) => ({ id: d.id, title: d.title, category: d.category, days: daysLeft(d.dueAt, now, tz), shortDate: formatInTimeZone(d.dueAt, tz, "MMM d") }));

  const profileSummary = computeProfileCompletion({
    ageConfirmedAt: user.ageConfirmedAt,
    preferredName: user.profile?.preferredName ?? user.name,
    gradeLevel: user.profile?.gradeLevel,
    graduationYear: user.profile?.graduationYear,
    country: user.profile?.country,
    budgetBand: user.profile?.budgetBand,
    intendedMajor: user.profile?.intendedMajor,
    satStatus: user.profile?.satStatus,
    satTakenScore: user.profile?.satTakenScore,
    satTargetScore: user.profile?.satTargetScore,
    gpaNormalized4: user.profile?.gpaNormalized4,
    gpaRaw: user.profile?.gpaRaw,
    englishTestType: user.profile?.englishTestType,
    studyWindow: user.profile?.studyWindow,
    activitiesCount: user.activities.length,
    honorsCount: user.honors.length,
    listCount: user._count.listEntries,
  });

  const studentFit: StudentFitInput = {
    satScore: user.profile?.satTakenScore ?? null,
    gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
    intendedMajor: user.profile?.intendedMajor ?? null,
    budgetBand: user.profile?.budgetBand ?? null,
    country: user.profile?.country ?? null,
    preferredSize: user.preference?.preferredSize ?? null,
    preferredSetting: user.preference?.preferredSetting ?? null,
    preferredRegions: user.preference?.preferredRegions ?? [],
  };
  const fitInputs: CollegeFitInput[] = colleges.map((c) => ({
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
    admitRate: c.admitRate,
    sat25: c.sat25,
    sat75: c.sat75,
    gpaAvg: c.gpaAvg,
    costOfAttendance: c.costOfAttendance,
    testPolicy: c.testPolicy,
    popularMajors: c.popularMajors,
    aid: c.aid
      ? { intlAidPolicy: c.aid.intlAidPolicy, meetsFullNeedIntl: c.aid.meetsFullNeedIntl, meritAidIntl: c.aid.meritAidIntl, isfaaAccepted: c.aid.isfaaAccepted, avgIntlAwardUsd: c.aid.avgIntlAwardUsd }
      : null,
  }));
  const matches = suggestColleges(studentFit, fitInputs, 9);
  const counts = (["REACH", "MATCH", "SAFETY"] as const).map((k) => [k, matches.filter((m) => m.fit.category === k).length] as const);

  // the next step: the first setup step left, else the nearest deadline, else the college list
  const nextItem = profileSummary.checklist.find((item) => !item.done) ?? null;
  const nearest = upcoming[0];
  const next = nextItem
    ? { kicker: "Finish setting up", title: nextItem.title, href: nextItem.href, cta: "Continue", minutes: nextItem.minutes }
    : nearest
      ? { kicker: nearest.category, title: nearest.title, href: "/deadlines", cta: "Open deadlines", minutes: null }
      : { kicker: "Colleges", title: "Review your matched colleges", href: "/colleges/explore", cta: "Explore colleges", minutes: null };
  const doneShare = (profileSummary.stage2CompleteCount / Math.max(1, profileSummary.stage2TotalCount)) * 100;

  // score estimate: both sections from finished practice tests
  // Shown as ranges, never one number (issue 63); the chart keeps each test's middle value as a trend.
  const span = (r?: { low: number; high: number }) => (r ? `${r.low}\u2013${r.high}` : null);
  const total = span(satEst.total);
  const history = [...tests].reverse().map((t) => ({
    label: `${t.section === "MATH" ? "M" : "RW"} ${formatInTimeZone(t.finishedAt ?? t.startedAt, tz, "MMM d")}`,
    value: t.scoreEstimate ?? 0,
  }));

  // SAT this week: minutes practised each day, today last
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 86_400_000);
    return { key: formatInTimeZone(d, tz, "yyyy-MM-dd"), label: formatInTimeZone(d, tz, "EEEEE") };
  });
  const minutes = new Map<string, number>();
  for (const a of attempts) {
    const k = formatInTimeZone(a.createdAt, tz, "yyyy-MM-dd");
    minutes.set(k, (minutes.get(k) ?? 0) + a.timeMs / 60_000);
  }
  const week = days.map((d) => ({ label: d.label, value: Math.round(minutes.get(d.key) ?? 0) }));
  const weekTotal = week.reduce((s, d) => s + d.value, 0);
  const limited = Number.isFinite(satQuota.limit);

  const quiet = (line: string, href: string, cta: string) => (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-1">
      <span className="text-sm text-muted-foreground">{line}</span>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-ink no-underline hover:underline hover:underline-offset-4">
        {cta}
        <ChevronRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );

  return (
    <div className="pb-14">
      <PageHeader kicker={dateLabel} title={`${greeting}, ${displayName}`} />

      <div className="grid grid-cols-1 items-start gap-4 pt-8 max-md:pt-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-5">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          {/* Next step: the one dark panel, the one main action */}
          <section aria-label="Next step" className="relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-[24px] bg-ink p-6 text-white max-sm:p-5 sm:p-7">
            <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-sky/45 blur-[80px]" />
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/4 size-64 rounded-full bg-ok-dot/20 blur-[80px]" />
            <div className="relative flex items-baseline justify-between gap-3">
              <h2 className="text-sm font-medium text-white/60">Next step</h2>
              <span className="text-[13px] text-white/60 tabular-nums">
                {profileSummary.stage2CompleteCount} of {profileSummary.stage2TotalCount} set up
              </span>
            </div>
            <div className="relative">
              <div className="text-[28px] leading-9 font-semibold tracking-[-.03em] max-sm:text-[22px] max-sm:leading-7">{next.title}</div>
              <div className="mt-1 text-sm text-white/60">
                {next.minutes != null ? `About ${next.minutes} minutes. ${next.kicker}.` : nearest ? `Due ${nearest.shortDate}` : next.kicker}
              </div>
            </div>
            <div role="img" aria-label={`${Math.round(doneShare)}% set up`} className="relative h-1 overflow-hidden rounded-full bg-white/15">
              <Grow to={doneShare} className="bg-sky" />
            </div>
            <div className="relative">
              <Button asChild size="lg" className="bg-white text-ink shadow-none hover:bg-white/90 max-sm:w-full">
                <Link href={next.href}>
                  {next.cta}
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>

          {/* Colleges for you: the matches as rows */}
          <Tile title="Colleges for you">
            {matches.length === 0 ? (
              quiet("No matches yet.", "/colleges/explore", "Open Explore")
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm tabular-nums">
                    {counts.map(([k, n]) => (
                      <span key={k} className="inline-flex items-center gap-2 text-ink">
                        <CategoryTag category={k} />
                        <span className="text-muted-foreground">{n}</span>
                      </span>
                    ))}
                  </div>
                  <Link href="/colleges/explore" className="inline-flex items-center gap-1 text-sm font-medium text-ink no-underline hover:underline hover:underline-offset-4">
                    All {colleges.length.toLocaleString("en-US")}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                <ul className="-mb-2 flex flex-col divide-y border-t">
                  {matches.map(({ college, fit }) => {
                    const full = evaluateCollegeFit(studentFit, college);
                    return (
                      <li key={college.id} className="flex items-center gap-3">
                        <Link href={`/colleges/${college.slug}`} className="group flex min-w-0 flex-1 items-center gap-4 py-3 text-ink no-underline">
                          <CollegeLogo name={college.name} size={44} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-ink group-hover:underline group-hover:underline-offset-4">{college.name}</span>
                            <span className="block truncate text-[13px] text-muted-foreground">
                              {college.city}, {college.state} · {formatAdmitOneIn(college.admitRate)} admitted · {formatMoney(college.costOfAttendance ?? null)}
                            </span>
                          </span>
                          <span className="hidden shrink-0 sm:inline-flex">
                            <CategoryTag category={fit.category} />
                          </span>
                          <span className="w-11 shrink-0 text-right text-sm font-medium text-ink tabular-nums" title="Fit">
                            {full.fitScore != null ? `${full.fitScore}%` : "—"}
                          </span>
                        </Link>
                        <QuickListToggle collegeId={college.id} collegeName={college.name} initiallyAdded={onList.has(college.id)} className="shrink-0" />
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </Tile>

          {/* Deadlines as rows: date, what, when */}
          <Tile title="Deadlines">
            {upcoming.length === 0 ? (
              quiet("Add colleges to your list and their deadlines appear here.", "/colleges/explore", "Build your list")
            ) : (
              <ul className="-my-1 flex flex-col divide-y">
                {upcoming.map((d) => {
                  const soon = d.days <= 3;
                  return (
                    <li key={d.id}>
                      <Link href="/deadlines" className="flex items-center gap-4 py-3 text-ink no-underline hover:text-ink-2">
                        <span className="w-16 shrink-0 text-[17px] font-medium tracking-[-.01em] text-ink tabular-nums">{d.shortDate}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm text-ink">{d.title}</span>
                          <span className="block truncate text-[13px] text-muted-foreground">{d.category}</span>
                        </span>
                        <span className={cn("shrink-0 text-[13px] tabular-nums", soon ? "font-medium text-bad-dark" : "text-muted-foreground")}>
                          {d.days < 0 ? "Overdue" : d.days === 0 ? "Today" : d.days === 1 ? "Tomorrow" : `In ${d.days} days`}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Tile>
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          {/* Admissions roadmap: the six stages in order, the next one as the link */}
          <Tile title="Admissions roadmap">
            <div className="-mt-2 text-[13px] text-muted-foreground tabular-nums">{roadmap.doneCount} of 6 stages</div>
            <ol className="flex flex-col gap-2.5" aria-label={`${roadmap.doneCount} of 6 stages done`}>
              {roadmap.stages.map((stage) => {
                const isNext = roadmap.next?.id === stage.id;
                return (
                  <li key={stage.id} className="flex items-center gap-2.5 text-sm">
                    {stage.done ? (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-ok-dot text-ok-ink">
                        <Check className="size-2.5" bold aria-hidden="true" />
                      </span>
                    ) : (
                      <span aria-hidden="true" className={cn("size-4 shrink-0 rounded-full", isNext ? "shadow-[inset_0_0_0_1.5px_var(--sky)]" : "shadow-[inset_0_0_0_1.5px_var(--input)]")} />
                    )}
                    <span className={cn("min-w-0 flex-1 truncate", stage.done ? "text-muted-foreground line-through decoration-input" : isNext ? "font-medium text-ink" : "text-ink-2")}>{stage.title}</span>
                    <span className="sr-only">{stage.done ? "Done" : isNext ? "Next" : "Not started"}</span>
                  </li>
                );
              })}
            </ol>
          </Tile>

          {/* SAT: the estimate, today's questions, one button */}
          <Tile title="SAT">
            <div className="grid grid-cols-2 gap-4">
              <div className="min-w-0">
                <div className="text-[13px] text-muted-foreground">Estimate</div>
                <div className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-.03em] text-sky-text tabular-nums">{total ?? "—"}</div>
              </div>
              <div className="min-w-0 border-l pl-4">
                <div className="text-[13px] text-muted-foreground">{limited ? "Left today" : "Done today"}</div>
                <div className="mt-0.5 text-[24px] leading-8 font-semibold tracking-[-.03em] text-ink tabular-nums">{limited ? satQuota.left : satQuota.used}</div>
              </div>
            </div>
            {history.length >= 2 && (
              <Columns
                label={`Practice test section scores: ${history.map((h) => `${h.label} ${h.value}`).join(", ")}`}
                data={history}
                min={200}
                max={800}
                height={96}
                values="highlight"
                axis="ends"
                highlightIndex={history.length - 1}
              />
            )}
            <div className="text-[13px] text-muted-foreground">
              {total == null ? "Take a practice test for an estimate." : satEst.fromCheck ? "From your free SAT check." : "From your latest practice tests."}{" "}
              {satReview.due > 0 ? `${satReview.due} to review.` : ""} <span className="tabular-nums">{weekTotal} min</span> this week.
            </div>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/sat/practice">Practice</Link>
            </Button>
          </Tile>
        </div>
      </div>
    </div>
  );
}

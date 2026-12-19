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
import { suggestColleges, type CollegeFitInput, type StudentFitInput } from "@/lib/admissions/suggestions";
import { daysLeft } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { listDeadlines, upcomingListRoundDeadlines } from "@/server/deadlines";
import { collegeWhere, countColleges, dedupeColleges } from "@/server/college-scope";
import { formatAdmitRate } from "@/lib/college-format";
import { latestRanges, practiceQuota, reviewCounts } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

/*
 * Home (Dec 19 overhaul): 65/35 on laptop. Left: Colleges for you as a
 * table, then upcoming deadlines (from the saved colleges when nothing is
 * tracked yet). Right: setup progress, SAT readiness, the roadmap stepper.
 * Older notes (Dec 18 redesign, design/REDESIGN.md): two columns on laptop, one on phone.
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

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  const where = await collegeWhere();
  const [allColleges, collegeTotal, deadlines, listRounds, satQuota, satReview, satEst, tests, attempts, signals] = await Promise.all([
    prisma.college.findMany({ where, include: { aid: true }, orderBy: { name: "asc" } }),
    countColleges(),
    listDeadlines(user.id),
    upcomingListRoundDeadlines(user.id),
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
  const colleges = dedupeColleges(allColleges);
  const onList = new Set(signals.listIds);
  const roadmap = buildAdmissionsRoadmap(toEvaluationInput(user, signals));

  const displayName = user.profile?.preferredName ?? user.name ?? "Student";
  const { greeting, dateLabel, tz } = getGreetingAndDate(user.timeZone);
  const now = new Date();

  const tracked = deadlines
    .filter((d) => !d.completed && d.dueAt.getTime() >= now.getTime() - 86_400_000)
    .slice(0, 4)
    .map((d) => ({ id: d.id, title: d.title, category: d.category === "application" ? "Application" : d.category, days: daysLeft(d.dueAt, now, tz), shortDate: formatInTimeZone(d.dueAt, tz, "MMM d") }));
  // Nothing tracked yet: read the rounds of the colleges already on the list.
  const upcoming = tracked.length
    ? tracked
    : listRounds.rows.map((d) => ({ id: d.id, title: d.title, category: d.category, days: daysLeft(d.dueAt, now, tz), shortDate: formatInTimeZone(d.dueAt, tz, "MMM d") }));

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
  const usd = (n: number | null | undefined) => (n != null ? `$${n.toLocaleString("en-US")}` : null);

  return (
    <div className="pb-14">
      <PageHeader kicker={dateLabel} title={`${greeting}, ${displayName}`} />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] lg:gap-5">
        <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
          {/* Colleges for you: a table on laptop, full-width rows on phone */}
          <Tile title="Colleges for you" className="max-md:-mx-4 max-md:rounded-none max-md:border-x-0 max-md:px-4">
            {matches.length === 0 ? (
              quiet("No matches yet.", "/colleges/explore", "Open Explore")
            ) : (
              <>
                <div className="-mt-1 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    {counts.map(([k, n]) => (
                      <span key={k} className="num inline-flex items-center gap-1.5 text-ink">
                        <CategoryTag category={k} />
                        <span className="text-muted-foreground">{n}</span>
                      </span>
                    ))}
                  </div>
                  <Link href="/colleges/explore" className="num inline-flex items-center gap-1 text-sm font-medium text-ink no-underline hover:underline hover:underline-offset-4">
                    All {collegeTotal.toLocaleString("en-US")}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                <div role="table" aria-label="Colleges for you" className="-mx-5 -mb-5 max-sm:-mx-4 max-sm:-mb-4">
                  <div role="row" className="hidden h-9 grid-cols-[minmax(0,1fr)_80px_64px_96px_32px] items-center gap-4 border-y border-line bg-tile px-5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase md:grid">
                    <span role="columnheader">College</span>
                    <span role="columnheader">Fit</span>
                    <span role="columnheader" className="text-right">Admit</span>
                    <span role="columnheader" className="text-right">Cost / yr</span>
                    <span role="columnheader" className="sr-only">List</span>
                  </div>
                  {matches.map(({ college, fit }) => (
                    <div role="row" key={college.id} className="border-b border-line-subtle px-5 py-3 last:border-b-0 max-sm:px-4 md:grid md:grid-cols-[minmax(0,1fr)_80px_64px_96px_32px] md:items-center md:gap-4 md:py-2.5">
                      <div role="cell" className="flex min-w-0 items-start gap-3 md:items-center">
                        <CollegeLogo name={college.name} size={36} />
                        <Link href={`/colleges/${college.slug}`} className="t-row min-w-0 flex-1 pt-0.5 text-ink no-underline hover:underline hover:underline-offset-4 max-md:line-clamp-2 md:pt-0">
                          {college.name}
                          <span className="block text-[13px] font-normal tracking-normal text-muted-foreground max-md:hidden">{college.city}, {college.state}</span>
                        </Link>
                        <span className="md:hidden">
                          <QuickListToggle collegeId={college.id} collegeName={college.name} initiallyAdded={onList.has(college.id)} />
                        </span>
                      </div>
                      <p className="num mt-1 text-[13px] text-muted-foreground md:hidden">
                        {[`${college.city}, ${college.state}`, formatAdmitRate(college.admitRate) ? `${formatAdmitRate(college.admitRate)} admit` : null, usd(college.costOfAttendance) ? `${usd(college.costOfAttendance)} COA` : null].filter(Boolean).join(" · ")}
                      </p>
                      <div className="mt-1.5 md:hidden"><CategoryTag category={fit.category} /></div>
                      <div role="cell" className="max-md:hidden"><CategoryTag category={fit.category} /></div>
                      <div role="cell" className="num text-right text-sm font-medium text-ink max-md:hidden">{formatAdmitRate(college.admitRate) ?? "—"}</div>
                      <div role="cell" className="num text-right text-sm font-medium text-ink max-md:hidden">{usd(college.costOfAttendance) ?? "—"}</div>
                      <div role="cell" className="flex justify-end max-md:hidden">
                        <QuickListToggle collegeId={college.id} collegeName={college.name} initiallyAdded={onList.has(college.id)} />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Tile>

          {/* Upcoming deadlines: date, what, when */}
          <Tile title="Upcoming deadlines" className="max-md:-mx-4 max-md:rounded-none max-md:border-x-0 max-md:px-4">
            {upcoming.length === 0 ? (
              listRounds.listCount > 0
                ? quiet("No upcoming deadlines for the colleges on your list.", "/deadlines", "Open deadlines")
                : quiet("Add colleges to your list and their deadlines appear here.", "/colleges/explore", "Build your list")
            ) : (
              <ul className="-my-1 flex flex-col divide-y divide-line-subtle">
                {upcoming.map((d) => {
                  const soon = d.days <= 3;
                  return (
                    <li key={d.id}>
                      <Link href="/deadlines" className="flex items-center gap-4 py-3 text-ink no-underline hover:text-ink-2">
                        <span className="num w-14 shrink-0 text-[15px] font-semibold tracking-[-.01em] text-ink">{d.shortDate}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm text-ink">{d.title}</span>
                          <span className="block text-[13px] text-muted-foreground">{d.category}</span>
                        </span>
                        <span className={cn("num shrink-0 text-[13px]", soon ? "font-semibold text-accent-brand-hover" : "text-muted-foreground")}>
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

        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-[68px] lg:gap-5">
          {/* Setup progress: compact, the one next action */}
          <section aria-label="Next step" className="rounded-[12px] border border-line bg-white p-5 max-sm:p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="t-h2 text-ink">Setup</h2>
              <span className="num text-[13px] text-muted-foreground">
                {profileSummary.stage2CompleteCount} of {profileSummary.stage2TotalCount} done
              </span>
            </div>
            <div role="img" aria-label={`${Math.round(doneShare)}% set up`} className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-soft">
              <Grow to={doneShare} className="bg-ink" />
            </div>
            <div className="mt-4 text-[13px] text-muted-foreground">Next step</div>
            <div className="t-row mt-0.5 text-ink">{next.title}</div>
            <div className="mt-0.5 text-[13px] text-muted-foreground">
              {next.minutes != null ? `About ${next.minutes} min` : nearest ? `Due ${nearest.shortDate}` : next.kicker}
            </div>
            <Button asChild className="mt-4 w-full">
              <Link href={next.href}>
                {next.cta}
                <ArrowRight />
              </Link>
            </Button>
          </section>

          {/* SAT readiness: the estimate, today's questions, one button */}
          <Tile title="SAT readiness">
            <div className="grid grid-cols-2 gap-4">
              <div className="min-w-0">
                <div className="text-[13px] text-muted-foreground">Estimate</div>
                <div className="num mt-0.5 text-[24px] leading-8 font-semibold tracking-[-.03em] text-ink">{total ?? "—"}</div>
              </div>
              <div className="min-w-0 border-l border-line pl-4">
                <div className="text-[13px] text-muted-foreground">{limited ? "Left today" : "Done today"}</div>
                <div className="num mt-0.5 text-[24px] leading-8 font-semibold tracking-[-.03em] text-ink">{limited ? satQuota.left : satQuota.used}</div>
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
              {satReview.due > 0 ? `${satReview.due} to review.` : ""} <span className="num">{weekTotal} min</span> this week.
            </div>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/sat/practice">Practice</Link>
            </Button>
          </Tile>

          {/* Admissions roadmap: the six stages in order, done in ink, next in orange */}
          <Tile title="Admissions roadmap">
            <div className="num -mt-2 text-[13px] text-muted-foreground">{roadmap.doneCount} of 6 stages</div>
            <ol className="relative flex flex-col gap-3" aria-label={`${roadmap.doneCount} of 6 stages done`}>
              <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7.5px] w-px bg-line" />
              {roadmap.stages.map((stage) => {
                const isNext = roadmap.next?.id === stage.id;
                return (
                  <li key={stage.id} className="relative flex items-center gap-2.5 text-sm">
                    {stage.done ? (
                      <span className="grid size-4 shrink-0 place-items-center rounded-full bg-ink text-white">
                        <Check className="size-2.5" aria-hidden="true" />
                      </span>
                    ) : (
                      <span aria-hidden="true" className={cn("grid size-4 shrink-0 place-items-center rounded-full bg-white", isNext ? "shadow-[inset_0_0_0_1.5px_var(--accent-brand)]" : "shadow-[inset_0_0_0_1.5px_var(--border-strong)]")}>
                        {isNext ? <span className="size-1.5 rounded-full bg-accent-brand" /> : null}
                      </span>
                    )}
                    <span className={cn("min-w-0 flex-1", stage.done ? "text-muted-foreground" : isNext ? "font-semibold text-ink" : "text-ink-2")}>{stage.title}</span>
                    <span className="sr-only">{stage.done ? "Done" : isNext ? "Next" : "Not started"}</span>
                  </li>
                );
              })}
            </ol>
          </Tile>
        </div>
      </div>
    </div>
  );
}

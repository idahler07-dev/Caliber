import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { ArrowRight, Calendar, Chalkboard, Check, ChevronRight, GoalFlag, GraduationCap, TrendUp, User } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CRing } from "@/components/ui/c-ring";
import { Big, Columns, Grow, Tile } from "@/components/ui/bento";
import { CollegeLogo } from "@/components/ui/data";
import { EmptyState } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/layout";
import { Cal } from "@/components/ui/cal";
import { AffordabilityBadge, CategoryTag } from "@/components/ui/states";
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
 * Home, the kit's Quiet bento (design/preview, HomeScreen): one dark Next step tile with the one main
 * action, the score estimate as practice-test columns, deadlines as rows, SAT today with the week as
 * minute columns, profile strength as a ring. One idea per tile, a number or a true-scale chart first.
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
  if (frac >= 0.67) return `${Math.round(frac * 100)}%`;
  const denom = Math.max(1, Math.round(1 / frac));
  return `1 in ${denom}`;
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
  const sections = [
    { label: "Reading and Writing", value: span(satEst.RW) },
    { label: "Math", value: span(satEst.MATH) },
  ];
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
  const activeDays = week.filter((d) => d.value > 0).length;
  const weekMax = Math.max(30, ...week.map((d) => d.value));
  const limited = Number.isFinite(satQuota.limit);

  return (
    <div className="pb-14">
      <PageHeader kicker={dateLabel} title={`${greeting}, ${displayName}`} lede={nextItem ? "Let's finish setting you up." : undefined} aside={<Cal size={56} follow alive title="Cal, your Caliber counselor and tutor" className="max-md:hidden" />} />

      <div className="grid grid-cols-1 gap-4 pt-8 max-md:pt-5 sm:grid-flow-row-dense sm:grid-cols-2 lg:grid-cols-3">
        {/* Next step: the one dark tile, the one main action */}
        <section aria-label="Next step" className="flex min-w-0 flex-col gap-5 rounded-[20px] bg-ink p-6 text-white max-sm:p-5 sm:col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-medium text-white/70">Next step</h2>
            <span className="text-[13px] text-white/60">{next.kicker}</span>
          </div>
          <div className="text-[26px] leading-8 font-medium tracking-[-.025em] max-sm:text-[22px] max-sm:leading-7">{next.title}</div>
          <div className="grid grid-cols-2 gap-6 border-t border-white/15 pt-4 max-sm:gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex items-baseline gap-1.5">
                <span className="text-[22px] font-medium tracking-[-.02em] tabular-nums">{profileSummary.stage2CompleteCount}</span>
                <span className="text-[13px] text-white/60">of {profileSummary.stage2TotalCount} setup steps</span>
              </div>
              <div role="img" aria-label={`${Math.round(doneShare)}% set up`} className="relative h-1.5 overflow-hidden rounded-full bg-white/15">
                <Grow to={doneShare} className="bg-white" />
              </div>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5 border-l border-white/15 pl-6 max-sm:pl-4">
              {next.minutes != null ? (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[22px] font-medium tracking-[-.02em] tabular-nums">{next.minutes}</span>
                    <span className="text-[13px] text-white/60">minutes</span>
                  </div>
                  <span className="text-[13px] text-white/60">Sharpens your fit</span>
                </>
              ) : nearest ? (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[22px] font-medium tracking-[-.02em] tabular-nums">{Math.max(0, nearest.days)}</span>
                    <span className="text-[13px] text-white/60">{nearest.days === 1 ? "day left" : "days left"}</span>
                  </div>
                  <span className="text-[13px] text-white/60">Due {nearest.shortDate}</span>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[22px] font-medium tracking-[-.02em] tabular-nums">{matches.length}</span>
                    <span className="text-[13px] text-white/60">colleges for you</span>
                  </div>
                  <span className="text-[13px] text-white/60">From your answers</span>
                </>
              )}
            </div>
          </div>
          <div>
            <Button asChild size="lg" className="bg-white text-ink shadow-none hover:bg-white/90 max-sm:w-full">
              <Link href={next.href}>
                {next.cta}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </section>

        {/* Score estimate: practice tests as columns, the two sections under it */}
        <Tile icon={TrendUp} title="Score estimate" className="lg:row-span-2">
          {total == null && history.length === 0 ? (
            <EmptyState className="flex-1 justify-center py-6" art="chart" artSize="sm" title="No estimate yet" line="Take a practice test and your score estimate shows here." action={<Button asChild variant="secondary"><Link href="/sat/tests">Take a practice test</Link></Button>} />
          ) : (
            <div className="flex flex-1 flex-col gap-5">
              <div className="min-w-0">
                <Big unit={total != null ? "of 1600" : undefined}>{total ?? "—"}</Big>
                <div className="mt-1 text-[13px] text-muted-foreground">{total != null ? (satEst.fromCheck ? "A range, from your free SAT check" : "A range, from your latest practice tests") : "Finish both sections for a total"}</div>
              </div>
              {history.length >= 2 && (
                <Columns
                  label={`Practice test section scores: ${history.map((h) => `${h.label} ${h.value}`).join(", ")}`}
                  data={history}
                  min={200}
                  max={800}
                  height={132}
                  values="highlight"
                  axis="ends"
                  highlightIndex={history.length - 1}
                />
              )}
              <dl className="mt-auto flex flex-col divide-y border-t">
                {sections.map((x) => (
                  <div key={x.label} className="flex items-center gap-3 py-3 last:pb-0">
                    <dt className="min-w-0 flex-1 truncate text-sm text-ink-2">{x.label}</dt>
                    <dd className="text-sm font-medium text-ink tabular-nums">{x.value ?? <span className="font-normal text-muted-foreground">Not yet</span>}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </Tile>

        {/* Deadlines as rows: date, what, when */}
        <Tile icon={Calendar} title="Deadlines" className="sm:col-span-2">
          {upcoming.length === 0 ? (
            <EmptyState className="py-6" art="schedule" artSize="sm" title="No deadlines yet" line="Add colleges to your list and their deadlines show up here." action={<Button asChild variant="secondary"><Link href="/colleges/explore">Build your list</Link></Button>} />
          ) : (
            <ul className="-mt-1 flex flex-col divide-y">
              {upcoming.map((d) => {
                const soon = d.days <= 3;
                return (
                  <li key={d.id}>
                    <Link href="/deadlines" className="flex items-center gap-4 py-3 text-ink no-underline last:pb-0 hover:text-ink-2">
                      <span className="w-16 shrink-0 text-[17px] font-medium tracking-[-.01em] text-ink tabular-nums">{d.shortDate}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm text-ink">{d.title}</span>
                        <span className="block truncate text-[13px] text-muted-foreground">{d.category}</span>
                      </span>
                      <span className={cn("flex shrink-0 items-center gap-1.5 text-[13px] tabular-nums", soon ? "font-medium text-bad-dark" : "text-muted-foreground")}>
                        {soon && <span aria-hidden="true" className="size-2 rounded-full bg-bad-dot" />}
                        {d.days < 0 ? "Overdue" : d.days === 0 ? "Today" : d.days === 1 ? "Tomorrow" : `In ${d.days} days`}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Tile>

        {/* SAT practice today, with the week as minute columns */}
        <Tile icon={Chalkboard} title="SAT today">
          <Big unit={limited ? `of ${satQuota.limit} questions left` : "questions today"}>{limited ? satQuota.left : satQuota.used}</Big>
          <div className="text-[13px] text-muted-foreground">
            {satReview.due} {satReview.due === 1 ? "question" : "questions"} to review
          </div>
          <div className="mt-auto flex flex-col gap-1">
            <Columns
              label={`Minutes practised each day this week: ${weekTotal} minutes on ${activeDays} of 7 days`}
              data={week}
              max={weekMax}
              height={72}
              values="none"
              axis="all"
              tones={week.map((d, i) => (i === week.length - 1 ? "bg-track shadow-[inset_0_0_0_1.5px_var(--ink)]" : d.value ? "bg-ink" : "bg-track"))}
              highlightIndex={week.length - 1}
            />
            <div className="text-[13px] text-muted-foreground">
              <span className="font-medium text-ink tabular-nums">{weekTotal} min</span> this week · {activeDays} of 7 days
            </div>
          </div>
          <Button asChild variant="secondary" className="w-full">
            <Link href="/sat/practice">Start today&apos;s set</Link>
          </Button>
        </Tile>

        {/* Profile strength */}
        <Tile icon={User} title="Profile strength">
          <div className="flex items-center gap-4">
            <CRing value={profileSummary.percent / 100} size={64} label title={`Profile strength ${profileSummary.percent}%`} />
            <div className="flex flex-col gap-0.5">
              <span className="text-[17px] font-medium text-ink">
                {profileSummary.stage2CompleteCount} of {profileSummary.stage2TotalCount} parts
              </span>
              <span className="text-[13px] text-muted-foreground">{profileSummary.topFixes[0] ?? "Your profile is complete"}</span>
            </div>
          </div>
          {nextItem && (
            <Link href={nextItem.href} className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-sm text-ink no-underline hover:text-ink-2">
              <span>{nextItem.title}</span>
              <span className="flex items-center gap-1 text-[13px] text-muted-foreground tabular-nums">
                {nextItem.minutes} min <ChevronRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          )}
        </Tile>

        {/* Admissions roadmap: the six stages in order, the next one as the link */}
        <Tile icon={GoalFlag} title="Admissions roadmap">
          <Big unit="of 6 stages">{roadmap.doneCount}</Big>
          <ol className="flex flex-col gap-2" aria-label={`${roadmap.doneCount} of 6 stages done`}>
            {roadmap.stages.map((stage) => {
              const isNext = roadmap.next?.id === stage.id;
              return (
                <li key={stage.id} className="flex items-center gap-2.5 text-sm">
                  {stage.done ? (
                    <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                      <Check className="size-2.5" bold aria-hidden="true" />
                    </span>
                  ) : (
                    <span aria-hidden="true" className={cn("size-4 shrink-0 rounded-full", isNext ? "shadow-[inset_0_0_0_1.5px_var(--ink)]" : "shadow-[inset_0_0_0_1.5px_var(--input)]")} />
                  )}
                  <span className={cn("min-w-0 flex-1 truncate", stage.done ? "text-ink-2" : isNext ? "font-medium text-ink" : "text-muted-foreground")}>{stage.title}</span>
                  <span className="sr-only">{stage.done ? "Done" : isNext ? "Next" : "Not started"}</span>
                </li>
              );
            })}
          </ol>
          {roadmap.next ? (
            <Link href={roadmap.next.href} className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-sm text-ink no-underline hover:text-ink-2">
              <span className="min-w-0">
                <span className="block truncate">{roadmap.next.title}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{roadmap.next.line}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          ) : (
            <div className="mt-auto border-t pt-4 text-[13px] text-muted-foreground">Every stage is under way. Keep your checklists moving.</div>
          )}
        </Tile>

        {/* Colleges for you: the matches as rows */}
        <Tile icon={GraduationCap} title="Colleges for you" className="sm:col-span-2 lg:col-span-3">
          {matches.length === 0 ? (
            <EmptyState className="py-6" art="saved" artSize="sm" title="No colleges yet" line="Open Explore to see every college we have." action={<Button asChild variant="secondary"><Link href="/colleges/explore">Open Explore</Link></Button>} />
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
                <Button asChild variant="ghost" size="sm">
                  <Link href="/colleges/explore">
                    Explore all {colleges.length.toLocaleString("en-US")}
                    <ChevronRight />
                  </Link>
                </Button>
              </div>
              <ul className="flex flex-col divide-y border-t">
                {matches.map(({ college, fit }) => {
                  const full = evaluateCollegeFit(studentFit, college);
                  return (
                    <li key={college.id} className="flex items-center gap-3">
                      <Link href={`/colleges/${college.slug}`} className="group flex min-w-0 flex-1 items-center gap-4 py-3 text-ink no-underline">
                        <CollegeLogo name={college.name} size={36} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink group-hover:underline group-hover:underline-offset-4">{college.name}</span>
                          <span className="block truncate text-[13px] text-muted-foreground">
                            {college.city}, {college.state} · {formatAdmitOneIn(college.admitRate)} get in · {formatMoney(college.costOfAttendance ?? null)}
                          </span>
                        </span>
                        <span className="hidden shrink-0 items-center gap-4 sm:flex">
                          <AffordabilityBadge risk={fit.affordabilityRisk} />
                          <CategoryTag category={fit.category} />
                        </span>
                        <span className="w-12 shrink-0 text-right text-sm font-medium text-ink tabular-nums">{full.fitScore != null ? `${full.fitScore}%` : "—"}</span>
                        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 max-sm:hidden" aria-hidden="true" />
                      </Link>
                      <QuickListToggle collegeId={college.id} collegeName={college.name} initiallyAdded={onList.has(college.id)} className="shrink-0" />
                    </li>
                  );
                })}
              </ul>
              <p className="text-[13px] text-muted-foreground">{en.brand.nonAdmissionDisclaimer}</p>
            </>
          )}
        </Tile>
      </div>
    </div>
  );
}

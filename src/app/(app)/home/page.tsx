import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { Check, ChevronRight } from "@/components/ui/icons";
import { CountUp } from "@/components/ui/kit";
import { CollegeLogo } from "@/components/ui/data";
import { AskCalLink } from "@/components/ui/ask-cal-link";
import { CollegeArt } from "@/components/home/art";
import { CardHeading } from "@/components/home/card-heading";
import { HomeMark } from "@/components/home/marks";
import { SectionHead } from "@/components/ui/section-head";
import { ToolCards } from "@/components/home/tool-cards";
import { HomeHero } from "@/components/home/hero";
import { buildAdmissionsRoadmap } from "@/lib/admissions/evaluation";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { evaluateCollegeFit, type CollegeFitInput, type StudentFitInput } from "@/lib/admissions/suggestions";
import { daysLeft, safeTimeZone } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { listDeadlines, upcomingListRoundDeadlines } from "@/server/deadlines";
import { latestRanges, progress, reviewCounts, weekPlan } from "@/server/sat";
import { sectionOf } from "@/lib/sat/skills";
import { requireCurrentUser } from "@/server/session";

/*
 * Home, round 2 (Dec 21, Daler: "too empty compared to OnePrep, needs visuals and
 * proper structure, sizes, spacing"). Measured from OnePrep's home at 1440:
 * a 940px column; a warm band behind the greeting; greeting row with the one
 * action on the left and the SAT countdown on the right; one big hero card (our
 * next steps with Cal on his stage, where OnePrep has its Pro banner); then
 * two columns (7/5) with section headings outside the cards: this week's
 * practice beside score tiles and a 2x2 analytics grid; my colleges with logos
 * beside upcoming deadlines; the admissions roadmap as a stepper across the bottom.
 */

export const dynamic = "force-dynamic";

function clock(timeZone: string) {
  const tz = safeTimeZone(timeZone, "UTC");
  const hour = Number(formatInTimeZone(new Date(), tz, "H"));
  const greeting = hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return { greeting, dateLabel: formatInTimeZone(new Date(), tz, "EEEE, MMMM d"), tz };
}

function daysUntilUtcDate(target: Date, now: Date, studentTimeZone: string): number {
  const [ty, tm, td] = formatInTimeZone(target, "UTC", "yyyy-MM-dd").split("-").map(Number);
  const [ny, nm, nd] = formatInTimeZone(now, studentTimeZone, "yyyy-MM-dd").split("-").map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(ny, nm - 1, nd)) / 86_400_000);
}

const CARD = "overflow-hidden rounded-[16px] border border-line bg-surface";
const when = (d: number) => (d < 0 ? "Overdue" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`);

const ASK = ["Is my college list balanced?", "What should I do this week?", "How do I raise my Reading score?"];

const SAY: Record<string, string> = {
  gpa: "I’ll use your grades to group your colleges into reach, match and safety.",
  sat: "Add your SAT score, or take my 10-minute check for an estimate.",
  english: "Add your English test, or a waiver if your school gives one.",
  activities: "Add your activities and I'll read your profile with you.",
  list: "Save a few colleges and I'll keep track of their deadlines.",
};

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const [deadlines, listRounds, satReview, satEst, signals, prog] = await Promise.all([
    listDeadlines(user.id),
    upcomingListRoundDeadlines(user.id),
    reviewCounts(user.id),
    latestRanges(user.id),
    loadAdmissionsSignals(user.id),
    progress(user.id),
  ]);
  const [listColleges, week] = await Promise.all([
    signals.listIds.length ? prisma.college.findMany({ where: { id: { in: signals.listIds } }, include: { aid: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
    weekPlan(user.id, {
      targetScore: user.profile?.satTargetScore ?? null,
      testDate: user.profile?.satTestDate ?? null,
      currentScore: user.profile?.satTakenScore ?? null,
      reviewDue: satReview.due,
    }),
  ]);
  const roadmap = buildAdmissionsRoadmap(toEvaluationInput(user, signals));
  const firstName = (user.profile?.preferredName ?? user.name ?? "").trim().split(/\s+/)[0] || "there";
  const { greeting, dateLabel, tz } = clock(user.timeZone);
  const now = new Date();

  // deadlines: what the student tracks, else the rounds of the colleges on the list
  const tracked = deadlines
    .filter((d) => !d.completed && d.dueAt.getTime() >= now.getTime() - 86_400_000)
    .map((d) => ({ id: d.id, title: d.title, category: d.category === "application" ? "Application" : d.category, days: daysLeft(d.dueAt, now, tz), date: d.dueAt }));
  const upcoming = (tracked.length ? tracked : listRounds.rows.map((d) => ({ id: d.id, title: d.title, category: d.category, days: daysLeft(d.dueAt, now, tz), date: d.dueAt }))).slice(0, 4);
  const satDays = user.profile?.satTestDate ? daysUntilUtcDate(user.profile.satTestDate, now, tz) : null;
  const satDate = user.profile?.satTestDate && satDays !== null && satDays >= 0 ? user.profile.satTestDate : null;

  const setup = computeProfileCompletion({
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

  // My colleges: sorted into Reach / Match / Safety with the same fit rules as Explore
  const student: StudentFitInput = {
    satScore: user.profile?.satTakenScore ?? null,
    gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
    intendedMajor: user.profile?.intendedMajor ?? null,
    budgetBand: user.profile?.budgetBand ?? null,
    budgetUsd: user.profile?.budgetUsd ?? null,
    country: user.profile?.country ?? null,
    preferredSize: user.preference?.preferredSize ?? null,
    preferredSetting: user.preference?.preferredSetting ?? null,
    preferredRegions: user.preference?.preferredRegions ?? [],
  };
  const mine = listColleges.map((c) => ({
    college: c,
    fit: evaluateCollegeFit(student, {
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
      openAdmission: c.openAdmission,
      sat25: c.sat25,
      sat75: c.sat75,
      gpaAvg: c.gpaAvg,
      costOfAttendance: c.costOfAttendance,
      tuitionInState: c.tuitionInState,
      tuitionOutOfState: c.tuition,
      roomBoardOnCampus: c.roomBoardOnCampus,
      booksSupplies: c.booksSupplies,
      testPolicy: c.testPolicy,
      popularMajors: c.popularMajors,
      aid: c.aid
        ? { intlAidPolicy: c.aid.intlAidPolicy, meetsFullNeedIntl: c.aid.meetsFullNeedIntl, meritAidIntl: c.aid.meritAidIntl, isfaaAccepted: c.aid.isfaaAccepted, avgIntlAwardUsd: c.aid.avgIntlAwardUsd }
        : null,
    } satisfies CollegeFitInput),
  }));
  const FIT = {
    REACH: { label: "Reach", dot: "bg-bad-dot" },
    MATCH: { label: "Match", dot: "bg-warn-dot" },
    SAFETY: { label: "Safety", dot: "bg-ok-dot" },
  } as const;
  const tally = (Object.keys(FIT) as (keyof typeof FIT)[]).map((k) => ({ key: k, ...FIT[k], n: mine.filter((m) => m.fit.category === k).length }));
  const order = { REACH: 0, MATCH: 1, SAFETY: 2 } as const;
  const shown = [...mine].sort((a, b) => order[a.fit.category as keyof typeof order] - order[b.fit.category as keyof typeof order]).slice(0, 4);

  // the hero: setup steps while any are left, else this week's practice
  const left = setup.checklist.filter((s) => !s.done);
  const firstLeft = left[0];
  const hero = firstLeft
    ? {
        title: `Profile setup · ${setup.stage2CompleteCount} of ${setup.stage2TotalCount} done`,
        steps: setup.checklist.map((s) => ({ id: s.id, title: s.title, href: s.href, done: s.done, minutes: s.minutes })),
        cta: { label: "Continue", href: firstLeft.href },
        say: SAY[firstLeft.id] ?? "One step at a time. I'm here if you get stuck.",
      }
    : {
        title: week.sessions.some(s => !s.done) ? "Up next this week" : "Weekly practice complete",
        steps: week.sessions.filter(s => !s.done).slice(0, 1).map((s) => ({ id: s.key, title: s.title, href: s.href, done: s.done })),
        cta: { label: "Start practice", href: week.sessions.find((s) => !s.done)?.href ?? "/sat/practice" },
        say: "Short sets every day beat one long night. Let's go.",
      };

  const span = (r?: { low: number; high: number }) => (r ? `${r.low}\u2013${r.high}` : null);
  const estimate = span(satEst.total);
  const target = user.profile?.satTargetScore ?? null;
  const classOf = user.profile?.graduationYear;
  const sessions = week.sessions;
  const chip = (s: (typeof sessions)[number]) =>
    s.kind === "review" ? "Review" : s.kind === "test" ? "Test" : s.skill ? (sectionOf(s.skill) === "MATH" ? "Math" : "R&W") : "Practice";
  const stats: { label: string; value: string; href?: string }[] = [
    { label: "Questions", value: String(prog.total) },
    { label: "Accuracy", value: prog.accuracy == null ? "—" : `${prog.accuracy}%` },
    { label: "Day streak", value: String(prog.streak) },
    { label: "To review", value: String(satReview.due), href: "/sat/review" },
  ];

  return (
    <div className="relative pb-20">
      <div className="@container relative mx-auto max-w-[1000px] pt-4 md:pt-6">
        {/* greeting and the SAT countdown */}
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.025em] text-ink max-md:text-[28px] max-md:leading-9">
              {greeting}, <span className="text-ink-muted">{firstName}</span>
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-[15px] text-ink-muted">
              {dateLabel}
              {classOf ? <span className="num rounded-full border border-line bg-surface px-2 py-px text-[12px] text-ink-2">Class of &rsquo;{String(classOf).slice(-2)}</span> : null}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
          <section aria-label="SAT countdown" className="shrink-0">
            {satDate && <p className="text-sm text-ink-muted">SAT countdown</p>}
            {satDate ? (
              <>
                <p className="mt-1 flex items-baseline gap-1.5">
                  <span className="num text-[30px] leading-9 font-semibold tracking-[-0.03em] text-ink">
                    <CountUp to={Math.max(0, satDays ?? 0)} />
                  </span>
                  <span className="text-[15px] text-ink-muted">days</span>
                </p>
                <p className="num text-[14px] text-ink-2">{formatInTimeZone(satDate, "UTC", "EEEE, MMMM d")}</p>
              </>
            ) : (
              <>
                <Link href="/profile" className="inline-flex h-11 items-center rounded-full bg-surface-2 px-4 text-[14px] font-medium text-ink no-underline hover:bg-surface-3">
                  Set SAT date
                </Link>
              </>
            )}
          </section>
          <AskCalLink />
          </div>
        </header>

        <div className="mt-5">
          <HomeHero title={hero.title} steps={hero.steps} cta={hero.cta} say={hero.say} />
        </div>

        <ToolCards
          target={target}
          testDate={user.profile?.satTestDate?.toISOString().slice(0, 10) ?? ""}
        />

        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-6 @min-[630px]:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* this week's practice */}
          <section aria-label="Weekly practice" className={CARD}>
            <CardHeading scene="practice" title="Weekly practice" detail={`${week.doneCount} of ${week.sessions.length} done`} href="/sat" action="SAT" />
            <ul className="divide-y divide-line-subtle">
              {sessions.map((s, index) => (
                <li key={s.key}>
                  <Link href={s.href} className="group flex items-center gap-3 px-4 py-3 no-underline hover:bg-surface-2/60 max-sm:px-4">
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", s.done ? "bg-ok-ink text-white" : "num text-sm font-medium text-ink-muted")}>
                      {s.done ? <><Check className="size-3" aria-hidden="true" /><span className="sr-only">Completed</span></> : String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("text-[15px]", s.done ? "text-ink-muted" : "font-medium text-ink")}>{s.title}</span>
                      </span>
                      <span className="mt-0.5 block text-[13px] text-ink-muted">{["Math","R&W"].includes(chip(s)) ? chip(s) + " · " : ""}{s.detail}</span>
                    </span>
                    <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-surface-2 px-3 max-sm:bg-transparent max-sm:px-0 text-[13px] font-medium text-ink group-hover:bg-action group-hover:text-on-action sm:inline-flex">
                      {s.done ? "Again" : "Start"}
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* scores and analytics */}
          <div className="flex flex-col gap-5">
            <section aria-label="SAT scores" className={CARD}>
              <CardHeading scene="scores" title="Scores" href="/sat/progress" action="Progress" />
              <div className="grid grid-cols-[1.15fr_1fr] divide-x divide-line-subtle">
                <Link href={estimate ? "/sat/progress" : "/sat/tests"} className="flex flex-col justify-center gap-1 p-4 no-underline hover:bg-surface-2">
                  <p className="text-sm text-ink-muted">Estimate</p>
                  {estimate ? <p className="num text-[clamp(18px,2.6cqw,26px)] font-semibold tracking-tight text-ink">{estimate}</p> :
                    <p className="text-[15px] font-semibold text-ink">Take a test <ChevronRight className="inline size-4" aria-hidden="true" /></p>}
                </Link>
                <Link href="#sat-goal" className="flex flex-col justify-center gap-1 p-4 no-underline hover:bg-surface-2">
                  <p className="text-sm text-ink-muted">Target</p>
                  {target ? <p className="num text-[clamp(18px,2.6cqw,26px)] font-semibold tracking-tight text-ink">{target}</p> :
                    <p className="text-[15px] font-semibold text-ink">Set goal <ChevronRight className="inline size-4" aria-hidden="true" /></p>}
                </Link>
              </div>
            </section>
            <section aria-label="Analytics" className={CARD}>
              <CardHeading scene="analytics" title="Analytics" href="/sat/review" action="Review mistakes" />
              <div className="grid grid-cols-2">
                {stats.map((t, i) => {
                  const body = (
                    <>
                      <p className="num text-[24px] leading-8 font-semibold tracking-[-0.03em] text-ink">
                        {/^\d+$/.test(t.value) ? <CountUp to={Number(t.value)} /> : t.value}
                      </p>
                      <p className="flex items-center gap-1 text-[14px] text-ink-muted">
                        {t.label}
                        {t.href ? <ChevronRight className="size-3.5" aria-hidden="true" /> : null}
                      </p>
                    </>
                  );
                  const cls = cn("px-4 py-4", i % 2 === 1 && "border-l border-line-subtle", i > 1 && "border-t border-line-subtle");
                  return t.href ? (
                    <Link key={t.label} href={t.href} className={cn(cls, "no-underline hover:bg-surface-2/60")}>
                      {body}
                    </Link>
                  ) : (
                    <div key={t.label} className={cls}>
                      {body}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* my colleges, with logos */}
          <section aria-label="My colleges">
            <SectionHead icon={<HomeMark name="colleges" />} title="My colleges" aside={mine.length ? `${mine.length}` : undefined} href={mine.length ? "/colleges/list" : "/colleges/explore"} cta={mine.length ? "My list" : "Explore"} />
            {mine.length ? (
              <div className={CARD}>
                <div className="grid grid-cols-3 divide-x divide-line-subtle border-b border-line-subtle">
                  {tally.map((t) => (
                    <div key={t.key} className="px-3 py-3 max-sm:px-2">
                      <p className="flex items-center gap-1.5 text-[13px] text-ink-muted">
                        <span className={cn("size-2 rounded-full", t.dot)} aria-hidden="true" />
                        {t.label}
                      </p>
                      <p className="num text-[22px] leading-8 font-semibold tracking-[-0.02em] text-ink">
                        <CountUp to={t.n} />
                      </p>
                    </div>
                  ))}
                </div>
                <ul className="divide-y divide-line-subtle">
                  {shown.map(({ college: c, fit }) => {
                    const f = FIT[fit.category as keyof typeof FIT];
                    return (
                      <li key={c.id}>
                        <Link href={`/colleges/${c.slug}`} className="flex items-center gap-3 px-5 py-3 no-underline hover:bg-surface-2/60 max-sm:px-4">
                          <CollegeLogo name={c.name} slug={c.slug} size={36} />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-medium text-ink">{c.name}</span>
                            <span className="block text-[13px] text-ink-muted">
                              {c.city}, {c.state}
                            </span>
                          </span>
                          {f ? (
                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[13px] text-ink-2">

                              {f.label}
                            </span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <Link href="/colleges/explore" className={cn(CARD, "group block no-underline hover:border-line-strong")}>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-lg font-semibold tracking-tight text-ink">Build your college list</p>
                    <p className="mt-1 max-w-[34ch] text-sm leading-5 text-ink-muted">Save schools to see your reach, match and safety mix.</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:underline">
                      Find colleges <ChevronRight className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                  <CollegeArt />
                </div>
              </Link>
            )}
          </section>

          {/* upcoming deadlines, then three questions for Cal */}
          <div className="flex flex-col gap-5">
          <section aria-label="Upcoming deadlines" className={CARD}>
            <CardHeading scene="deadlines" title="Deadlines" href="/deadlines" action="View all" />
            {upcoming.length ? (
              <ul className="divide-y divide-line-subtle">
                {upcoming.map((d) => (
                  <li key={d.id}>
                    <Link href="/deadlines" className="flex items-center gap-4 px-5 py-3 no-underline hover:bg-surface-2/60 max-sm:px-4">
                      <span className="grid size-12 shrink-0 place-content-center rounded-[12px] border border-line bg-surface text-center leading-none">
                        <span className="text-[10px] font-semibold tracking-[0.06em] text-ink-muted uppercase">{formatInTimeZone(d.date, tz, "MMM")}</span>
                        <span className="num mt-0.5 text-[18px] font-semibold text-ink">{formatInTimeZone(d.date, tz, "d")}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-[14px] leading-5 text-ink">{d.title}</span>
                        <span className={cn("num block text-[13px]", d.days <= 7 ? "font-medium text-win-ink" : "text-ink-muted")}>{when(d.days)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center gap-4 p-5">
                <p className="text-[15px] text-ink-2">{listRounds.listCount > 0 ? "None coming up for your colleges." : "Save colleges and their deadlines show here."}</p>
              </div>
            )}
          </section>
          <section aria-label="Ask Cal">
            <SectionHead icon={<HomeMark name="cal" />} title="Ask Cal" href="/cal" cta="Open" />
            <ul className={cn(CARD, "divide-y divide-line-subtle overflow-hidden")}>
              {ASK.map((q) => (
                <li key={q}>
                  <Link href={`/cal?q=${encodeURIComponent(q)}`} className="group flex h-12 items-center justify-between gap-4 px-5 text-[15px] text-ink no-underline hover:bg-surface-2/60 max-sm:px-4">
                    <span className="min-w-0">{q}</span>
                    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-ink-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 11l6-6M6.5 5H11v4.5" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          </div>
        </div>

        {/* admissions roadmap: six stages across */}
        <section aria-label="Admissions roadmap" className="mt-10 max-md:mt-8">
          <SectionHead icon={<HomeMark name="roadmap" />} title="Admissions roadmap" aside={`${roadmap.doneCount} of 6 stages`} />
          <ol className={cn(CARD, "relative grid grid-cols-1 gap-3 px-5 py-5 md:grid-cols-6 md:gap-0 md:px-2")} aria-label={`${roadmap.doneCount} of 6 stages done`}>
            <span aria-hidden="true" className="absolute top-[31px] right-[8.33%] left-[8.33%] hidden h-px bg-line md:block" />
            {roadmap.stages.map((stage, i) => {
              const isNext = roadmap.next?.id === stage.id;
              return (
                <li key={stage.id} className="relative flex items-center gap-3 md:flex-col md:items-center md:gap-2.5 md:px-2 md:text-center">
                  {stage.done ? (
                    <span className="relative grid size-6 shrink-0 place-items-center rounded-full bg-ok-ink text-white">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                  ) : (
                    <span aria-hidden="true" className={cn("relative grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] bg-surface", isNext ? "border-brand" : "border-line-strong")}>
                      {isNext ? <span className="size-2.5 rounded-full bg-brand" /> : <span className="num text-[11px] text-ink-muted">{i + 1}</span>}
                    </span>
                  )}
                  <span className={cn("text-[14px] leading-5", stage.done ? "text-ink-muted" : isNext ? "font-medium text-ink" : "text-ink-2")}>{stage.title}</span>
                  <span className="sr-only">{stage.done ? "Done" : isNext ? "Next" : "Not started"}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { Check, ChevronRight } from "@/components/ui/icons";
import { CountUp } from "@/components/ui/kit";
import { CollegeLogo } from "@/components/ui/data";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";
import { HomeHero } from "@/components/home/hero";
import { buildAdmissionsRoadmap } from "@/lib/admissions/evaluation";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { evaluateCollegeFit, type CollegeFitInput, type StudentFitInput } from "@/lib/admissions/suggestions";
import { daysLeft } from "@/lib/deadlines";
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
  let tz = timeZone || "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = "UTC";
  }
  const hour = Number(formatInTimeZone(new Date(), tz, "H"));
  const greeting = hour < 5 ? "Good evening" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return { greeting, dateLabel: formatInTimeZone(new Date(), tz, "EEEE, MMMM d"), tz };
}

const CARD = "rounded-[16px] border border-line bg-surface";
const when = (d: number) => (d < 0 ? "Overdue" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`);

/* A section heading outside its card, OnePrep style: icon tile, grey title, one quiet action. */
function SectionHead({ icon, title, aside, href, cta }: { icon: CaliberIconName; title: string; aside?: ReactNode; href?: string; cta?: string }) {
  return (
    <div className="mb-3 flex h-9 items-center gap-2.5">
      <ToolIcon name={icon} size="sm" className="size-8 rounded-[9px] [&_svg]:size-[22px]" />
      <h2 className="text-[18px] leading-6 font-medium tracking-[-0.01em] text-ink-2">{title}</h2>
      {aside ? <span className="num text-[13px] text-ink-muted">{aside}</span> : null}
      {href && cta ? (
        <Link href={href} className="group ml-auto inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[13px] font-medium text-ink no-underline hover:border-line-strong hover:bg-surface-2">
          {cta}
          <ChevronRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

const ASK = ["Is my college list balanced?", "What should I do this week?", "How do I raise my Reading score?"];

const SAY: Record<string, string> = {
  gpa: "Add your GPA and I'll sort your list into reach, match and safety.",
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
  const satDate = user.profile?.satTestDate && user.profile.satTestDate.getTime() > now.getTime() ? user.profile.satTestDate : null;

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
      sat25: c.sat25,
      sat75: c.sat75,
      gpaAvg: c.gpaAvg,
      costOfAttendance: c.costOfAttendance,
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
        title: "Finish setting up",
        steps: setup.checklist.map((s) => ({ id: s.id, title: s.title, href: s.href, done: s.done, minutes: s.minutes })),
        cta: { label: "Continue", href: firstLeft.href },
        say: SAY[firstLeft.id] ?? "One step at a time. I'm here if you get stuck.",
      }
    : {
        title: "You're set up. Here's this week",
        steps: week.sessions.slice(0, 5).map((s) => ({ id: s.key, title: s.title, href: s.href, done: s.done })),
        cta: { label: "Start practice", href: week.sessions.find((s) => !s.done)?.href ?? "/sat/practice" },
        say: "Short sets every day beat one long night. Let's go.",
      };

  const span = (r?: { low: number; high: number }) => (r ? `${r.low}\u2013${r.high}` : null);
  const estimate = span(satEst.total);
  const target = user.profile?.satTargetScore ?? null;
  const classOf = user.profile?.graduationYear;
  const sessions = week.sessions.slice(0, 4);
  const chip = (s: (typeof sessions)[number]) =>
    s.kind === "review" ? "Review" : s.kind === "test" ? "Test" : s.skill ? (sectionOf(s.skill) === "MATH" ? "Math" : "R&W") : "Practice";
  const stats: { label: string; value: string; icon: CaliberIconName; href?: string }[] = [
    { label: "Questions", value: String(prog.total), icon: "timed" },
    { label: "Accuracy", value: prog.accuracy == null ? "—" : `${prog.accuracy}%`, icon: "sat-check" },
    { label: "Day streak", value: String(prog.streak), icon: "deadlines" },
    { label: "To review", value: String(satReview.due), icon: "review", href: "/sat/review" },
  ];

  return (
    <div className="relative pb-20">
      {/* warm light behind the greeting: colour only, no pattern */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[360px] [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_55%,transparent)] bg-[radial-gradient(60%_80%_at_85%_0%,rgba(255,163,102,0.20),transparent_70%),radial-gradient(50%_70%_at_10%_10%,rgba(253,241,232,0.9),transparent_70%)] max-md:-mx-5 md:-mx-6 xl:-mx-10" />

      <div className="relative mx-auto max-w-[940px] pt-6 md:pt-10">
        {/* greeting and the SAT countdown */}
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
          <div className="min-w-0">
            <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.025em] text-ink max-md:text-[28px] max-md:leading-[34px]">
              {greeting}, <span className="text-ink-2">{firstName}</span>
            </h1>
            <p className="mt-2 flex items-center gap-2 text-[15px] text-ink-2">
              {dateLabel}
              {classOf ? <span className="num rounded-full border border-line-strong bg-surface px-2.5 py-px text-[12px] font-medium text-ink-2">Class of &rsquo;{String(classOf).slice(-2)}</span> : null}
            </p>
          </div>
          <section aria-label="SAT countdown" className={cn(CARD, "flex w-full items-center gap-3.5 p-4 shadow-[0_10px_24px_-18px_rgba(17,17,17,0.35)] md:w-[320px]")}>
            <ToolIcon name="deadlines" size="sm" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] leading-4 font-medium text-ink-muted">SAT countdown</p>
              {satDate ? (
                <p className="mt-1 flex items-baseline gap-1.5">
                  <span className="num text-[24px] leading-7 font-semibold tracking-[-0.03em] text-ink">
                    <CountUp to={Math.max(0, daysLeft(satDate, now, tz))} />
                  </span>
                  <span className="text-[14px] text-ink-2">days &middot; {formatInTimeZone(satDate, tz, "MMM d")}</span>
                </p>
              ) : (
                <p className="mt-1 text-[16px] leading-6 font-semibold text-ink">No test date yet</p>
              )}
            </div>
            {satDate ? null : (
              <Link href="/profile" className="inline-flex h-9 shrink-0 items-center rounded-full bg-ink px-4 text-[14px] font-semibold text-white no-underline transition-colors hover:bg-ink-2">
                Set date
              </Link>
            )}
          </section>
        </header>

        <div className="mt-8 max-md:mt-6">
          <HomeHero title={hero.title} steps={hero.steps} cta={hero.cta} say={hero.say} />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] max-md:mt-8 max-md:gap-y-8">
          {/* this week's practice */}
          <section aria-label="This week's practice">
            <SectionHead icon="timed" title="This week's practice" aside={`${week.doneCount} of ${week.sessions.length} done`} href="/sat" cta="SAT" />
            <ul className={cn(CARD, "divide-y divide-line-subtle")}>
              {sessions.map((s) => (
                <li key={s.key}>
                  <Link href={s.href} className="group flex items-center gap-4 px-5 py-4 no-underline hover:bg-surface-2/60 max-sm:px-4">
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", s.done ? "bg-ink text-on-night" : "border-[1.5px] border-line-strong")}>
                      {s.done ? <Check className="size-3" aria-hidden="true" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className={cn("rounded-[6px] px-1.5 py-px text-[12px] font-medium", chip(s) === "Math" ? "bg-[#eaf1fb] text-[#1d4f91]" : chip(s) === "R&W" ? "bg-[#f3ecfb] text-[#5b2a86]" : "bg-surface-2 text-ink-2")}>{chip(s)}</span>
                        <span className={cn("truncate text-[15px]", s.done ? "text-ink-muted line-through decoration-line-strong" : "font-medium text-ink")}>{s.title}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[13px] text-ink-muted">{s.detail}</span>
                    </span>
                    <span className="hidden h-8 shrink-0 items-center gap-1 rounded-full bg-surface-2 px-3 text-[13px] font-medium text-ink group-hover:bg-ink group-hover:text-on-night sm:inline-flex">
                      {s.done ? "Again" : "Start"}
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* scores and analytics */}
          <div className="flex flex-col gap-10 max-md:gap-8">
            <section aria-label="SAT scores">
              <SectionHead icon="sat-check" title="Scores" href="/sat/progress" cta="Progress" />
              <div className={cn(CARD, "grid grid-cols-2 divide-x divide-line-subtle")}>
                <div className="px-5 py-4">
                  <p className="num text-[26px] leading-9 font-semibold tracking-[-0.03em] text-ink">{estimate ?? "—"}</p>
                  <p className="text-[14px] text-ink-muted">Estimate</p>
                </div>
                <Link href="/profile" className="px-5 py-4 no-underline hover:bg-surface-2/60">
                  <p className="num text-[26px] leading-9 font-semibold tracking-[-0.03em] text-ink">{target ?? "—"}</p>
                  <p className="text-[14px] text-ink-muted">{target ? "Target score" : "Set a target"}</p>
                </Link>
              </div>
            </section>
            <section aria-label="Analytics">
              <SectionHead icon="review" title="Analytics" />
              <div className={cn(CARD, "grid grid-cols-2 overflow-hidden")}>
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
                  const cls = cn("px-5 py-4", i % 2 === 1 && "border-l border-line-subtle", i > 1 && "border-t border-line-subtle");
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
            <SectionHead icon="shortlist" title="My colleges" aside={mine.length ? `${mine.length}` : undefined} href={mine.length ? "/colleges/list" : "/colleges/explore"} cta={mine.length ? "My list" : "Explore"} />
            {mine.length ? (
              <div className={CARD}>
                <div className="grid grid-cols-3 divide-x divide-line-subtle border-b border-line-subtle">
                  {tally.map((t) => (
                    <div key={t.key} className="px-5 py-3.5 max-sm:px-4">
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
                            <span className="block truncate text-[15px] font-medium text-ink">{c.name}</span>
                            <span className="block truncate text-[13px] text-ink-muted">
                              {c.city}, {c.state}
                            </span>
                          </span>
                          {f ? (
                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[13px] text-ink-2">
                              <span className={cn("size-2 rounded-full", f.dot)} aria-hidden="true" />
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
              <div className={cn(CARD, "flex items-center gap-4 p-5")}>
                <ToolIcon name="explore" size="md" />
                <p className="text-[15px] text-ink-2">Save colleges and they show here as reach, match and safety.</p>
              </div>
            )}
          </section>

          {/* upcoming deadlines, then three questions for Cal */}
          <div className="flex flex-col gap-10 max-md:gap-8">
          <section aria-label="Upcoming deadlines">
            <SectionHead icon="deadlines" title="Deadlines" href="/deadlines" cta="All" />
            {upcoming.length ? (
              <ul className={cn(CARD, "divide-y divide-line-subtle")}>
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
              <div className={cn(CARD, "flex items-center gap-4 p-5")}>
                <ToolIcon name="deadlines" size="md" />
                <p className="text-[15px] text-ink-2">{listRounds.listCount > 0 ? "None coming up for your colleges." : "Save colleges and their deadlines show here."}</p>
              </div>
            )}
          </section>
          <section aria-label="Ask Cal">
            <SectionHead icon="interviews" title="Ask Cal" href="/cal" cta="Open" />
            <ul className={cn(CARD, "divide-y divide-line-subtle overflow-hidden")}>
              {ASK.map((q) => (
                <li key={q}>
                  <Link href={`/cal?q=${encodeURIComponent(q)}`} className="group flex h-12 items-center justify-between gap-4 px-5 text-[15px] text-ink no-underline hover:bg-surface-2/60 max-sm:px-4">
                    <span className="truncate">{q}</span>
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
          <SectionHead icon="rounds" title="Admissions roadmap" aside={`${roadmap.doneCount} of 6 stages`} />
          <ol className={cn(CARD, "relative grid grid-cols-1 gap-3 px-5 py-5 md:grid-cols-6 md:gap-0 md:px-2")} aria-label={`${roadmap.doneCount} of 6 stages done`}>
            <span aria-hidden="true" className="absolute top-[31px] right-[8.33%] left-[8.33%] hidden h-px bg-line md:block" />
            {roadmap.stages.map((stage, i) => {
              const isNext = roadmap.next?.id === stage.id;
              return (
                <li key={stage.id} className="relative flex items-center gap-3 md:flex-col md:items-center md:gap-2.5 md:px-2 md:text-center">
                  {stage.done ? (
                    <span className="relative grid size-6 shrink-0 place-items-center rounded-full bg-ink text-on-night">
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

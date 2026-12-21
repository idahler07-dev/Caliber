import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { ArrowRight, Check, ChevronRight } from "@/components/ui/icons";
import { CountUp } from "@/components/ui/kit";
import { GetStarted } from "@/components/home/get-started";
import { buildAdmissionsRoadmap } from "@/lib/admissions/evaluation";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import { evaluateCollegeFit, type CollegeFitInput, type StudentFitInput } from "@/lib/admissions/suggestions";
import { daysLeft } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { listDeadlines, upcomingListRoundDeadlines } from "@/server/deadlines";
import { latestRanges, reviewCounts } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

/*
 * Home (PLAN-v3 aspect 45, after OnePrep's home and 1609's dashboard).
 * Calm cards, each fact once:
 *   greeting with the name in grey, the date and class year;
 *   Next up (the one next step) beside the countdown to the nearest deadline;
 *   My list as Reach / Match / Safety counts beside the SAT estimate and target;
 *   upcoming deadlines beside the admissions roadmap.
 * Setup lives in the floating "Get started" card, not in a meter on the page.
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

const CARD = "rounded-[20px] border border-line bg-surface p-6 max-sm:p-5";
const when = (d: number) => (d < 0 ? "Overdue" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`);

function CardHead({ title, href, cta }: { title: string; href?: string; cta?: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h2 className="text-[18px] leading-6 font-medium tracking-[-0.01em] text-ink">{title}</h2>
      {href && cta ? (
        <Link href={href} className="group inline-flex h-8 items-center gap-1 rounded-full border border-line px-3 text-[13px] font-medium text-ink no-underline hover:border-line-strong hover:bg-surface-2">
          {cta}
          <ChevronRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const [deadlines, listRounds, satReview, satEst, signals] = await Promise.all([
    listDeadlines(user.id),
    upcomingListRoundDeadlines(user.id),
    reviewCounts(user.id),
    latestRanges(user.id),
    loadAdmissionsSignals(user.id),
  ]);
  const listColleges = signals.listIds.length
    ? await prisma.college.findMany({ where: { id: { in: signals.listIds } }, include: { aid: true } })
    : [];
  const roadmap = buildAdmissionsRoadmap(toEvaluationInput(user, signals));
  const firstName = (user.profile?.preferredName ?? user.name ?? "").trim().split(/\s+/)[0] || "there";
  const { greeting, dateLabel, tz } = clock(user.timeZone);
  const now = new Date();

  // deadlines: what the student tracks, else the rounds of the colleges on the list
  const tracked = deadlines
    .filter((d) => !d.completed && d.dueAt.getTime() >= now.getTime() - 86_400_000)
    .map((d) => ({ id: d.id, title: d.title, category: d.category === "application" ? "Application" : d.category, days: daysLeft(d.dueAt, now, tz), date: d.dueAt }));
  const upcoming = (tracked.length ? tracked : listRounds.rows.map((d) => ({ id: d.id, title: d.title, category: d.category, days: daysLeft(d.dueAt, now, tz), date: d.dueAt }))).slice(0, 4);
  const nearest = upcoming[0];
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

  // My list, sorted into Reach / Match / Safety with the same fit rules as Explore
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
  const fits = listColleges.map((c) =>
    evaluateCollegeFit(student, {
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
  );
  const tally = [
    { key: "REACH", label: "Reach", dot: "bg-bad-dot" },
    { key: "MATCH", label: "Match", dot: "bg-warn-dot" },
    { key: "SAFETY", label: "Safety", dot: "bg-ok-dot" },
  ].map((t) => ({ ...t, n: fits.filter((f) => f.category === t.key).length }));

  // the one next step: the first setup step left, else the nearest deadline, else practice
  const step = setup.checklist.find((s) => !s.done);
  const next = step
    ? { label: "Set up", title: step.title, meta: `About ${step.minutes} min`, href: step.href, cta: "Continue" }
    : nearest
      ? { label: nearest.category, title: nearest.title, meta: `Due ${formatInTimeZone(nearest.date, tz, "MMM d")}`, href: "/deadlines", cta: "Open deadlines" }
      : { label: "SAT", title: "Practice a short set", meta: "About 10 min", href: "/sat/practice", cta: "Start" };

  const span = (r?: { low: number; high: number }) => (r ? `${r.low}\u2013${r.high}` : null);
  const estimate = span(satEst.total);
  const target = user.profile?.satTargetScore ?? null;
  const classOf = user.profile?.graduationYear;

  return (
    <div className="mx-auto max-w-[1000px] pt-4 pb-28 md:pt-6">
      <header className="mb-8 max-md:mb-6">
        <h1 className="text-[34px] leading-[42px] font-semibold tracking-[-0.025em] text-ink max-md:text-[28px] max-md:leading-9">
          {greeting}, <span className="text-ink-muted">{firstName}</span>
        </h1>
        <p className="mt-2 flex items-center gap-2 text-[14px] text-ink-muted">
          {dateLabel}
          {classOf ? <span className="num rounded-full border border-line px-2 py-px text-[12px] text-ink-2">Class of &rsquo;{String(classOf).slice(-2)}</span> : null}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-5">
        {/* Next up: one step, one button */}
        <section aria-label="Next up" className={cn(CARD, "flex flex-col")}>
          <p className="text-[13px] font-medium text-ink-muted">Next up</p>
          <p className="mt-3 text-[22px] leading-[30px] font-semibold tracking-[-0.015em] text-ink">{next.title}</p>
          <p className="mt-1 text-[14px] text-ink-muted">
            {next.label} · {next.meta}
          </p>
          <div className="mt-auto pt-6">
            <Link
              href={next.href}
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[15px] font-medium text-on-night no-underline transition-colors hover:bg-ink-2"
            >
              {next.cta}
              <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Countdown: the nearest deadline, the SAT date under it */}
        <section aria-label="Countdown" className={cn(CARD, "flex flex-col")}>
          <p className="text-[13px] font-medium text-ink-muted">Next deadline</p>
          {nearest ? (
            <>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="num text-[44px] leading-[48px] font-semibold tracking-[-0.04em] text-ink">
                  {nearest.days <= 0 ? when(nearest.days) : <CountUp to={nearest.days} />}
                </span>
                {nearest.days > 0 ? <span className="text-[15px] text-ink-muted">{nearest.days === 1 ? "day" : "days"}</span> : null}
              </p>
              <p className="mt-2 line-clamp-2 text-[15px] leading-[22px] text-ink">{nearest.title}</p>
              <p className="num mt-0.5 text-[13px] text-ink-muted">{formatInTimeZone(nearest.date, tz, "EEEE, MMM d")}</p>
            </>
          ) : (
            <>
              <p className="mt-3 text-[15px] leading-[22px] text-ink">No deadlines yet.</p>
              <Link href="/colleges/explore" className="mt-1 inline-flex items-center gap-1 text-[14px] font-medium text-ink underline-offset-4 hover:underline">
                Add colleges to your list
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Link>
            </>
          )}
          <div className="mt-auto pt-5">
            <div className="flex items-center justify-between gap-3 border-t border-line-subtle pt-4 text-[14px]">
              <span className="text-ink-muted">SAT test date</span>
              {satDate ? (
                <span className="num font-medium text-ink">
                  {formatInTimeZone(satDate, tz, "MMM d")} · {when(daysLeft(satDate, now, tz)).toLowerCase()}
                </span>
              ) : (
                <Link href="/profile" className="font-medium text-ink underline-offset-4 hover:underline">
                  Pick a date
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* My list: three counts */}
        <section aria-label="My list" className={CARD}>
          <CardHead title="My list" href={listColleges.length ? "/colleges/list" : "/colleges/explore"} cta={listColleges.length ? `${listColleges.length} ${listColleges.length === 1 ? "college" : "colleges"}` : "Explore"} />
          {listColleges.length ? (
            <div className="mt-5 grid grid-cols-3 divide-x divide-line-subtle rounded-[14px] border border-line-subtle">
              {tally.map((t) => (
                <div key={t.key} className="px-4 py-4 max-sm:px-3">
                  <p className="flex items-center gap-1.5 text-[13px] text-ink-muted">
                    <span className={cn("size-2 rounded-full", t.dot)} aria-hidden="true" />
                    {t.label}
                  </p>
                  <p className="num mt-1 text-[30px] leading-9 font-semibold tracking-[-0.03em] text-ink">
                    <CountUp to={t.n} />
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-[15px] text-ink-muted">Save colleges and they show here as reach, match and safety.</p>
          )}
        </section>

        {/* SAT: estimate and target, side by side */}
        <section aria-label="SAT" className={CARD}>
          <CardHead title="SAT" href="/sat/practice" cta="Practice" />
          <div className="mt-5 grid grid-cols-2 divide-x divide-line-subtle rounded-[14px] border border-line-subtle">
            <div className="px-4 py-4 max-sm:px-3">
              <p className="text-[13px] text-ink-muted">Estimate</p>
              <p className="num mt-1 text-[26px] leading-9 font-semibold tracking-[-0.03em] text-ink">{estimate ?? "—"}</p>
            </div>
            <div className="px-4 py-4 max-sm:px-3">
              <p className="text-[13px] text-ink-muted">Target</p>
              <p className="num mt-1 text-[26px] leading-9 font-semibold tracking-[-0.03em] text-ink">{target ?? "—"}</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] text-ink-muted">
            {estimate ? (satReview.due > 0 ? `${satReview.due} questions to review.` : "Nothing to review.") : "Take a short test for your estimate."}
            {target ? null : (
              <>
                {" "}
                <Link href="/profile" className="font-medium text-ink underline-offset-4 hover:underline">
                  Set a target
                </Link>
              </>
            )}
          </p>
        </section>

        {/* Upcoming deadlines: up to four rows */}
        <section aria-label="Upcoming deadlines" className={CARD}>
          <CardHead title="Upcoming deadlines" href="/deadlines" cta="All" />
          {upcoming.length ? (
            <ul className="mt-3 flex flex-col">
              {upcoming.map((d) => (
                <li key={d.id} className="border-t border-line-subtle first:border-t-0">
                  <Link href="/deadlines" className="flex items-center gap-4 py-3 no-underline">
                    <span className="grid w-11 shrink-0 text-center leading-none">
                      <span className="text-[11px] font-medium tracking-[0.04em] text-ink-muted uppercase">{formatInTimeZone(d.date, tz, "MMM")}</span>
                      <span className="num mt-1 text-[20px] font-semibold text-ink">{formatInTimeZone(d.date, tz, "d")}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-ink">{d.title}</span>
                      <span className="block text-[13px] text-ink-muted">{d.category}</span>
                    </span>
                    <span className={cn("num shrink-0 text-[13px]", d.days <= 3 ? "font-semibold text-win-ink" : "text-ink-muted")}>{when(d.days)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[15px] text-ink-muted">
              {listRounds.listCount > 0 ? "None coming up for the colleges on your list." : "Save colleges and their deadlines show here."}
            </p>
          )}
        </section>

        {/* Admissions roadmap: six stages */}
        <section aria-label="Admissions roadmap" className={CARD}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[18px] leading-6 font-medium tracking-[-0.01em] text-ink">Admissions roadmap</h2>
            <span className="num text-[13px] text-ink-muted">{roadmap.doneCount} of 6 stages</span>
          </div>
          <ol className="relative mt-4 flex flex-col gap-3.5" aria-label={`${roadmap.doneCount} of 6 stages done`}>
            <span aria-hidden="true" className="absolute top-2 bottom-2 left-[8.5px] w-px bg-line" />
            {roadmap.stages.map((stage) => {
              const isNext = roadmap.next?.id === stage.id;
              return (
                <li key={stage.id} className="relative flex items-center gap-3 text-[14px]">
                  {stage.done ? (
                    <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-ink text-on-night">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                  ) : (
                    <span aria-hidden="true" className={cn("grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] bg-surface", isNext ? "border-brand" : "border-line-strong")}>
                      {isNext ? <span className="size-1.5 rounded-full bg-brand" /> : null}
                    </span>
                  )}
                  <span className={cn("min-w-0 flex-1", stage.done ? "text-ink-muted" : isNext ? "font-medium text-ink" : "text-ink-2")}>{stage.title}</span>
                  <span className="sr-only">{stage.done ? "Done" : isNext ? "Next" : "Not started"}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>

      <GetStarted steps={setup.checklist.map((s) => ({ id: s.id, title: s.title, href: s.href, done: s.done }))} />
    </div>
  );
}

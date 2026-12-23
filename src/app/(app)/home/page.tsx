import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { CollegeLogo } from "@/components/ui/data";
import { ScoreGoal } from "@/components/home/score-goal";
import { TaskArt } from "@/components/ui/task-art";
import { HomeHero, GreetingCal } from "@/components/home/hero";
import { buildAdmissionsRoadmap } from "@/lib/admissions/evaluation";
import {
  evaluateCollegeFit,
  type CollegeFitInput,
  type StudentFitInput,
} from "@/lib/admissions/suggestions";
import { daysLeft, safeTimeZone } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/utils";
import { loadAdmissionsSignals, toEvaluationInput } from "@/server/admissions";
import { listDeadlines, upcomingListRoundDeadlines } from "@/server/deadlines";
import { latestRanges, reviewCounts, weekPlan } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

function clock(timeZone: string) {
  const tz = safeTimeZone(timeZone, "UTC");
  const hour = Number(formatInTimeZone(new Date(), tz, "H"));
  const greeting =
    hour < 5
      ? "Good evening"
      : hour < 12
        ? "Good morning"
        : hour < 17
          ? "Good afternoon"
          : "Good evening";
  return {
    greeting,
    dateLabel: formatInTimeZone(new Date(), tz, "EEEE, MMMM d"),
    tz,
  };
}

function daysUntilUtcDate(
  target: Date,
  now: Date,
  studentTimeZone: string,
): number {
  const [ty, tm, td] = formatInTimeZone(target, "UTC", "yyyy-MM-dd")
    .split("-")
    .map(Number);
  const [ny, nm, nd] = formatInTimeZone(now, studentTimeZone, "yyyy-MM-dd")
    .split("-")
    .map(Number);
  return Math.round(
    (Date.UTC(ty, tm - 1, td) - Date.UTC(ny, nm - 1, nd)) / 86_400_000,
  );
}

const CARD = "overflow-hidden rounded-[16px] border border-line bg-surface";
const when = (d: number) =>
  d < 0 ? "Overdue" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : `In ${d} days`;

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const [deadlines, listRounds, satReview, satEst, signals] = await Promise.all(
    [
      listDeadlines(user.id),
      upcomingListRoundDeadlines(user.id),
      reviewCounts(user.id),
      latestRanges(user.id),
      loadAdmissionsSignals(user.id),
    ],
  );
  const [listColleges, week] = await Promise.all([
    signals.listIds.length
      ? prisma.college.findMany({
          where: { id: { in: signals.listIds } },
          include: { aid: true },
          orderBy: { name: "asc" },
        })
      : Promise.resolve([]),
    weekPlan(user.id, {
      targetScore: user.profile?.satTargetScore ?? null,
      testDate: user.profile?.satTestDate ?? null,
      currentScore: user.profile?.satTakenScore ?? null,
      reviewDue: satReview.due,
    }),
  ]);

  const firstName =
    (user.profile?.preferredName ?? user.name ?? "").trim().split(/\s+/)[0] ||
    "there";
  const { greeting, dateLabel, tz } = clock(user.timeZone);
  const now = new Date();

  // deadlines: what the student tracks, else the rounds of the colleges on the list
  const tracked = deadlines
    .filter(
      (d) => !d.completed && d.dueAt.getTime() >= now.getTime() - 86_400_000,
    )
    .map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category === "application" ? "Application" : d.category,
      days: daysLeft(d.dueAt, now, tz),
      date: d.dueAt,
    }));
  const upcoming = (
    tracked.length
      ? tracked
      : listRounds.rows.map((d) => ({
          id: d.id,
          title: d.title,
          category: d.category,
          days: daysLeft(d.dueAt, now, tz),
          date: d.dueAt,
        }))
  ).slice(0, 3);
  const satDays = user.profile?.satTestDate
    ? daysUntilUtcDate(user.profile.satTestDate, now, tz)
    : null;
  const satDate =
    user.profile?.satTestDate && satDays !== null && satDays >= 0
      ? user.profile.satTestDate
      : null;

  const admissions = toEvaluationInput(user, signals);
  const roadmap = buildAdmissionsRoadmap({
    ...admissions,
    satStatus: satDate ? "BOOKED" : admissions.satStatus,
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
        ? {
            intlAidPolicy: c.aid.intlAidPolicy,
            meetsFullNeedIntl: c.aid.meetsFullNeedIntl,
            meritAidIntl: c.aid.meritAidIntl,
            isfaaAccepted: c.aid.isfaaAccepted,
            avgIntlAwardUsd: c.aid.avgIntlAwardUsd,
          }
        : null,
    } satisfies CollegeFitInput),
  }));
  const FIT = {
    REACH: { label: "Reach", dot: "bg-bad-dot" },
    MATCH: { label: "Match", dot: "bg-warn-dot" },
    SAFETY: { label: "Safety", dot: "bg-ok-dot" },
  } as const;
  const tally = (Object.keys(FIT) as (keyof typeof FIT)[]).map((k) => ({
    key: k,
    ...FIT[k],
    n: mine.filter((m) => m.fit.category === k).length,
  }));
  const order = { REACH: 0, MATCH: 1, SAFETY: 2 } as const;
  const shown = [...mine]
    .sort(
      (a, b) =>
        order[a.fit.category as keyof typeof order] -
        order[b.fit.category as keyof typeof order],
    )
    .slice(0, 4);

  const current = user.profile?.satTakenScore;
  const target = user.profile?.satTargetScore ?? null;
  const testDate = satDate?.toISOString().slice(0, 10) ?? "";
  const sessions = [...week.sessions].sort(
    (a, b) => Number(a.done) - Number(b.done),
  );
  const sessionRows = sessions.map((s) => (
    <Link
      key={s.key}
      href={s.href}
      className="flex min-h-[72px] items-center justify-between gap-3 px-4 py-3 no-underline hover:bg-surface-2"
    >
      <div>
        <p className="font-medium">
          {s.done && "✓ "}
          {s.title}
        </p>
        <p className="text-sm text-ink-muted">{s.detail}</p>
      </div>
      <span className="rounded-full bg-surface-2 px-4 py-2 text-sm font-medium">
        {s.done ? "Again" : "Start"}
      </span>
    </Link>
  ));
  const quiet =
    "inline-flex min-h-11 items-center text-sm font-medium text-ink-2 no-underline hover:underline";
  const heading = "text-[19px] font-semibold tracking-tight";
  return (
    <div className="@container mx-auto max-w-[1024px] pb-2 text-ink">
      <header className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[clamp(24px,5cqw,34px)] font-semibold leading-tight tracking-tight break-words">
            {greeting}, <span className="text-ink-muted">{firstName}</span>
          </h1>
          <p className="mt-1 text-sm text-ink-muted">{dateLabel}</p>
        </div>
        <GreetingCal day={dateLabel} />
      </header>
      <div className="grid gap-4 @min-[780px]:grid-cols-[minmax(0,1fr)_300px] @min-[780px]:gap-7">
        <div className="contents @min-[780px]:flex @min-[780px]:flex-col @min-[780px]:gap-5">
          <HomeHero
            roadmap={roadmap}
            needsGpa={student.gpaNormalized4 == null}
          />
          <section aria-label="This week" className="order-3">
            <div className="flex items-center justify-between">
              <h2 className={heading}>This week</h2>
              <Link className={quiet} href="/sat">
                SAT
              </Link>
            </div>
            <div className={CARD}>
              {sessionRows[0] ?? (
                <Link href="/sat/practice" className="block p-4">
                  Set up practice
                </Link>
              )}
              {sessions.length > 1 && (
                <details className="divide-y divide-line-subtle border-t border-line-subtle">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-ink-2">
                    {sessions.length - 1} more this week
                  </summary>
                  {sessionRows.slice(1)}
                </details>
              )}
            </div>
          </section>
          <section aria-label="My colleges" className="order-5">
            <div className="flex items-center justify-between">
              <h2 className={heading}>My colleges</h2>
              {mine.length > 0 && (
                <Link className={quiet} href="/colleges/list">
                  My list
                </Link>
              )}
            </div>
            {mine.length ? (
              <div className={CARD}>
                <p className="border-b border-line-subtle px-4 py-3 text-sm text-ink-muted">
                  {mine.length} {mine.length === 1 ? "college" : "colleges"} ·{" "}
                  {tally
                    .map((t) => t.n + " " + t.label.toLowerCase())
                    .join(" · ")}
                </p>
                <ul className="divide-y divide-line-subtle">
                  {shown.map(({ college: c, fit }) => {
                    const f = FIT[fit.category as keyof typeof FIT];
                    return (
                      <li key={c.id}>
                        <Link
                          href={`/colleges/${c.slug}`}
                          className="flex items-center gap-3 px-5 py-2.5 no-underline hover:bg-surface-2/60 max-sm:px-4"
                        >
                          <CollegeLogo name={c.name} slug={c.slug} size={40} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium text-ink">
                              {c.name}
                            </span>
                            <span className="block text-[13px] text-ink-muted">
                              {c.city}, {c.state}
                            </span>
                          </span>
                          {f ? (
                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-[13px] text-ink-2">
                              <span
                                className={cn("size-2 rounded-full", f.dot)}
                              />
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
              <Link
                className={cn(
                  CARD,
                  "flex items-end justify-between no-underline",
                )}
                href="/colleges/explore"
              >
                <div className="p-4">
                  <p className="font-semibold">Start your college list</p>
                  <p className="mt-2 text-sm">Explore colleges</p>
                </div>
                <TaskArt name="campus" className="w-1/2 max-w-[240px]" />
              </Link>
            )}
          </section>
        </div>
        <aside className="contents @min-[780px]:flex @min-[780px]:flex-col @min-[780px]:gap-6">
          <section
            aria-label="SAT"
            className={cn(CARD, "order-4 px-5 py-4 @min-[780px]:order-first")}
          >
            <div className="flex items-center justify-between">
              <h2 className={heading}>SAT</h2>
              <Link className={quiet} href="/sat/progress">
                See progress
              </Link>
            </div>
            {satDate ? (
              <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                <p className="text-[30px] font-semibold tracking-tight">
                  {satDays === 0
                    ? "Today"
                    : satDays === 1
                      ? "1 day"
                      : satDays + " days"}
                </p>
                <p className="text-sm text-ink-muted">
                  {formatInTimeZone(satDate, "UTC", "EEE, MMM d")}
                </p>
              </div>
            ) : (
              <p className="mt-2 font-medium">When’s your SAT?</p>
            )}
            {current ? (
              <p>
                Current score <strong>{current}</strong>
              </p>
            ) : (
              satEst.total && (
                <p>
                  Estimate {satEst.total.low}–{satEst.total.high}
                </p>
              )
            )}
            <ScoreGoal
              key={target + "-" + testDate}
              target={target}
              testDate={testDate}
            />
          </section>
          <section
            aria-label="Upcoming deadlines"
            className={cn(CARD, "order-2 px-4")}
          >
            <div className="flex items-center justify-between gap-2 py-2">
              <h2 className={heading}>Deadlines</h2>
              <Link href="/deadlines" className={quiet}>
                All deadlines
              </Link>
            </div>
            {upcoming.length ? (
              <ul>
                {upcoming.map((d) => (
                  <li
                    key={d.id}
                    className="border-t border-line-subtle @max-[780px]:not-first:hidden"
                  >
                    <Link
                      href="/deadlines"
                      className="flex items-center gap-3 py-3 no-underline"
                    >
                      <span className="grid size-12 shrink-0 place-content-center rounded-xl bg-surface-2 text-center leading-tight">
                        <span className="text-xs uppercase">
                          {formatInTimeZone(d.date, tz, "MMM")}
                        </span>
                        <strong className="text-lg">
                          {formatInTimeZone(d.date, tz, "d")}
                        </strong>
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-sm font-medium">
                          {d.title}
                        </span>
                        <span
                          className={cn(
                            "text-sm",
                            d.days < 7 ? "text-bad-ink" : "text-ink-muted",
                          )}
                        >
                          {when(d.days)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="pb-3">
                <p>No deadlines yet</p>
                <Link href="/deadlines" className={quiet}>
                  Add a deadline
                </Link>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

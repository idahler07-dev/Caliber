import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { ScoreImport } from "@/components/sat/score-import";
import { ScoreTrend } from "@/components/sat/score-trend";
import { ProgressArt } from "@/components/sat/progress-art";
import { prisma } from "@/lib/db";
import { safeTimeZone } from "@/lib/deadlines";
import { DAY_MS, ERROR_CAUSES } from "@/lib/sat/engine";
import { skillBySlug } from "@/lib/sat/skills";
import { progress, latestRanges } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT progress" };

const labels = { concept: "Concept", careless: "Careless mistake", time: "Ran out of time", guess: "Guess" };
const colors = ["bg-ink", "bg-ink-muted", "bg-brand-deep", "bg-brand-tint-line"];
const panel = "min-w-0 rounded-[20px] border border-line bg-surface p-4 sm:p-6";
const heading = "text-xl font-semibold tracking-tight";
const summary = "cursor-pointer py-3 text-sm font-medium text-ink-2";
const dateLabel = (date: Date) =>
  date.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

type Skill = { skill: string; count: number; accuracy: number; seconds: number | null };

async function details(userId: string, zone: string) {
  // Each date is a local calendar day, including when daylight saving changes.
  const formatter = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
  const today = Date.parse(formatInTimeZone(new Date(), zone, "yyyy-MM-dd"));
  const [skills, recent] = await Promise.all([
    prisma.$queryRaw<Skill[]>`
      SELECT q.skill, count(*)::int AS count,
             round(100 * avg(a.correct::int))::int AS accuracy,
             round(avg(a."timeMs") FILTER (WHERE a."timeMs" > 0) / 1000)::int AS seconds
      FROM "SatAttempt" a JOIN "SatQuestion" q ON q.id = a."questionId"
      WHERE a."userId" = ${userId}
      GROUP BY q.skill ORDER BY accuracy, count DESC, q.skill`,
    prisma.satAttempt.findMany({
      where: { userId, createdAt: { gte: new Date(today - 84 * DAY_MS) } },
      select: { createdAt: true },
    }),
  ]);
  const counts = new Map<string, number>();
  for (const row of recent) {
    const day = formatter.format(row.createdAt);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }
  const days = Array.from({ length: 84 }, (_, i) => {
    const date = new Date(today - (83 - i) * DAY_MS);
    return { label: dateLabel(date), count: counts.get(date.toISOString().slice(0, 10)) ?? 0 };
  });
  return { skills, days };
}

export default async function ProgressPage() {
  const user = await requireCurrentUser("/sat/progress");
  const zone = safeTimeZone(user.timeZone, "UTC");
  const today = formatInTimeZone(new Date(), zone, "yyyy-MM-dd");
  const [p, ranges, { skills, days }] = await Promise.all([
    progress(user.id),
    latestRanges(user.id),
    details(user.id, zone),
  ]);
  const scores = user.testScores
    .filter((s) => s.testType === "SAT" && s.isOfficial)
    .sort((a, b) => (b.takenAt?.getTime() ?? 0) - (a.takenAt?.getTime() ?? 0));
  const points = scores
    .flatMap((s) => (s.takenAt ? [{ date: dateLabel(s.takenAt), score: s.score }] : []))
    .reverse();
  const causes = ERROR_CAUSES.map((key, i) => ({
    label: labels[key],
    count: p.causes[key] ?? 0,
    color: colors[i],
  }));
  const tagged = causes.reduce((sum, c) => sum + c.count, 0);
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const metrics = [
    ...(ranges.total ? [["Estimated score", ranges.total.low + "–" + ranges.total.high]] : []),
    ...(p.total
      ? [
          ["Questions answered", p.total],
          ["Accuracy", p.accuracy + "%"],
        ]
      : []),
  ];

  return (
    <div className="mx-auto max-w-[1040px] space-y-5">
      <PageHeader title="Progress" />
      {!!metrics.length && (
        <dl data-testid="totals" className="flex divide-x rounded-[20px] border border-line py-4">
          {metrics.map(([label, value]) => (
            <div
              key={label}
              className="flex min-w-0 flex-1 flex-col justify-between gap-2 px-1 text-center sm:px-6 sm:text-left"
            >
              <dt className="text-xs text-ink-2 sm:text-sm">{label}</dt>
              <dd
                className={`font-semibold tracking-tight tabular-nums sm:text-3xl ${metrics.length === 3 ? "text-sm min-[390px]:text-base" : "text-lg"}`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {p.total < 10 && (
        <section className="relative isolate overflow-hidden rounded-[20px] bg-surface-2 p-5 sm:p-7">
          <ProgressArt />
          <div className="w-[70%]">
            <h2 className={heading}>{p.total ? "Keep practicing" : "Your progress starts here"}</h2>
            <p className="mt-1 mb-4 text-sm text-ink-2">
              {p.total
                ? `${10 - p.total} more ${p.total === 9 ? "question" : "questions"} to see your activity.`
                : "Answer 10 questions to see your first chart."}
            </p>
            <Button asChild className="min-h-11 px-3">
              <Link href="/sat/practice?start=1&count=5">Start 5 questions</Link>
            </Button>
          </div>
        </section>
      )}
      <ScoreTrend points={points} target={user.profile?.satTargetScore} />
      {p.total >= 10 && (
        <div className={`grid items-start gap-4 ${tagged >= 10 ? "lg:grid-cols-2" : ""}`}>
          <section className={panel}>
            <h2 className={heading}>Activity</h2>
            <p className="mt-1 text-sm text-ink-2">
              {total} {total === 1 ? "question" : "questions"} in 12 weeks
              {p.streak > 0 ? ` · ${p.streak}-day streak` : ""}
            </p>
            <div className="my-4 grid w-fit grid-flow-col grid-rows-7 gap-1">
              {days.map(({ label, count }) => (
                <span
                  key={label}
                  title={label + ": " + count}
                  role="img"
                  aria-label={label + ", " + count + " questions"}
                  className={`size-3.5 rounded-[3px] ${!count ? "bg-surface-3" : count < 5 ? "bg-brand-tint-line" : count < 10 ? "bg-brand" : "bg-brand-deep"}`}
                />
              ))}
            </div>
            <details>
              <summary className={summary}>Show as table</summary>
              <div className="max-h-60 overflow-auto">
                <table aria-label="Daily activity" className="w-full text-left text-sm tabular-nums">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Questions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {days
                      .slice()
                      .reverse()
                      .map((d) => (
                        <tr key={d.label}>
                          <td>{d.label}</td>
                          <td>{d.count}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>
          {tagged >= 10 && (
            <section className={panel}>
              <h2 className={heading}>Why you miss questions</h2>
              <p className="mt-1 text-sm text-ink-2">{tagged} tagged mistakes</p>
              <div aria-hidden="true" className="my-4 flex h-3 overflow-hidden rounded-full">
                {causes.map((c) => (
                  <span key={c.label} className={c.color} style={{ width: (100 * c.count) / tagged + "%" }} />
                ))}
              </div>
              <div className="grid gap-2 text-sm sm:grid-cols-2">
                {causes.map((c) => (
                  <div className="flex items-center gap-2" key={c.label}>
                    <span className={"size-2 rounded-full " + c.color} />
                    {c.label} <strong>{c.count}</strong>
                  </div>
                ))}
              </div>
              <details className="mt-2">
                <summary className={summary}>Show as table</summary>
                <table aria-label="Reasons" className="w-full text-left text-sm tabular-nums">
                  <thead>
                    <tr>
                      <th>Reason</th>
                      <th>Count</th>
                      <th>Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {causes.map((c) => (
                      <tr key={c.label}>
                        <td>{c.label}</td>
                        <td>{c.count}</td>
                        <td>{Math.round((100 * c.count) / tagged)}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
              <Link
                href="/sat/review"
                className="inline-flex min-h-11 items-center text-sm font-semibold underline"
              >
                Review mistakes
              </Link>
            </section>
          )}
        </div>
      )}
      {!!skills.length && (
        <section className={panel}>
          <h2 className={heading}>By skill</h2>
          <div className="mt-4 grid grid-cols-[1.3fr_1fr] gap-3 text-sm text-ink-2 sm:grid-cols-[2fr_1.5fr_1fr_1fr]">
            <span>Skill</span>
            <span>Accuracy</span>
            <span className="hidden text-right sm:block">Answered</span>
            <span className="hidden text-right sm:block">Average time</span>
          </div>
          <ul className="mt-2 divide-y border-t">
            {skills.map((s) => (
              <li key={s.skill}>
                <Link
                  href={"/sat/practice?skill=" + encodeURIComponent(s.skill)}
                  className="grid min-h-14 grid-cols-[1.3fr_1fr] items-center gap-3 py-3 text-sm tabular-nums no-underline hover:bg-surface-2 sm:grid-cols-[2fr_1.5fr_1fr_1fr]"
                >
                  <span className="font-medium">{skillBySlug(s.skill)?.name ?? s.skill}</span>
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 flex-1 rounded-full bg-track">
                      <span
                        className="block h-full rounded-full bg-ink"
                        style={{ width: s.accuracy + "%" }}
                      />
                    </span>
                    {s.accuracy}%
                  </span>
                  <span className="hidden text-right sm:block">{s.count}</span>
                  <span className="hidden text-right sm:block">
                    {s.seconds === null ? "—" : s.seconds + "s"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <ScoreImport
        today={today}
        scores={scores.map(({ id, score, ebrw, math, takenAt }) => ({
          id,
          score,
          ebrw,
          math,
          takenAt: takenAt?.toISOString() ?? null,
        }))}
      />
    </div>
  );
}

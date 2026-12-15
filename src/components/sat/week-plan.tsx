import Link from "next/link";
import { Card } from "@/components/ui/controls";
import { CardTitle, StepsBar } from "@/components/ui/data";
import { Calendar, Check } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Session = { key: string; title: string; detail: string; href: string; done: boolean; progress: number | null; questions: number };

/**
 * This week's SAT sessions (issue 64): five sized blocks and two rest days, so a missed
 * day costs nothing. No streaks and no loss warnings, in keeping with Caliber's calm rule.
 */
export function WeekPlan({ sessions, done, perWeek, restDays, hasTarget }: {
  sessions: Session[];
  done: number;
  perWeek: number;
  restDays: number;
  hasTarget: boolean;
}) {
  const all = done >= perWeek;
  return (
    <Card className="gap-4 p-5" data-testid="week-plan">
      <CardTitle icon={Calendar} title="This week" />
      <StepsBar
        done={Math.min(done, perWeek)}
        total={perWeek}
        line={
          all
            ? "All five sessions done. Anything more this week is extra."
            : `${done} of ${perWeek} sessions done. ${restDays} days are rest days, so there's no need to practice every day.`
        }
      />
      <ol className="grid gap-2 md:grid-cols-2">
        {sessions.map((s) => (
          <li key={s.key}>
            <Link
              href={s.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 shadow-[inset_0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-colors hover:bg-subtle focus-visible:outline-ring",
                s.done && "bg-subtle",
              )}
            >
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full",
                  s.done ? "bg-ok-dot text-ok-ink" : "bg-white shadow-[inset_0_0_0_1.5px_var(--border)]",
                )}
                aria-hidden="true"
              >
                {s.done ? <Check className="size-3" bold /> : null}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-sm font-medium text-ink", s.done && "text-ink-2")}>{s.title}</span>
                <span className="block text-caption text-muted-foreground tabular-nums">
                  {s.progress != null && !s.done && s.progress > 0 ? `${s.progress} of ${s.questions} questions` : s.detail}
                  <span className="sr-only">{s.done ? ", done" : ", to do"}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      {!hasTarget ? (
        <p className="text-caption text-muted-foreground">
          Add a target score and a test date on your <Link className="underline" href="/profile">profile</Link> and the sessions size themselves to the time you have.
        </p>
      ) : null}
    </Card>
  );
}

import { FillBar } from "@/components/landing/motion-bits";
import { Check, Clock, RotateCcw } from "@/components/ui/icons";
import { ToolIcon } from "@/components/icons/CaliberIcons";
import { cn } from "@/lib/utils";

/*
 * Static product mocks for the SAT pages (round 6 design audit). Figures are
 * illustrative; each stage around them is labelled. Numbers stay in ink and
 * colour lives only on bars: rust weak, amber mid, green strong. The live
 * landing demos are in components/landing/showcases.tsx.
 */


/* Band colour for a percent: under 50 red, under 75 yellow, else green. */
const band = (v: number) => (v < 50 ? "bg-data-low" : v < 75 ? "bg-data-mid" : "bg-data-high");

export function Bar({ value, className, fill, delay }: { value: number; className?: string; fill?: string; delay?: number }) {
  return <FillBar value={value} fill={fill ?? band(value)} className={className} delay={delay} />;
}

/* Mocks carry no "Example" tags: the section around them says what they show. */
function Example() {
  return null;
}

export function PreviewCard({ title, aside, className, children }: { title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-[16px] bg-white shadow-[0_0_0_1px_rgba(22,21,19,.06),0_12px_32px_-8px_rgba(24,24,22,.08),0_2px_6px_rgba(24,24,22,.04)]", className)}>
      <div className="flex min-h-[52px] items-center justify-between gap-3 border-b px-5 py-3 sm:px-6">
        <span className="text-sm font-semibold text-ink">{title}</span>
        {aside ?? <Example />}
      </div>
      {children}
    </div>
  );
}

/* SAT block: the skills to work on, weakest first. */
export function SkillsPreview() {
  return (
    <PreviewCard title="Priority skills">
      <ul className="space-y-4 px-5 py-5 sm:px-6">
        {[
          ["Command of evidence", 42],
          ["Nonlinear functions", 63],
          ["Linear equations", 88],
        ].map(([k, v], i) => (
          <li key={k as string}>
            <div className="flex justify-between text-label">
              <span className="text-ink-2">{k}</span>
              <span className="font-semibold text-ink tabular-nums">{v}%</span>
            </div>
            <Bar value={v as number} className="mt-1.5" delay={i * 0.08} />
          </li>
        ))}
      </ul>
    </PreviewCard>
  );
}

/* The SAT player, one question in. */
export function SatPreview({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center justify-between text-label text-muted-foreground">
        <span>Math · Module 1</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock className="size-3.5" aria-hidden="true" />
          <span className="sr-only">Time left</span>
          18:42
        </span>
      </div>
      <p className="mt-3 text-sm font-medium text-ink">If 3x + 5 = 20, what is the value of x?</p>
      <ol className={cn("mt-3 grid gap-2 text-sm", compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2")}>
        {[
          ["A", "3"],
          ["B", "5"],
          ["C", "15"],
          ["D", "25"],
        ].map(([letter, value]) => (
          <li
            key={letter}
            className={cn(
              "flex items-center gap-2 rounded-[10px] px-2.5 py-2",
              letter === "B" ? "bg-ok-bg font-semibold text-ok-dark shadow-[0_0_0_1.5px_var(--ok)]" : "bg-white text-ink-2 shadow-[0_0_0_1px_var(--border)]",
            )}
          >
            <span className={cn("grid size-5 place-items-center rounded-full text-caption font-semibold", letter === "B" ? "bg-ok text-white" : "bg-tile")}>{letter}</span>
            <span className="tabular-nums">{value}</span>
            {letter === "B" ? (
              <>
                <Check className="ml-auto size-4" bold aria-hidden="true" />
                <span className="sr-only">Correct</span>
              </>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="mt-3 text-right text-label text-muted-foreground tabular-nums">Question 4 of 22</div>
    </div>
  );
}

/* Score range with the two sections. Numbers stay in ink; colour lives only on the bars (round 6). */
export function ScorePreview() {
  return (
    <PreviewCard title="Score range" aside={<span className="text-label text-muted-foreground">Estimate</span>}>
      <div className="px-5 py-5 sm:px-6">
        <div className="text-[32px] leading-10 font-semibold tracking-[-0.03em] text-ink tabular-nums">1310–1370</div>
        <ul className="mt-4 space-y-3.5">
          {[
            ["Reading and Writing", 66],
            ["Math", 82],
          ].map(([label, v], i) => (
            <li key={label as string}>
              <div className="flex justify-between text-label">
                <span className="text-ink-2">{label}</span>
                <span className="font-semibold text-ink tabular-nums">{v}%</span>
              </div>
              <Bar value={v as number} className="mt-1.5" delay={i * 0.08} />
            </li>
          ))}
        </ul>
      </div>
    </PreviewCard>
  );
}

/* SAT prep: a full practice test, both sections and the break. */
export function FullTestPreview() {
  return (
    <div className="rounded-[16px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center justify-between border-b px-4 py-2.5">
        <span className="text-label font-semibold text-ink">Full practice test</span>
        <Example />
      </div>
      <ul className="divide-y">
        {[
          ["Reading and Writing", "2 modules · 64 min", "640"],
          ["Break", "10 min", ""],
          ["Math", "2 modules · 70 min", "720"],
        ].map(([part, time, score]) => (
          <li key={part} className="flex items-center gap-3 px-4 py-2.5">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-ink">{part}</span>
              <span className="block text-caption text-muted-foreground">{time}</span>
            </span>
            {score ? <span className="text-sm font-semibold text-ink tabular-nums">{score}</span> : null}
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between border-t px-4 py-2.5">
        <span className="text-label text-muted-foreground">Total</span>
        <span className="text-[22px] leading-7 font-semibold tracking-[-0.02em] text-ink tabular-nums">1360</span>
      </div>
    </div>
  );
}

/* SAT prep: a module timer bar, like the test's. */
export function TimerPreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center justify-between text-label">
        <span className="font-semibold text-ink">Section 1, Module 2</span>
        <span className="inline-flex items-center gap-1 font-semibold text-ink tabular-nums">
          <Clock className="size-3.5" aria-hidden="true" />
          21:08
        </span>
      </div>
      <div className="mt-3 grid grid-cols-9 gap-1.5" aria-hidden="true">
        {Array.from({ length: 27 }, (_, i) => (
          <span
            key={i}
            className={cn("h-5 rounded-[5px]", i < 14 ? "bg-ink" : i === 14 ? "bg-white shadow-[0_0_0_1.5px_var(--ink)]" : i === 18 ? "bg-warn-bg shadow-[0_0_0_1px_var(--warn-line)]" : "bg-tile")}
          />
        ))}
      </div>
      <div className="mt-3 text-caption text-muted-foreground">14 answered · 1 marked for review</div>
    </div>
  );
}

/* SAT prep: when a missed question comes back. */
export function ReviewDaysPreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center gap-2 text-label font-semibold text-ink">
        <RotateCcw className="size-4" aria-hidden="true" />
        Missed: Boundaries, question 12
      </div>
      <ol className="mt-3 grid grid-cols-4 gap-2 text-center">
        {[
          ["Day 1", true],
          ["Day 3", true],
          ["Day 7", false],
          ["Day 21", false],
        ].map(([d, done]) => (
          <li key={d as string} className={cn("rounded-[10px] px-1 py-2 text-caption font-semibold", done ? "bg-ok-bg text-ok-dark" : "bg-tile text-ink-2")}>
            {d}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* SAT prep: calculator and reference sheet on every Math question. */
export function ToolsPreview() {
  return (
    <div className="flex gap-2">
      {(
        [
          ["desmos", "Desmos calculator"],
          ["reference", "Reference sheet"],
        ] as const
      ).map(([name, label]) => (
        <div key={label} className="flex flex-1 flex-col items-center gap-2 rounded-[16px] bg-white px-3 py-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
          <ToolIcon name={name} />
          <span className="text-label font-semibold text-ink">{label}</span>
        </div>
      ))}
    </div>
  );
}

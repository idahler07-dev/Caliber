import { Badge } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { AffordabilityBadge, CategoryTag } from "@/components/ui/states";
import { Check, Clock } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/*
 * Small, static product previews for the public pages. Every figure is an
 * example and each card says so once, in its header. Built from the kit's own
 * pieces (CollegeLogo, CategoryTag, Badge, CRing), so they look like the app.
 */

export function PreviewCard({ title, aside, className, children }: { title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-md)]", className)}>
      <div className="flex items-center justify-between gap-3 border-b px-6 py-4">
        <span className="text-sm font-semibold text-ink">{title}</span>
        {aside ?? <span className="text-label text-muted-foreground">Example</span>}
      </div>
      {children}
    </div>
  );
}

const LIST = [
  { name: "Amherst College", place: "Amherst, MA", category: "REACH" as const, risk: "LIKELY_AFFORDABLE" as const, due: "Nov 1", round: "ED" },
  { name: "University of Rochester", place: "Rochester, NY", category: "MATCH" as const, risk: "DEPENDS_ON_FULL_AID" as const, due: "Jan 5", round: "RD" },
  { name: "DePauw University", place: "Greencastle, IN", category: "SAFETY" as const, risk: "DEPENDS_ON_FULL_AID" as const, due: "Nov 15", round: "EA" },
];

/* The hero card: a short college list, the way the app shows it. */
export function ListPreview() {
  return (
    <PreviewCard title="Your college list">
      <ul className="divide-y">
        {LIST.map((c) => (
          <li key={c.name} className="flex items-center gap-3 px-6 py-4 sm:gap-4">
            <CollegeLogo name={c.name} size={40} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-ink">{c.name}</div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="text-label text-muted-foreground">{c.place}</span>
                <span className="sm:hidden">
                  <CategoryTag category={c.category} />
                </span>
              </div>
            </div>
            <div className="hidden w-24 sm:block">
              <CategoryTag category={c.category} />
            </div>
            <div className="hidden w-44 md:block">
              <AffordabilityBadge risk={c.risk} />
            </div>
            <div className="w-16 shrink-0 text-right">
              <div className="text-sm font-semibold text-ink tabular-nums">{c.due}</div>
              <div className="text-caption text-muted-foreground">{c.round}</div>
            </div>
          </li>
        ))}
      </ul>
    </PreviewCard>
  );
}

/* Aid policy of one college, as on its page. */
export function AidPreview() {
  const rows = [
    ["Need-blind for international students", true],
    ["Meets full demonstrated need", true],
    ["Takes the CSS Profile", true],
    ["Merit scholarships for internationals", false],
  ] as const;
  return (
    <PreviewCard title="Aid for international students">
      <div className="flex items-center gap-3 px-6 pt-4">
        <CollegeLogo name="Amherst College" size={40} />
        <div>
          <div className="text-sm font-semibold text-ink">Amherst College</div>
          <div className="text-label text-muted-foreground">Source: the college&apos;s aid page</div>
        </div>
      </div>
      <ul className="space-y-3 px-6 pt-4 pb-6">
        {rows.map(([label, yes]) => (
          <li key={label} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-ink-2">{label}</span>
            {yes ? (
              <span className="grid size-5 place-items-center rounded-full bg-ok-fill text-ok-ink">
                <Check className="size-3" bold aria-hidden="true" />
                <span className="sr-only">Yes</span>
              </span>
            ) : (
              <span className="text-label text-muted-foreground">No</span>
            )}
          </li>
        ))}
      </ul>
    </PreviewCard>
  );
}

/* What a year costs, and what aid leaves to pay. */
export function CostPreview() {
  return (
    <PreviewCard title="What you would pay">
      <div className="space-y-4 px-6 py-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-label text-muted-foreground">You pay a year</div>
            <div className="text-[32px] leading-10 font-semibold tracking-[-0.03em] text-ink tabular-nums">$21,000</div>
          </div>
          <div className="text-right text-label text-muted-foreground tabular-nums">of $86,000 cost</div>
        </div>
        <div role="img" aria-label="$65,000 of $86,000 covered by aid, $21,000 left to pay" className="flex h-2.5 gap-1">
          <div className="h-full rounded-full bg-ink" style={{ width: "75.6%" }} />
          <div className="h-full flex-1 rounded-full bg-track" />
        </div>
        <dl className="grid grid-cols-3 gap-3 border-t pt-4 text-label">
          {[
            ["Tuition and housing", "$86,000"],
            ["College grant", "$65,000"],
            ["Your share", "$21,000"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 font-semibold text-ink tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </PreviewCard>
  );
}

/* Deadlines, each shown in the student's own time. */
export function DeadlinePreview() {
  const rows = [
    { name: "Amherst College", round: "Early Decision", mon: "Nov", day: "1", local: "Nov 2, 5:59 am", soon: true },
    { name: "DePauw University", round: "Early Action", mon: "Nov", day: "15", local: "Nov 16, 5:59 am", soon: false },
    { name: "University of Rochester", round: "Regular Decision", mon: "Jan", day: "5", local: "Jan 6, 5:59 am", soon: false },
  ];
  return (
    <PreviewCard title="Deadlines" aside={<span className="text-label text-muted-foreground">Your time: Lagos</span>}>
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-3 px-6 py-4">
            <div className={cn("grid w-11 shrink-0 place-items-center rounded-[10px] py-1 leading-none shadow-[0_0_0_1px_var(--border)]", r.soon && "shadow-[0_0_0_1.5px_var(--ink)]")}>
              <span className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">{r.mon}</span>
              <span className="mt-0.5 text-base font-semibold text-ink tabular-nums">{r.day}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-ink">{r.name}</div>
              <div className="text-label text-muted-foreground">{r.round}</div>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-label font-medium text-ink tabular-nums">
                <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                {r.local}
              </div>
            </div>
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
              "flex items-center gap-2 rounded-[10px] bg-white px-2.5 py-2",
              letter === "B" ? "font-semibold text-ink shadow-[0_0_0_1.5px_var(--ink)]" : "text-ink-2 shadow-[0_0_0_1px_var(--border)]",
            )}
          >
            <span className="grid size-5 place-items-center rounded-full bg-tile text-caption font-semibold">{letter}</span>
            <span className="tabular-nums">{value}</span>
            {letter === "B" ? <span className="sr-only">(chosen)</span> : null}
          </li>
        ))}
      </ol>
      <div className="mt-3 flex items-center justify-between">
        <Badge variant="ok">Correct</Badge>
        <span className="text-label text-muted-foreground tabular-nums">Question 4 of 22</span>
      </div>
    </div>
  );
}

/* Score range with the two sections. */
export function ScorePreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="text-label text-muted-foreground">Score estimate</div>
      <div className="mt-1 text-[28px] leading-9 font-semibold tracking-[-0.03em] text-ink tabular-nums">1310–1370</div>
      <div className="mt-4 space-y-3">
        {[
          ["Reading and Writing", 66],
          ["Math", 74],
        ].map(([label, v]) => (
          <div key={label as string} className="space-y-1">
            <div className="flex justify-between text-label">
              <span className="text-ink-2">{label}</span>
              <span className="font-medium text-ink tabular-nums">{v}%</span>
            </div>
            <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-track">
              <div className="h-full rounded-full bg-ink" style={{ width: `${v}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Fit score with its parts, for one college. */
export function FitPreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center gap-3">
        <CollegeLogo name="University of Rochester" size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-ink">Rochester</div>
          <CategoryTag category="MATCH" />
        </div>
        <div className="text-right">
          <div className="text-[24px] leading-8 font-semibold tracking-[-0.03em] text-ink tabular-nums">78</div>
          <div className="text-caption text-muted-foreground">Fit</div>
        </div>
      </div>
      <dl className="mt-4 space-y-2 border-t pt-3 text-label">
        {[
          ["SAT", "In range"],
          ["Grades", "Above average"],
          ["Aid", "Need-aware"],
          ["You pay", "$21,000 a year"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="font-medium text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* Essay rubric score with three of its parts. */
export function EssayPreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-baseline justify-between">
        <span className="text-label text-muted-foreground">Personal statement</span>
        <span className="tabular-nums">
          <span className="text-[28px] leading-9 font-semibold tracking-[-0.03em] text-ink">82</span>
          <span className="text-sm text-muted-foreground"> / 100</span>
        </span>
      </div>
      <div className="mt-3 space-y-3">
        {[
          ["Prompt fit", 18],
          ["Specific detail", 16],
          ["Reflection", 14],
        ].map(([label, score]) => (
          <div key={label as string} className="space-y-1">
            <div className="flex justify-between text-label">
              <span className="text-ink-2">{label}</span>
              <span className="font-medium text-ink tabular-nums">{score} / 20</span>
            </div>
            <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-track">
              <div className="h-full rounded-full bg-ink" style={{ width: `${((score as number) / 20) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

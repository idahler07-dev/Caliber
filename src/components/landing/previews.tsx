import { CollegeLogo } from "@/components/ui/data";
import { CategoryTag } from "@/components/ui/states";
import { CaliberMark } from "@/components/ui/logo";
import { CalSeat } from "@/components/ui/cal-seat";
import {
  Calculator,
  Chalkboard,
  Check,
  Clock,
  FileText,
  Formula,
  Home,
  ListChecks,
  RotateCcw,
  Search,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/*
 * Product mocks for the public pages (design/PUBLIC-PAGES-PLAN.md, round 3).
 * Every figure is an example, and each mock says so once, in its header.
 * Built from the kit's own pieces (CollegeLogo, CategoryTag) so they look like
 * the app. Bars take their colour from their value: green high, blue middle,
 * amber low.
 */

const toneFor = (pct: number) => (pct >= 80 ? "bg-ok" : pct >= 60 ? "bg-sky" : "bg-amber-bar");

export function Bar({ value, className }: { value: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("h-1.5 overflow-hidden rounded-full bg-track", className)}>
      <div className={cn("h-full rounded-full", toneFor(value))} style={{ width: `${value}%` }} />
    </div>
  );
}

function Example() {
  return <span className="text-label text-muted-foreground">Example</span>;
}

export function PreviewCard({ title, aside, className, children }: { title: string; aside?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-md)]", className)}>
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5 sm:px-6">
        <span className="text-sm font-semibold text-ink">{title}</span>
        {aside ?? <Example />}
      </div>
      {children}
    </div>
  );
}

/* The four colleges every mock uses: real crests, example figures. */
const LIST = [
  { name: "Amherst College", label: "Amherst College", place: "Amherst, MA", category: "REACH" as const, aid: "Need-blind", pay: "$14,000", due: "Nov 1", round: "Early Decision" },
  { name: "Williams College", label: "Williams College", place: "Williamstown, MA", category: "REACH" as const, aid: "Full need met", pay: "$16,500", due: "Nov 15", round: "Early Decision" },
  { name: "Grinnell College", label: "Grinnell College", place: "Grinnell, IA", category: "MATCH" as const, aid: "Full need met", pay: "$19,000", due: "Jan 15", round: "Regular" },
  { name: "Purdue University-Main Campus", label: "Purdue University", place: "West Lafayette, IN", category: "SAFETY" as const, aid: "Little aid", pay: "$52,000", due: "Nov 1", round: "Early Action" },
];

const NAV = [
  { icon: Home, label: "Home" },
  { icon: ListChecks, label: "My colleges", on: true },
  { icon: Search, label: "Explore" },
  { icon: Chalkboard, label: "SAT prep" },
  { icon: FileText, label: "Essays" },
];

/*
 * The hero showcase: the app itself, in a window. Sidebar on laptop, the list
 * with a stat strip, and two floating cards (essay review, SAT goal).
 */
export function HeroShowcase() {
  return (
    <div className="relative">
      <CalSeat size={72} side="left" inset={64}>
      <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-lg)]">
        {/* window bar */}
        <div className="flex items-center justify-between gap-3 border-b bg-subtle px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-bad-dot" />
            <span className="size-2.5 rounded-full bg-warn-dot" />
            <span className="size-2.5 rounded-full bg-ok-dot" />
          </div>
          <span className="truncate text-label font-medium text-muted-foreground">caliber · My colleges</span>
          <span className="w-[42px]" aria-hidden="true" />
        </div>

        <div className="flex">
          {/* sidebar */}
          <div className="hidden w-52 shrink-0 border-r bg-subtle p-3 lg:block">
            <div className="flex items-center gap-2 px-2 pt-1 pb-4">
              <CaliberMark className="size-6" />
              <span className="text-sm font-semibold tracking-[-0.01em] text-ink">Caliber</span>
            </div>
            <ul className="space-y-0.5">
              {NAV.map((n) => {
                const I = n.icon;
                return (
                  <li
                    key={n.label}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm",
                      n.on ? "bg-white font-semibold text-ink shadow-[0_0_0_1px_var(--border),var(--sh-xs)]" : "font-medium text-ink-2",
                    )}
                  >
                    <I className={cn("size-[18px]", n.on ? "text-ink" : "text-muted-foreground")} filled={n.on} aria-hidden="true" />
                    {n.label}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* main */}
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex items-end justify-between gap-3">
              <div>
                <div className="text-[22px] leading-7 font-semibold tracking-[-0.02em] text-ink">My colleges</div>
                <div className="mt-0.5 text-label text-muted-foreground">Fit, aid, cost and deadlines in one list</div>
              </div>
              <span className="rounded-full bg-tile px-2.5 py-1 text-caption font-medium text-muted-foreground">Example</span>
            </div>

            <dl className="mt-4 grid grid-cols-3 overflow-hidden rounded-[14px] shadow-[0_0_0_1px_var(--border)]">
              {[
                ["Colleges", "4", "2 Reach · 1 Match · 1 Safety"],
                ["Next deadline", "Nov 1", "Amherst, Early Decision"],
                ["Lowest cost", "$14,000", "a year after aid"],
              ].map(([k, v, line], i) => (
                <div key={k} className={cn("min-w-0 px-3 py-3 sm:px-4", i > 0 && "border-l")}>
                  <dt className="truncate text-caption font-medium text-muted-foreground">{k}</dt>
                  <dd className="mt-0.5 text-lg leading-6 font-semibold tracking-[-0.02em] text-ink tabular-nums sm:text-[22px] sm:leading-7">{v}</dd>
                  <dd className="mt-0.5 hidden truncate text-caption text-muted-foreground sm:block">{line}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 overflow-hidden rounded-[14px] shadow-[0_0_0_1px_var(--border)]">
              <div className="hidden grid-cols-[minmax(0,1fr)_96px_112px_88px_96px] gap-4 border-b bg-subtle px-4 py-2 text-caption font-medium text-muted-foreground md:grid">
                <span>College</span>
                <span>Fit</span>
                <span>Aid for you</span>
                <span className="text-right">You pay</span>
                <span className="text-right">Deadline</span>
              </div>
              <ul className="divide-y">
                {LIST.map((c) => (
                  <li key={c.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_96px_112px_88px_96px] md:gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <CollegeLogo name={c.name} size={36} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-ink">{c.label}</div>
                        <div className="truncate text-caption text-muted-foreground md:hidden">
                          {c.aid} · {c.pay} a year
                        </div>
                        <div className="hidden truncate text-caption text-muted-foreground md:block">{c.place}</div>
                      </div>
                    </div>
                    <div className="max-md:hidden">
                      <CategoryTag category={c.category} />
                    </div>
                    <div className="text-label font-medium text-ink-2 max-md:hidden">{c.aid}</div>
                    <div className="text-right text-sm font-semibold text-ink tabular-nums max-md:hidden">{c.pay}</div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-ink tabular-nums">{c.due}</div>
                      <div className="text-caption text-muted-foreground">{c.round}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      </CalSeat>

      {/* floating cards, laptop only */}
      <div className="absolute -bottom-10 -left-10 z-10 hidden w-64 rounded-[18px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] xl:block">
        <div className="flex items-baseline justify-between">
          <span className="text-label font-medium text-muted-foreground">Essay review</span>
          <span className="tabular-nums">
            <span className="text-[26px] leading-8 font-semibold tracking-[-0.03em] text-ink">82</span>
            <span className="text-label text-muted-foreground"> / 100</span>
          </span>
        </div>
        <div className="mt-2 space-y-2">
          {[
            ["Specific detail", 90],
            ["Reflection", 70],
            ["Structure", 55],
          ].map(([k, v]) => (
            <div key={k as string}>
              <div className="flex justify-between text-caption">
                <span className="text-ink-2">{k}</span>
                <span className="font-medium text-ink tabular-nums">{v}</span>
              </div>
              <Bar value={v as number} className="mt-1" />
            </div>
          ))}
        </div>
      </div>
      <div className="absolute top-8 -right-10 z-10 hidden w-56 rounded-[18px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] xl:block">
        <div className="text-label font-medium text-muted-foreground">SAT goal</div>
        <div className="mt-1 flex items-baseline gap-2 tabular-nums">
          <span className="text-[26px] leading-8 font-semibold tracking-[-0.03em] text-ink">1320</span>
          <span className="text-muted-foreground">→</span>
          <span className="text-[26px] leading-8 font-semibold tracking-[-0.03em] text-sky-text">1480</span>
        </div>
        <div className="mt-1 text-caption text-muted-foreground">Puts Williams in your range</div>
      </div>
    </div>
  );
}

/* Overview card: one college's fit, with its parts. */
export function FitPreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center gap-3">
        <CollegeLogo name="Grinnell College" size={36} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-ink">Grinnell College</div>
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
          ["Aid", "Full need met"],
          ["You pay", "$19,000 a year"],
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

/* Overview card: practice scores over four weeks. */
export function TrendPreview() {
  const bars = [
    ["Wk 1", 1240],
    ["Wk 2", 1290],
    ["Wk 3", 1330],
    ["Wk 4", 1380],
  ] as const;
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="text-label text-muted-foreground">Practice test score</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-[28px] leading-9 font-semibold tracking-[-0.03em] text-ink tabular-nums">1380</span>
        <span className="text-label font-semibold text-ok-dark tabular-nums">+140</span>
      </div>
      <div className="mt-3 flex h-24 items-end gap-2" role="img" aria-label="Scores rise from 1240 to 1380 over four weeks">
        {bars.map(([wk, v], i) => (
          <div key={wk} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <div className={cn("w-full rounded-t-[6px]", i === bars.length - 1 ? "bg-sky" : "bg-sky-line")} style={{ height: Math.round(((v - 1150) / 250) * 76) }} />
            <span className="text-caption text-muted-foreground">{wk}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* Overview card: the essay score with three parts. */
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
          ["Specific detail", 90],
          ["Reflection", 70],
          ["Structure", 55],
        ].map(([label, v]) => (
          <div key={label as string} className="space-y-1">
            <div className="flex justify-between text-label">
              <span className="text-ink-2">{label}</span>
              <span className="font-medium text-ink tabular-nums">{v}</span>
            </div>
            <Bar value={v as number} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* Aid policy of one college, as on its page. */
export function AidPreview() {
  const rows = [
    ["Need-blind for international students", true],
    ["Meets full demonstrated need", true],
    ["Takes the CSS Profile", true],
    ["Merit scholarships", false],
  ] as const;
  return (
    <PreviewCard title="Aid for international students">
      <div className="flex items-center gap-3 px-5 pt-4 sm:px-6">
        <CollegeLogo name="Amherst College" size={40} />
        <div>
          <div className="text-sm font-semibold text-ink">Amherst College</div>
          <div className="text-label text-muted-foreground">From the college&apos;s aid page</div>
        </div>
      </div>
      <ul className="space-y-3 px-5 pt-4 pb-5 sm:px-6">
        {rows.map(([label, yes]) => (
          <li key={label} className="flex items-center justify-between gap-3 text-sm">
            <span className="text-ink-2">{label}</span>
            {yes ? (
              <span className="inline-flex items-center gap-1 text-label font-semibold text-ok-dark">
                <Check className="size-3.5" bold aria-hidden="true" />
                Yes
              </span>
            ) : (
              <span className="text-label font-medium text-muted-foreground">No</span>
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
    <PreviewCard title="What you would pay at Grinnell">
      <div className="space-y-4 px-5 py-5 sm:px-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-label text-muted-foreground">You pay a year</div>
            <div className="text-[32px] leading-10 font-semibold tracking-[-0.03em] text-ink tabular-nums">$19,000</div>
          </div>
          <div className="text-right text-label text-muted-foreground tabular-nums">of $87,000</div>
        </div>
        <div role="img" aria-label="$68,000 of $87,000 covered by aid, $19,000 left to pay" className="flex h-2.5 gap-1">
          <div className="h-full rounded-full bg-ok" style={{ width: "78%" }} />
          <div className="h-full flex-1 rounded-full bg-amber-bar" />
        </div>
        <dl className="grid grid-cols-3 gap-3 border-t pt-4 text-label">
          {[
            ["Full cost", "$87,000"],
            ["College grant", "$68,000"],
            ["Your share", "$19,000"],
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
    { name: "Amherst College", label: "Amherst College", round: "Early Decision", mon: "Nov", day: "1", local: "Nov 2, 9:59 am", soon: true },
    { name: "Williams College", label: "Williams College", round: "Early Decision", mon: "Nov", day: "15", local: "Nov 16, 9:59 am", soon: false },
    { name: "Grinnell College", label: "Grinnell College", round: "Regular Decision", mon: "Jan", day: "15", local: "Jan 16, 10:59 am", soon: false },
  ];
  return (
    <PreviewCard title="Deadlines" aside={<span className="text-label text-muted-foreground">Your time: Tashkent</span>}>
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
            <div className={cn("grid w-11 shrink-0 place-items-center rounded-[10px] py-1 leading-none", r.soon ? "bg-peach-bg shadow-[0_0_0_1px_var(--peach-line)]" : "shadow-[0_0_0_1px_var(--border)]")}>
              <span className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">{r.mon}</span>
              <span className="mt-0.5 text-base font-semibold text-ink tabular-nums">{r.day}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-ink">{r.label}</div>
              <div className="text-label text-muted-foreground">{r.round}</div>
            </div>
            <div className="inline-flex items-center gap-1 text-label font-medium text-ink tabular-nums">
              <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
              {r.local}
            </div>
          </li>
        ))}
      </ul>
    </PreviewCard>
  );
}

/* SAT block: current score to goal, with the two sections. */
export function GoalPreview() {
  return (
    <PreviewCard title="Your SAT" aside={<span className="text-label text-muted-foreground">Example</span>}>
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="text-label text-muted-foreground">Now</div>
            <div className="text-[34px] leading-10 font-semibold tracking-[-0.03em] text-ink tabular-nums">1320</div>
          </div>
          <span className="pb-2 text-muted-foreground" aria-hidden="true">→</span>
          <div className="text-right">
            <div className="text-label text-muted-foreground">Goal</div>
            <div className="text-[34px] leading-10 font-semibold tracking-[-0.03em] text-sky-text tabular-nums">1480</div>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          {[
            ["Math", 700, 87],
            ["Reading and Writing", 620, 62],
          ].map(([k, v, pct]) => (
            <div key={k as string}>
              <div className="flex justify-between text-label">
                <span className="text-ink-2">{k}</span>
                <span className="font-semibold text-ink tabular-nums">{v}</span>
              </div>
              <Bar value={pct as number} className="mt-1.5" />
            </div>
          ))}
        </div>
      </div>
    </PreviewCard>
  );
}

/* SAT block: the skills to work on, weakest first. */
export function SkillsPreview() {
  return (
    <PreviewCard title="Skills to work on" aside={<span className="text-label text-muted-foreground">Example</span>}>
      <ul className="space-y-4 px-5 py-5 sm:px-6">
        {[
          ["Command of evidence", 48],
          ["Nonlinear functions", 57],
          ["Boundaries", 64],
          ["Linear equations", 86],
        ].map(([k, v]) => (
          <li key={k as string}>
            <div className="flex justify-between text-label">
              <span className="text-ink-2">{k}</span>
              <span className="font-semibold text-ink tabular-nums">{v}% right</span>
            </div>
            <Bar value={v as number} className="mt-1.5" />
          </li>
        ))}
      </ul>
    </PreviewCard>
  );
}

/* Essays block: the full review, with one question to answer. */
export function EssayReviewPreview() {
  return (
    <PreviewCard title="Essay review" aside={<span className="text-label text-muted-foreground">Common App · Example</span>}>
      <div className="px-5 py-5 sm:px-6">
        <div className="flex items-baseline gap-3">
          <span className="text-[40px] leading-[44px] font-semibold tracking-[-0.03em] text-ink tabular-nums">82</span>
          <span className="text-body text-muted-foreground">out of 100</span>
          <span className="ml-auto rounded-full bg-warn-bg px-2.5 py-1 text-caption font-semibold text-warn">2 parts to work on</span>
        </div>
        <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {[
            ["Prompt fit", 18, 20],
            ["Specific detail", 18, 20],
            ["Reflection", 14, 20],
            ["Structure", 8, 15],
          ].map(([k, v, max]) => (
            <div key={k as string}>
              <div className="flex justify-between text-label">
                <span className="text-ink-2">{k}</span>
                <span className="font-semibold text-ink tabular-nums">
                  {v} / {max}
                </span>
              </div>
              <Bar value={Math.round(((v as number) / (max as number)) * 100)} className="mt-1.5" />
            </div>
          ))}
        </div>
        <p className="mt-5 rounded-[12px] bg-sky-bg px-4 py-3 text-label text-sky-text">
          Paragraph three says what happened. What did it change in how you think?
        </p>
      </div>
    </PreviewCard>
  );
}

/* Essays block: every essay each college asks for, and where it stands. */
export function SupplementsPreview() {
  const rows = [
    ["Amherst College", "Amherst College", 2, 2],
    ["Williams College", "Williams College", 1, 2],
    ["Grinnell College", "Grinnell College", 0, 1],
  ] as const;
  return (
    <PreviewCard title="Essays by college">
      <ul className="divide-y">
        {rows.map(([name, label, done, total]) => (
          <li key={name} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
            <CollegeLogo name={name} size={32} />
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{label}</span>
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-caption font-semibold tabular-nums",
                done === total ? "bg-ok-bg text-ok-dark" : done > 0 ? "bg-sky-bg text-sky-text" : "bg-tile text-ink-2",
              )}
            >
              {done === total ? "Done" : `${done} of ${total}`}
            </span>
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

/* Score range with the two sections. */
export function ScorePreview() {
  return (
    <div className="rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
      <div className="flex items-center justify-between">
        <span className="text-label text-muted-foreground">Score range</span>
        <Example />
      </div>
      <div className="mt-1 text-[28px] leading-9 font-semibold tracking-[-0.03em] text-ink tabular-nums">1310–1370</div>
      <div className="mt-4 space-y-3">
        {[
          ["Reading and Writing", 66],
          ["Math", 82],
        ].map(([label, v]) => (
          <div key={label as string} className="space-y-1">
            <div className="flex justify-between text-label">
              <span className="text-ink-2">{label}</span>
              <span className="font-medium text-ink tabular-nums">{v}% right</span>
            </div>
            <Bar value={v as number} />
          </div>
        ))}
      </div>
    </div>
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
        <span className="text-[22px] leading-7 font-semibold tracking-[-0.02em] text-sky-text tabular-nums">1360</span>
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
      {[
        [Calculator, "Calculator"],
        [Formula, "Reference sheet"],
      ].map(([I, label]) => {
        const Ico = I as typeof Calculator;
        return (
          <div key={label as string} className="flex flex-1 flex-col items-center gap-2 rounded-[16px] bg-white px-3 py-4 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
            <span className="grid size-10 place-items-center rounded-[12px] bg-sky-bg text-sky-text">
              <Ico className="size-5" aria-hidden="true" />
            </span>
            <span className="text-label font-semibold text-ink">{label as string}</span>
          </div>
        );
      })}
    </div>
  );
}

"use client";
/*
 * Data parts for Home and the college pages (PLAN 6, 8, 11.5).
 * - StatTile: label, big number (32px extra-bold, tabular), one line of context.
 * - FactRow: label left, value right; "Not verified" in grey when there is no value.
 * - CategoryTag: Reach (red dot), Match (grey dot), Safety (green dot), always with the word.
 * - DeadlinePill: days left, neutral until the last 3 days, then red (numbers plan, Dec 15).
 * - CollegeLogo: the official logo, or initials in a circle when missing (PLAN 13).
 * - Tabs: underline tabs for pages; a pill slides under the current tab.
 */
import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { motion } from "motion/react";
import { HelpCircle, Info } from "./icons";
import { Badge } from "./controls";
import { Tooltip } from "./overlays";
import { cn } from "@/lib/utils";

export function StatTile({ label, value, line, className }: { label: string; value: React.ReactNode; line?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border),var(--sh-sm)] max-md:p-4", className)}>
      <div className="text-label font-medium leading-5 text-muted-foreground">{label}</div>
      <div className="mt-1 text-[32px] font-extrabold leading-10 tracking-[-.025em] text-ink tabular-nums max-md:text-[26px] max-md:leading-8">{value}</div>
      {line && <div className="mt-1 text-label leading-5 text-ink-2">{line}</div>}
    </div>
  );
}

/*
 * StatGroup: headline facts in an open grid on the card, no inner boxes.
 * 2 by 2 on phone, 4 across from 768px. Figures never wrap; context sits on
 * its own line under the figure.
 */
export type Stat = { label: string; value: React.ReactNode; line?: React.ReactNode; extra?: React.ReactNode };

export function StatGroup({ stats, className }: { stats: Stat[]; className?: string }) {
  // no boxes: the facts sit on the card in an open grid, each with a short accent rule above it
  return (
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4", className)}>
      {stats.map((s) => (
        <div key={s.label} className="flex min-w-0 flex-col gap-1 border-t-2 border-ink/10 pt-3">
          <dt className="text-label font-medium leading-5 text-muted-foreground">{s.label}</dt>
          <dd className="whitespace-nowrap text-[28px] font-extrabold leading-9 tracking-[-.025em] text-ink tabular-nums max-md:text-h3 max-md:leading-7">{s.value}</dd>
          {s.extra && <dd className="mt-1">{s.extra}</dd>}
          {s.line && <dd className="text-label leading-[18px] text-muted-foreground">{s.line}</dd>}
        </div>
      ))}
    </dl>
  );
}

/* Small bar for a share, e.g. fit. The accent fills it. */
export function MeterBar({ value, label }: { value: number; label: string }) {
  return (
    <div role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className="h-1.5 w-full overflow-hidden rounded-full bg-track">
      <div className="h-full rounded-full bg-cal-strong" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function FactRow({ label, value, hint, source }: { label: string; value?: React.ReactNode; hint?: string; source?: string }) {
  const missing = value == null || value === "";
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-3 last:border-b-0">
      <dt className="flex items-center gap-1.5 text-sm text-ink-2">
        {label}
        {hint && (
          <Tooltip content={hint}>
            <button type="button" aria-label={`What is ${label}?`} className="relative grid size-4 cursor-help place-items-center rounded-full text-muted-foreground outline-2 outline-offset-2 outline-transparent after:absolute after:-inset-3.5 hover:text-ink focus-visible:outline-ring">
              <HelpCircle className="size-3.5" />
            </button>
          </Tooltip>
        )}
      </dt>
      <dd className={cn("text-right text-sm tabular-nums", missing ? "font-medium text-muted-foreground" : "font-semibold text-ink")}>
        {missing ? "Not verified" : value}
        {source && !missing && <span className="sr-only">. Source: {source}</span>}
      </dd>
    </div>
  );
}

/* Reach / Match / Safety: a neutral pill with a coloured dot, so a category never reads as a warning. */
const CATEGORY = {
  reach: { word: "Reach", dot: "bg-bad-dot" },
  match: { word: "Match", dot: "bg-warn-dot" },
  safety: { word: "Safety", dot: "bg-ok-dot" },
} as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY; className?: string }) {
  const c = CATEGORY[category];
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 text-xs font-semibold text-ink shadow-[inset_0_0_0_1px_var(--input)]", className)}>
      <span aria-hidden="true" className={cn("size-2 rounded-full", c.dot)} />
      {c.word}
    </span>
  );
}

/* Days left (PLAN 6.5; numbers plan, Dec 15): neutral until the last 3 days, then red; solid red once passed. Only one warning colour, so red always means "now". */
export function DeadlinePill({ daysLeft, done }: { daysLeft: number; done?: boolean }) {
  if (done)
    return (
      <Badge variant="ok">
        Submitted
      </Badge>
    );
  if (daysLeft < 0)
    return (
      <Badge variant="solid">
        {-daysLeft === 1 ? "1 day late" : `${-daysLeft} days late`}
      </Badge>
    );
  const text = daysLeft === 0 ? "Due today" : daysLeft === 1 ? "Due tomorrow" : `${daysLeft} days left`;
  const variant = daysLeft <= 3 ? "bad" : "muted";
  return (
    <Badge variant={variant} dot={variant === "bad"} className="tabular-nums">
      {text}
    </Badge>
  );
}

/*
 * College logo (PLAN 13): the college's own logo in a rounded square tile with
 * a hairline, sized to the row. `src` comes from the college record, which also
 * stores where the logo came from (`source`, shown on hover and to screen
 * readers). With no logo, or one that fails to load, a monogram tile in the
 * kit's neutrals: never a guessed or redrawn logo.
 */
export function CollegeLogo({
  name,
  src,
  source,
  size = 40,
  color,
  className,
}: {
  name: string;
  src?: string;
  source?: string;
  size?: number;
  color?: string; // the college's own colour, from its record; the monogram tile takes it
  className?: string;
}) {
  const [broken, setBroken] = React.useState(false);
  const words = name.replace(/^(The)\s+/i, "").split(/\s+/);
  const core = words.filter((w) => /^[A-Z]/.test(w) && !/^(University|College|Institute|Of)$/i.test(w));
  const initials = (core.length ? core : words).slice(0, 2).map((w) => w[0]).join("");
  const radius = Math.round(size * 0.26);
  const show = src && !broken;
  return (
    <span
      title={show && source ? `${name} logo · ${source}` : undefined}
      className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-white", show && "shadow-[0_0_0_1px_var(--border),var(--sh-xs)]", className)}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {show ? (
        <img src={src} alt={`${name} logo`} className="size-full object-contain p-[12%]" onError={() => setBroken(true)} />
      ) : (
        <span
          aria-hidden="true"
          className={cn("grid size-full place-items-center font-semibold tracking-[-.01em]", color ? "text-white" : "bg-tile text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]")}
          style={{ fontSize: Math.round(size * (initials.length > 1 ? 0.36 : 0.44)), background: color }}
        >
          {initials || name[0]}
        </span>
      )}
    </span>
  );
}

/* College header row: logo, name, place and facts. Wraps cleanly on phones. */
export function CollegeHeader({ name, meta, logo, source, color, aside }: { name: string; meta: string; logo?: string; source?: string; color?: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3.5">
      <CollegeLogo name={name} src={logo} source={source} color={color} size={52} />
      <div className="min-w-0 flex-1">
        <div className="text-lg font-bold leading-6 tracking-[-.01em] text-ink">{name}</div>
        <div className="text-label leading-5 text-muted-foreground">{meta}</div>
      </div>
      {aside}
    </div>
  );
}

/* Short note under a section: where the numbers come from. */
export function SourceNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-1.5 text-label leading-5 text-muted-foreground">
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/* Underline tabs (pages); Segmented stays for 2 or 3 options. Scrolls sideways on phone. */
export function Tabs({
  tabs,
  value,
  onValueChange,
  children,
  label,
}: {
  tabs: { value: string; label: string }[];
  value: string;
  onValueChange: (v: string) => void;
  children?: React.ReactNode;
  label: string;
}) {
  const id = React.useId();
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
      <TabsPrimitive.List aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto border-b px-1 [scrollbar-width:none]">
        {tabs.map((t) => (
          <TabsPrimitive.Trigger
            key={t.value}
            value={t.value}
            className="relative h-11 shrink-0 cursor-pointer px-3 text-sm font-semibold text-muted-foreground outline-2 -outline-offset-4 outline-transparent transition-colors duration-150 hover:text-ink focus-visible:rounded-lg focus-visible:outline-ring data-[state=active]:text-ink"
          >
            {t.label}
            {value === t.value && (
              <motion.span layoutId={"tab-" + id} className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-ink" transition={{ type: "spring", stiffness: 520, damping: 40 }} />
            )}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
      {children}
    </TabsPrimitive.Root>
  );
}

export const TabPanel = TabsPrimitive.Content;


/*
 * Numbers plan (Dec 15). One look per kind of number, used everywhere:
 * - DueIn: the single time value at the end of a row. Within 14 days a
 *   countdown ("2 days"), further out the date alone ("Nov 15"); never both.
 *   Red only in the last 3 days. Fixed width, right-aligned, tabular, so a
 *   list of them reads as one column.
 * - FocusStat: the big number in a focus card (Next step): number, small unit,
 *   one line under it. Optional bar for progress toward a goal.
 * - ScoreRange: a score range drawn on its scale (SAT 400-1600).
 * - StepsBar: "2 of 5 done" as segments, with one total under it.
 */
export function DueIn({ days, date, className }: { days: number; date: string; className?: string }) {
  const soon = days <= 3;
  const label = days < 0 ? `${-days} ${-days === 1 ? "day" : "days"} late` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : days <= 14 ? `${days} days` : date;
  return (
    <span
      className={cn("inline-flex min-w-[68px] shrink-0 items-center justify-end gap-1.5 text-right text-sm font-semibold tabular-nums", soon || days < 0 ? "text-bad-dark" : "text-ink-2", className)}
      aria-label={days < 0 ? label : days <= 14 ? `Due in ${days} days, ${date}` : `Due ${date}`}
    >
      {(soon || days < 0) && <span aria-hidden="true" className="size-1.5 rounded-full bg-bad-dot" />}
      {label}
    </span>
  );
}

export function FocusStat({
  label,
  value,
  unit,
  line,
  progress,
  dark,
  className,
}: {
  label: string;
  value: React.ReactNode;
  unit?: string;
  line?: React.ReactNode;
  progress?: number; // 0..1: draws a bar under the number
  dark?: boolean; // on the ink card
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div className={cn("text-xs font-semibold", dark ? "text-white/60" : "text-muted-foreground")}>{label}</div>
      <div className="mt-1 flex items-baseline gap-1.5 whitespace-nowrap tabular-nums">
        <span className={cn("text-[28px] font-bold leading-8 tracking-[-.02em]", dark ? "text-white" : "text-ink")}>{value}</span>
        {unit && <span className={cn("text-sm font-medium", dark ? "text-white/60" : "text-muted-foreground")}>{unit}</span>}
      </div>
      {progress != null && (
        <div
          role="progressbar"
          aria-label={label}
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          className={cn("mt-2.5 h-1.5 w-full overflow-hidden rounded-full", dark ? "bg-white/15" : "bg-track")}
        >
          <motion.div
            className={cn("h-full rounded-full", dark ? "bg-cal-line" : "bg-cal-strong")}
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          />
        </div>
      )}
      {line && <div className={cn("mt-1.5 text-label", dark ? "text-white/60" : "text-muted-foreground")}>{line}</div>}
    </div>
  );
}

export function ScoreRange({ low, high, min = 400, max = 1600, label = "Score estimate" }: { low: number; high: number; min?: number; max?: number; label?: string }) {
  const at = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-label font-medium text-muted-foreground">{label}</span>
        <span className="text-body font-semibold text-ink tabular-nums">
          {low}–{high}
        </span>
      </div>
      <div role="img" aria-label={`${label} ${low} to ${high}, on a scale of ${min} to ${max}`} className="relative h-2 rounded-full bg-track">
        <div className="absolute inset-y-0 rounded-full bg-cal-strong" style={{ left: `${at(low)}%`, width: `${Math.max(4, at(high) - at(low))}%` }} />
      </div>
      <div className="flex justify-between text-caption text-muted-foreground tabular-nums" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function StepsBar({ done, total, line }: { done: number; total: number; line?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div role="progressbar" aria-label={`${done} of ${total} done`} aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} className="flex gap-1">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < done ? "bg-cal-strong" : "bg-track")} />
        ))}
      </div>
      {line && <div className="text-label text-muted-foreground">{line}</div>}
    </div>
  );
}

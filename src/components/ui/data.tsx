"use client";
/*
 * Data parts for Home and the college pages (PLAN 6, 8, 11.5).
 * - StatTile: label, big number (32px extra-bold, tabular), one line of context.
 * - FactRow: label left, value right; "Not verified" in grey when there is no value.
 * - CategoryTag: Reach, Match, Safety as a neutral pill with a 3-step chance mark (no colour).
 * - DeadlinePill / DueIn: neutral, red only for 3 days or less, solid red once passed.
 * - DateTile: a small calendar tile (month over day) for a dated row.
 * - CollegeLogo: the official logo, or grey initials when missing (PLAN 13).
 * Numbers are semibold (600) everywhere (plan update, Dec 15).
 * - Tabs: underline tabs for pages; a pill slides under the current tab.
 */
import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { motion } from "motion/react";
import { Check, HelpCircle, Info, type Icon } from "./icons";
import { Badge } from "./controls";
import { Tooltip } from "./overlays";
import { cn } from "@/lib/utils";
import { IconChip } from "@/components/ui/icon-chip";
import { COLLEGE_LOGO_SOURCE_LABEL, collegeLogoPath, collegeLogoPathBySlug } from "@/lib/college-logos";

export function StatTile({ label, value, line, className }: { label: string; value: React.ReactNode; line?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[12px] bg-white p-5 shadow-[0_0_0_1px_var(--border)] max-md:p-4", className)}>
      <div className="text-label font-medium leading-5 text-muted-foreground">{label}</div>
      <div className="mt-1 text-[32px] font-medium leading-10 tracking-[-.025em] text-ink tabular-nums max-md:text-[26px] max-md:leading-8">{value}</div>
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
    <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-4", className)}>
      {stats.map((s) => (
        <div key={s.label} className="flex min-w-0 flex-col gap-1 border-t border-border pt-3">
          <dt className="text-label leading-5 text-muted-foreground">{s.label}</dt>
          <dd className="whitespace-nowrap text-[28px] font-medium leading-9 tracking-[-.03em] text-ink tabular-nums max-md:text-[24px] max-md:leading-8">{s.value}</dd>
          {s.extra && <dd className="mt-1">{s.extra}</dd>}
          {s.line && <dd className="text-label leading-[18px] text-muted-foreground">{s.line}</dd>}
        </div>
      ))}
    </dl>
  );
}

/* Small bar for a share, e.g. fit. Graphite fills it. */
import { TONE_FILL, bandTone, type Tone } from "@/lib/tone";

export function MeterBar({ value, label, className, tone = "ink" }: { value: number; label: string; className?: string; tone?: Tone }) {
  const t = tone === "band" ? bandTone(value) : tone;
  return (
    <div role="meter" aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-track", className)}>
      <div className={cn("h-full rounded-full", TONE_FILL[t])} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function FactRow({ label, value, hint, source, missingText = "Not verified" }: { label: string; value?: React.ReactNode; hint?: string; source?: string; missingText?: string }) {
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
      <dd className={cn("text-right text-sm tabular-nums", missing ? "text-muted-foreground" : "font-medium text-ink")}>
        {missing ? missingText : value}
        {source && !missing && <span className="sr-only">. Source: {source}</span>}
      </dd>
    </div>
  );
}

/* Reach / Match / Safety: plain text with a small 3-step chance mark (no pill, Quiet style), so a category never reads as a warning and never needs colour. */
const CATEGORY = {
  reach: { word: "Reach", on: 1 },
  match: { word: "Match", on: 2 },
  safety: { word: "Safety", on: 3 },
} as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY; className?: string }) {
  const c = CATEGORY[category];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-label font-medium leading-5 text-ink", className)}>
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[0, 1, 2].map((n) => (
          <span key={n} className={cn("w-[3px] rounded-full", n < c.on ? "bg-ink" : "bg-input")} style={{ height: 5 + n * 2.5 }} />
        ))}
      </span>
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
  const variant = daysLeft <= 3 ? "bad" : daysLeft <= 14 ? "warn" : "muted";
  return (
    <Badge variant={variant} dot={variant !== "muted"} className="tabular-nums">
      {text}
    </Badge>
  );
}

/*
 * College logo (PLAN 13): the college's own logo in a rounded square tile with
 * a hairline, sized to the row. Without `src`, the logo file Caliber has for
 * that college name (src/lib/college-logos.ts, from Wikimedia Commons, each
 * file's source and licence in public/college-logos/sources.json). Where the
 * logo came from is shown on hover. With no logo, or one that fails to load, a
 * monogram tile in the kit's neutrals: never a guessed or redrawn logo.
 */
export function CollegeLogo({
  name,
  slug,
  src,
  source,
  size = 36,
  className,
}: {
  name: string;
  /** The college's slug; finds its logo when two colleges share a name. */
  slug?: string;
  src?: string;
  source?: string;
  size?: number;
  color?: string; // kept for older call sites; ignored: monograms stay grey (plan update, Dec 15)
  className?: string;
}) {
  const [broken, setBroken] = React.useState(false);
  const known = src ? undefined : (slug ? collegeLogoPathBySlug(slug) : undefined) ?? collegeLogoPath(name);
  const file = src ?? known;
  React.useEffect(() => {
    setBroken(false);
  }, [file]);
  const credit = source ?? (known ? COLLEGE_LOGO_SOURCE_LABEL : undefined);
  const words = name.replace(/^(The)\s+/i, "").split(/\s+/);
  const core = words.filter((w) => /^[A-Z]/.test(w) && !/^(University|College|Institute|Of)$/i.test(w));
  const initials = (core.length ? core : words).slice(0, 2).map((w) => w[0]).join("");
  /* One tile for every crest and monogram (Dec 19): white, 1px hairline, 8px
     radius at 36px (scaled for larger sizes), 4px inner padding, contain. */
  const radius = Math.max(6, Math.round(size * 0.22));
  const show = file && !broken;
  return (
    <span
      title={show && credit ? `${name} logo · ${credit}` : undefined}
      className={cn("relative grid shrink-0 place-items-center overflow-hidden border border-line bg-white", className)}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {show ? (
        <img src={file} alt={`${name} logo`} loading="lazy" decoding="async" className="absolute inset-0 size-full object-contain p-[11%]" onError={() => setBroken(true)} />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-full place-items-center font-semibold tracking-[-.01em] text-ink-2"
          style={{ fontSize: Math.round(size * (initials.length > 1 ? 0.34 : 0.42)) }}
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
      <CollegeLogo name={name} src={logo} source={source} color={color} size={44} />
      <div className="min-w-0 flex-1">
        <div className="text-[20px] font-semibold leading-7 tracking-[-.02em] text-ink">{name}</div>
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
            className="relative h-11 shrink-0 cursor-pointer px-3 text-sm font-medium text-muted-foreground outline-2 -outline-offset-4 outline-transparent transition-colors duration-150 [-webkit-tap-highlight-color:transparent] hover:text-ink focus-visible:rounded-lg focus-visible:outline-ring pointer-coarse:focus-visible:outline-transparent data-[state=active]:text-ink"
          >
            {t.label}
            {value === t.value && (
              <motion.span layoutId={"tab-" + id} className="absolute inset-x-3 -bottom-px h-[1.5px] bg-ink" transition={{ type: "spring", stiffness: 520, damping: 40 }} />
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
/*
 * Time left for a dated row (numbers plan): within 14 days "in N days"; further out
 * nothing, because the row's DateTile already shows the date. Red only for 3 days
 * or less, so red always means "now". Never the date and a countdown side by side.
 */
export function DueIn({ days, date, className }: { days: number; date: string; className?: string }) {
  if (days > 14) return <span className="sr-only">Due {date}</span>;
  const soon = days <= 3;
  const label = days < 0 ? `${-days} ${-days === 1 ? "day" : "days"} late` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `in ${days} days`;
  const srText = days < 0 ? `${label}, was due ${date}` : `Due ${label.toLowerCase()}, ${date}`;
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-end gap-1.5 text-right text-sm font-medium tabular-nums", soon ? "text-bad-dark" : "text-muted-foreground", className)}
    >
      <span aria-hidden="true" className={cn("size-2 rounded-full", soon ? "bg-bad-dot" : "bg-warn-dot")} />
      <span aria-hidden="true">{label}</span>
      <span className="sr-only">{srText}</span>
    </span>
  );
}

/*
 * The three macOS window dots, in Apple's exact colours (red #FF5F57, yellow
 * #FEBC2E, green #28C840, each with its own darker rim). Only on surfaces that
 * really are windows, like the Ask Cal panel on a laptop. Decorative: the
 * panel keeps its own close button.
 */
export function WindowDots({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex items-center gap-2", className)}>
      <span className="size-3 rounded-full bg-[#ff5f57] shadow-[inset_0_0_0_.5px_#e0443e]" />
      <span className="size-3 rounded-full bg-[#febc2e] shadow-[inset_0_0_0_.5px_#dea123]" />
      <span className="size-3 rounded-full bg-[#28c840] shadow-[inset_0_0_0_.5px_#1aab29]" />
    </span>
  );
}

/* Calendar tile (month over day): the one look for a date in a list row. */
export function DateTile({ date, soon, className }: { date: string; soon?: boolean; className?: string }) {
  const [mon = "", day = ""] = date.split(" ");
  // soon (3 days or less): the tile itself turns a pale red, so the row reads as "now" before its words are read
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 flex-col items-center justify-center rounded-[10px] leading-none",
        soon ? "bg-bad-bg shadow-[inset_0_0_0_1px_var(--bad-line)]" : "bg-white shadow-[inset_0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <span className={cn("text-[12px] font-semibold", soon ? "text-bad-dark" : "text-muted-foreground")}>{mon}</span>
      <span className={cn("mt-0.5 text-[15px] font-semibold tabular-nums", soon ? "text-bad-dark" : "text-ink")}>{day}</span>
    </span>
  );
}

/*
 * Card title (Home and app cards): a small grey icon tile, the title, and an
 * optional action on the right. The icon names the kind of card at a glance;
 * it is the only decoration a card gets.
 */
export function CardTitle({ icon: I, title, aside, className }: { icon: Icon; title: string; aside?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <IconChip icon={I} />
      <h2 className="min-w-0 flex-1 truncate text-body font-semibold tracking-[-.01em] text-ink">{title}</h2>
      {aside}
    </div>
  );
}

/* Change since a date, as a quiet figure: green with an arrow up when it rose, grey otherwise. Never red: a dip is not an alarm. */
export function Change({ value, since, className }: { value: number; since?: string; className?: string }) {
  const up = value > 0;
  return (
    <span className={cn("inline-flex items-center gap-0.5 whitespace-nowrap text-label font-semibold tabular-nums", up ? "text-ok-dark" : "text-muted-foreground", className)}>
      <span aria-hidden="true">{up ? "↑" : value < 0 ? "↓" : ""}</span>
      <span className="sr-only">{up ? "up " : value < 0 ? "down " : ""}</span>
      {Math.abs(value)}
      {since && <span className="ml-1 font-medium text-muted-foreground">since {since}</span>}
    </span>
  );
}

/*
 * Score estimate (SAT), Dec 15 pm on Daler's note "too much text, make it
 * visual and easy to read": the likely range as the headline with the change
 * as a small pill, one smooth trend line with the goal as a dashed line, then
 * the two sections, each with a thin bar on the 200-800 scale (solid to the
 * low end, light band for the range). No paragraphs, no glow.
 */
export function ScoreEstimate({
  low,
  high,
  goal,
  by,
  change,
  history,
  sections,
}: {
  low: number;
  high: number;
  goal?: number;
  by?: string; // "For your March test"
  change?: number; // since the first point of history
  history?: { label: string; value: number }[]; // oldest first, last is today
  sections?: { label: string; low: number; high: number; change?: number }[];
}) {
  const gid = React.useId().replace(/:/g, "");
  const pts = history ?? [];
  const vals = [...pts.map((p) => p.value), ...(goal ? [goal] : [])];
  const min = Math.floor((Math.min(...vals) - 20) / 25) * 25;
  const max = Math.ceil((Math.max(...vals) + 20) / 25) * 25;
  const W = 300;
  const H = 100;
  const y = (v: number) => 6 + ((max - v) / (max - min)) * (H - 12);
  const x = (i: number) => (pts.length > 1 ? (i / (pts.length - 1)) * W : W);
  let line = "";
  pts.forEach((p, i) => {
    if (i === 0) line = `M0 ${y(p.value).toFixed(1)}`;
    else {
      const mx = (x(i - 1) + x(i)) / 2;
      line += ` C${mx.toFixed(1)} ${y(pts[i - 1].value).toFixed(1)} ${mx.toFixed(1)} ${y(p.value).toFixed(1)} ${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`;
    }
  });
  const last = pts[pts.length - 1];
  const pct = (v: number) => `${((y(v) / H) * 100).toFixed(2)}%`;

  return (
    <div className="flex flex-col">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[32px] font-medium leading-none tracking-[-.035em] text-ink tabular-nums">
            {low}–{high}
          </div>
          {by && <div className="mt-2 text-label text-muted-foreground">{by}</div>}
        </div>
        {change != null && change !== 0 && (
          <span className={cn("mb-0.5 shrink-0 text-sm font-medium tabular-nums", change > 0 ? "text-ok-dark" : "text-bad-dark")}>
            {change > 0 ? "↑" : "↓"} {Math.abs(change)}{pts.length > 1 && <span className="font-normal text-muted-foreground"> since {pts[0].label}</span>}
          </span>
        )}
      </div>

      {pts.length > 1 && (
        <figure className="mt-5" aria-label={`Estimate went from ${pts[0].value} on ${pts[0].label} to ${last.value} ${last.label.toLowerCase()}${goal ? `, goal ${goal}` : ""}`}>
          <div className="relative h-24">
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id={`se-${gid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--cal-strong)" stopOpacity=".16" />
                  <stop offset="1" stopColor="var(--cal-strong)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {goal && (
                <line x1="0" x2={W} y1={y(goal)} y2={y(goal)} stroke="var(--input)" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
              )}
              <path d={`${line} L${W} ${H} L0 ${H} Z`} fill={`url(#se-${gid})`} />
              <path d={line} fill="none" stroke="var(--cal-strong)" strokeWidth="2.25" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
            {goal && (
              <span className="absolute right-0 -translate-y-full pb-1 text-caption font-medium text-muted-foreground tabular-nums" style={{ top: pct(goal) }}>
                Goal {goal}
              </span>
            )}
            <span
              className="absolute right-0 size-2.5 -translate-y-1/2 translate-x-1/2 rounded-full bg-cal-strong shadow-[0_0_0_3px_var(--card)]"
              style={{ top: pct(last.value) }}
              aria-hidden="true"
            />
          </div>
          <figcaption className="mt-2 flex justify-between text-caption text-muted-foreground" aria-hidden="true">
            <span>{pts[0].label}</span>
            <span>{last.label}</span>
          </figcaption>
        </figure>
      )}

      {sections && sections.length > 0 && (
        <dl className="mt-5 grid grid-cols-2 gap-5 border-t pt-4">
          {sections.map((s) => (
            <div key={s.label} className="min-w-0">
              <dt className="truncate text-label text-muted-foreground">{s.label}</dt>
              <dd className="mt-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-body font-medium text-ink tabular-nums">
                    {s.low}–{s.high}
                  </span>
                  {s.change != null && s.change !== 0 && (
                    <span className={cn("text-caption font-semibold tabular-nums", s.change > 0 ? "text-ok-dark" : "text-bad-dark")}>
                      {s.change > 0 ? "↑" : "↓"}
                      {Math.abs(s.change)}
                    </span>
                  )}
                </div>
                <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-track" aria-hidden="true">
                  {(() => {
                    const lowPct = Math.max(0, Math.min(100, ((s.low - 200) / 600) * 100));
                    const highPct = Math.max(lowPct, Math.min(100, ((s.high - 200) / 600) * 100));
                    return (
                      <>
                        <span className="absolute inset-y-0 left-0 rounded-full bg-cal-strong" style={{ width: `${lowPct}%` }} />
                        <span
                          className="absolute inset-y-0 rounded-r-full bg-[var(--input)]"
                          style={{ left: `${lowPct}%`, width: `${highPct - lowPct}%` }}
                        />
                      </>
                    );
                  })()}
                </div>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/* Last 7 days of practice: one dot a day, a tick on days with a finished set, today ringed. */
export function WeekDots({ days, className }: { days: { label: string; done: boolean; today?: boolean }[]; className?: string }) {
  const n = days.filter((d) => d.done).length;
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <ol aria-label={`Practice in the last 7 days: ${n} of 7 days`} className="flex gap-1.5">
        {days.map((d, i) => (
          <li key={i} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                "grid size-6 place-items-center rounded-full",
                d.done ? "bg-ok-dot text-white" : "bg-tile",
                d.today && !d.done && "bg-white shadow-[inset_0_0_0_1.5px_var(--ink)]",
              )}
            >
              {d.done && <Check className="size-3" bold aria-hidden="true" />}
            </span>
            <span className={cn("text-[12px] font-medium leading-none", d.today ? "text-ink" : "text-muted-foreground")} aria-hidden="true">
              {d.label}
            </span>
            <span className="sr-only">{d.done ? "practiced" : d.today ? "today, not yet" : "no practice"}</span>
          </li>
        ))}
      </ol>
      <span className="text-label text-muted-foreground tabular-nums">
        <b className="font-semibold text-ink">{n}</b> of 7 days
      </span>
    </div>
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
        <span className={cn("text-[28px] font-semibold leading-8 tracking-[-.02em]", dark ? "text-white" : "text-ink")}>{value}</span>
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
            className={cn("h-full rounded-full", dark ? "bg-white" : "bg-cal-strong")}
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
          />
        </div>
      )}
      {line && <div className={cn("mt-1.5 text-label", dark ? "text-white/60" : "text-muted-foreground")}>{line}</div>}
    </div>
  );
}

export function ScoreRange({ low, high, min = 400, max = 1600, label = "Score estimate" }: { low: number; high: number; min?: number; max?: number; label?: string }) {
  const span = max - min;
  const at = (v: number) => (span > 0 ? Math.max(0, Math.min(100, ((v - min) / span) * 100)) : 0);
  const left = at(low);
  const right = Math.max(left, at(high));
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-label font-medium text-muted-foreground">{label}</span>
        <span className="text-body font-semibold text-ink tabular-nums">
          {low}–{high}
        </span>
      </div>
      <div role="img" aria-label={`${label} ${low} to ${high}, on a scale of ${min} to ${max}`} className="relative h-2 overflow-hidden rounded-full bg-track">
        <div className="absolute inset-y-0 rounded-full bg-cal-strong" style={{ left: `${left}%`, width: `${Math.min(100 - left, Math.max(4, right - left))}%` }} />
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

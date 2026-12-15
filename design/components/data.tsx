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
import { Check, HelpCircle, Info, TrendUp, type Icon } from "./icons";
import { Badge } from "./controls";
import { Tooltip } from "./overlays";
import { cn } from "@/lib/utils";

export function StatTile({ label, value, line, className }: { label: string; value: React.ReactNode; line?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)] max-md:p-4", className)}>
      <div className="text-label font-medium leading-5 text-muted-foreground">{label}</div>
      <div className="mt-1 text-[32px] font-semibold leading-10 tracking-[-.025em] text-ink tabular-nums max-md:text-[26px] max-md:leading-8">{value}</div>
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
        <div key={s.label} className="flex min-w-0 flex-col gap-1 border-t border-border pt-3">
          <dt className="text-label font-medium leading-5 text-muted-foreground">{s.label}</dt>
          <dd className="whitespace-nowrap text-[28px] font-semibold leading-9 tracking-[-.025em] text-ink tabular-nums max-md:text-h3 max-md:leading-7">{s.value}</dd>
          {s.extra && <dd className="mt-1">{s.extra}</dd>}
          {s.line && <dd className="text-label leading-[18px] text-muted-foreground">{s.line}</dd>}
        </div>
      ))}
    </dl>
  );
}

/* Small bar for a share, e.g. fit. Cyan fills it. */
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

/* Reach / Match / Safety: a neutral pill with a small 3-step chance mark, so a category never reads as a warning and never needs colour. */
const CATEGORY = {
  reach: { word: "Reach", on: 1 },
  match: { word: "Match", on: 2 },
  safety: { word: "Safety", on: 3 },
} as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY; className?: string }) {
  const c = CATEGORY[category];
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-2.5 text-xs font-medium text-ink shadow-[inset_0_0_0_1px_var(--input)]", className)}>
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
  color?: string; // kept for older call sites; ignored: monograms stay grey (plan update, Dec 15)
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
          className="grid size-full place-items-center bg-tile font-semibold tracking-[-.01em] text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]"
          style={{ fontSize: Math.round(size * (initials.length > 1 ? 0.36 : 0.44)) }}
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
/*
 * Time left for a dated row (numbers plan): within 14 days "in N days"; further out
 * nothing, because the row's DateTile already shows the date. Red only for 3 days
 * or less, so red always means "now". Never the date and a countdown side by side.
 */
export function DueIn({ days, date, className }: { days: number; date: string; className?: string }) {
  if (days > 14) return <span className="sr-only">Due {date}</span>;
  const soon = days <= 3;
  const label = days < 0 ? `${-days} ${-days === 1 ? "day" : "days"} late` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `in ${days} days`;
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-end gap-1.5 text-right text-sm font-medium tabular-nums", soon ? "text-bad-dark" : "text-muted-foreground", className)}
      aria-label={days < 0 ? `${label}, was due ${date}` : `Due ${label.toLowerCase()}, ${date}`}
    >
      {soon && <span aria-hidden="true" className="size-1.5 rounded-full bg-bad-dot" />}
      {label}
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
      <span className={cn("text-[10px] font-semibold", soon ? "text-bad-dark" : "text-muted-foreground")}>{mon}</span>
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
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-tile text-ink-2">
        <I className="size-4" />
      </span>
      <h2 className="min-w-0 flex-1 truncate text-body font-semibold tracking-[-.01em] text-ink">{title}</h2>
      {aside}
    </div>
  );
}

/* Change since a date: green and an arrow up when it rose, grey when flat or down. Never red: a dip is not an alarm. */
export function Change({ value, since, className }: { value: number; since: string; className?: string }) {
  const up = value > 0;
  return (
    <span
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs font-semibold tabular-nums",
        up ? "bg-ok-bg text-ok-dark" : "bg-tile text-ink-2",
        className,
      )}
    >
      {up && <TrendUp className="size-3.5" bold aria-hidden="true" />}
      {up ? "+" : value < 0 ? "−" : ""}
      {Math.abs(value)}
      <span className="font-medium opacity-80">since {since}</span>
    </span>
  );
}

/*
 * Score gauge (SAT): one half-ring on the 400-1600 scale. The filled arc runs up
 * to the middle of the estimate in a cyan gradient with a soft glow; a white
 * knob sits on the middle (the range is the line under the score); the goal is
 * a small ink dot on the ring. The score sits inside the ring. No ticks, no
 * grid: the ring alone is the scale, with its two ends named under it.
 */
export function ScoreGauge({
  low,
  high,
  goal,
  min = 400,
  max = 1600,
  size = 248,
  still,
}: {
  low: number;
  high: number;
  goal?: number;
  min?: number;
  max?: number;
  size?: number;
  still?: boolean; // no draw-in (tests, reduced motion)
}) {
  const uid = React.useId().replace(/:/g, "");
  const W = 248;
  const sw = 14; // ring width
  const r = (W - sw - 16) / 2; // room for the glow
  const cx = W / 2;
  const cy = r + sw / 2 + 8;
  const H = cy + 30;
  const t = (v: number) => Math.max(0, Math.min(1, (v - min) / (max - min)));
  const pt = (v: number, rr = r) => {
    const a = Math.PI * (1 - t(v));
    return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)] as const;
  };
  const arc = (from: number, to: number, rr = r) => {
    const [x0, y0] = pt(from, rr);
    const [x1, y1] = pt(to, rr);
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${rr} ${rr} 0 0 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const mid = Math.round((low + high) / 2 / 5) * 5;
  const [kx, ky] = pt(mid);
  const g = goal != null ? pt(goal) : null;
  const draw = still
    ? {}
    : { initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] as const, delay: 0.1 } };
  const fade = still ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3, delay: 0.75 } };
  return (
    <div className="relative mx-auto w-full" style={{ maxWidth: size }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible" role="img" aria-label={`Score estimate ${low} to ${high}, out of ${max}${goal ? `. Goal ${goal}` : ""}`}>
        <defs>
          <linearGradient id={`sg${uid}`} gradientUnits="userSpaceOnUse" x1={cx - r} y1={cy} x2={cx + r} y2={cy}>
            <stop offset="0" stopColor="#7FDDF0" />
            <stop offset=".55" stopColor="#14A9CC" />
            <stop offset="1" stopColor="#0789AA" />
          </linearGradient>
          <filter id={`gl${uid}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        {/* track */}
        <path d={arc(min, max)} fill="none" stroke="var(--track)" strokeWidth={sw} strokeLinecap="round" />
        {/* glow under the fill */}
        <motion.path d={arc(min, mid)} fill="none" stroke={`url(#sg${uid})`} strokeOpacity=".45" strokeWidth={sw} strokeLinecap="round" filter={`url(#gl${uid})`} {...draw} />
        {/* fill up to the middle of the estimate */}
        <motion.path d={arc(min, mid)} fill="none" stroke={`url(#sg${uid})`} strokeWidth={sw} strokeLinecap="round" {...draw} />
        {/* knob on the middle */}
        <motion.g {...fade}>
          <circle cx={kx} cy={ky} r={sw / 2 + 3} fill="#fff" style={{ filter: "drop-shadow(0 1px 2px rgba(11,27,43,.25))" }} />
          <circle cx={kx} cy={ky} r={3.5} fill="#0789AA" />
        </motion.g>
        {/* goal: a small ink dot on the ring */}
        {g && (
          <motion.g {...fade}>
            <circle cx={g[0]} cy={g[1]} r={4.5} fill="var(--ink, #0B1B2B)" stroke="#fff" strokeWidth={2} />
          </motion.g>
        )}
        {/* ends of the scale */}
        <text x={cx - r} y={cy + 26} textAnchor="middle" fontSize="11" fontWeight="500" fill="var(--muted-foreground, #60646C)" style={{ fontVariantNumeric: "tabular-nums" }}>
          {min}
        </text>
        <text x={cx + r} y={cy + 26} textAnchor="middle" fontSize="11" fontWeight="500" fill="var(--muted-foreground, #60646C)" style={{ fontVariantNumeric: "tabular-nums" }}>
          {max}
        </text>
      </svg>
      {/* the score, inside the ring */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[14%] flex flex-col items-center" aria-hidden="true">
        <span className="text-[40px] font-semibold leading-none tracking-[-.03em] text-ink tabular-nums">{mid}</span>
        <span className="mt-1.5 text-label font-medium text-muted-foreground tabular-nums">
          {low}–{high}
        </span>
      </div>
    </div>
  );
}

/*
 * Score estimate card body: the gauge, one line with the change and the goal,
 * then the two sections side by side. Nothing else.
 */
export function ScoreEstimate({
  low,
  high,
  goal,
  change,
  since,
  sections,
  min = 400,
  max = 1600,
}: {
  low: number;
  high: number;
  goal?: number;
  change?: number;
  since?: string;
  sections?: { label: string; low: number; high: number }[];
  min?: number;
  max?: number;
}) {
  const toGo = goal != null ? goal - Math.round((low + high) / 2 / 5) * 5 : 0;
  return (
    <div className="flex flex-col gap-4">
      <ScoreGauge low={low} high={high} goal={goal} min={min} max={max} />
      {(change != null || goal != null) && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {change != null && since && <Change value={change} since={since} />}
          {goal != null && (
            <span className="inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full bg-tile px-2.5 text-xs font-semibold text-ink-2 tabular-nums">
              <span aria-hidden="true" className="size-2 rounded-full bg-ink" />
              Goal {goal}
              {toGo > 0 && <span className="font-medium text-muted-foreground">· {toGo} to go</span>}
            </span>
          )}
        </div>
      )}
      {sections && sections.length > 0 && (
        <dl className="grid grid-cols-2 border-t pt-4">
          {sections.map((s, i) => (
            <div key={s.label} className={cn("flex min-w-0 flex-col gap-0.5", i > 0 && "border-l pl-4")}>
              <dt className="truncate text-label text-muted-foreground">{s.label}</dt>
              <dd className="text-body font-semibold text-ink tabular-nums">
                {s.low}–{s.high}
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
                d.done ? "bg-cal-strong text-white" : "bg-tile",
                d.today && !d.done && "bg-white shadow-[inset_0_0_0_1.5px_var(--ink)]",
              )}
            >
              {d.done && <Check className="size-3" bold aria-hidden="true" />}
            </span>
            <span className={cn("text-[10px] font-medium leading-none", d.today ? "text-ink" : "text-muted-foreground")} aria-hidden="true">
              {d.label}
            </span>
            <span className="sr-only">{d.done ? "practised" : d.today ? "today, not yet" : "no practice"}</span>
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

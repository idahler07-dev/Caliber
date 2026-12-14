"use client";
/*
 * Data parts for Home and the college pages (PLAN 6, 8, 11.5).
 * - StatTile: label, big number (32px extra-bold, tabular), one line of context.
 * - FactRow: label left, value right; "Not verified" in grey when there is no value.
 * - CategoryTag: Reach (tomato), Match (amber), Safety (jade), always with the word.
 * - DeadlinePill: days left, amber under 14 days, red under 3 or passed (PLAN 6.5).
 * - CollegeLogo: the official logo, or initials in a circle when missing (PLAN 13).
 * - Tabs: underline tabs for pages; a pill slides under the current tab.
 */
import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";
import { motion } from "motion/react";
import { CircleAlert, CircleCheck, CircleHelp, Clock, Info, ShieldCheck, Target, TrendingUp } from "lucide-react";
import { Badge } from "./controls";
import { Tooltip } from "./overlays";
import { cn } from "@/lib/utils";

export function StatTile({ label, value, line, className }: { label: string; value: React.ReactNode; line?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border),var(--sh-sm)] max-md:p-4", className)}>
      <div className="text-[13px] font-medium leading-5 text-muted-foreground">{label}</div>
      <div className="mt-1 text-[32px] font-extrabold leading-10 tracking-[-.025em] text-ink tabular-nums max-md:text-[26px] max-md:leading-8">{value}</div>
      {line && <div className="mt-1 text-[13px] leading-5 text-ink-2">{line}</div>}
    </div>
  );
}

/*
 * StatGroup: headline facts in one card, split by hairlines (Stripe-style).
 * 2 by 2 on phone, 4 across from 768px. Figures never wrap; context sits on
 * its own line under the figure.
 */
export type Stat = { label: string; value: React.ReactNode; line?: React.ReactNode; extra?: React.ReactNode };

export function StatGroup({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)] md:grid-cols-4",
        "[&>div]:border-border [&>div:nth-child(odd)]:border-r [&>div:nth-child(-n+2)]:border-b md:[&>div]:border-b-0 md:[&>div]:border-r md:[&>div:last-child]:border-r-0",
        className,
      )}
    >
      {stats.map((s) => (
        <div key={s.label} className="flex min-w-0 flex-col gap-1 p-5 max-md:p-4">
          <dt className="text-[13px] font-medium leading-5 text-muted-foreground">{s.label}</dt>
          <dd className="whitespace-nowrap text-[28px] font-extrabold leading-9 tracking-[-.025em] text-ink tabular-nums max-md:text-[22px] max-md:leading-7">{s.value}</dd>
          {s.extra && <dd className="mt-0.5">{s.extra}</dd>}
          {s.line && <dd className="text-[13px] leading-[18px] text-muted-foreground">{s.line}</dd>}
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
              <CircleHelp className="size-3.5" />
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

/*
 * Reach / Match / Safety. The hues college tools use (red, orange, green), set
 * the way Linear and GitHub set labels: a clear tint, a slightly darker
 * border, near-black text in the same hue, and an icon so the word never
 * depends on colour. Reach climbs (arrow up-right), Match is on target,
 * Safety is a shield with a tick.
 */
const CATEGORY = {
  reach: { word: "Reach", icon: TrendingUp, cls: "bg-reach-bg text-reach-text shadow-[inset_0_0_0_1px_var(--reach-line)] [&>svg]:text-reach-icon" },
  match: { word: "Match", icon: Target, cls: "bg-match-bg text-match-text shadow-[inset_0_0_0_1px_var(--match-line)] [&>svg]:text-match-icon" },
  safety: { word: "Safety", icon: ShieldCheck, cls: "bg-safety-bg text-safety-text shadow-[inset_0_0_0_1px_var(--safety-line)] [&>svg]:text-safety-icon" },
} as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY; className?: string }) {
  const c = CATEGORY[category];
  const Icon = c.icon;
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-full pr-2.5 pl-2 text-xs font-semibold leading-none", c.cls, className)}>
      <Icon className="size-3.5" strokeWidth={2.25} aria-hidden="true" />
      {c.word}
    </span>
  );
}

/* Days left (PLAN 6.5): neutral from 14 days, amber under 14, red tint under 3, solid red once passed. */
export function DeadlinePill({ daysLeft, done }: { daysLeft: number; done?: boolean }) {
  if (done)
    return (
      <Badge variant="ok">
        <CircleCheck aria-hidden="true" />
        Submitted
      </Badge>
    );
  if (daysLeft < 0)
    return (
      <Badge variant="solid">
        <CircleAlert aria-hidden="true" />
        {-daysLeft === 1 ? "1 day late" : `${-daysLeft} days late`}
      </Badge>
    );
  const text = daysLeft === 0 ? "Due today" : daysLeft === 1 ? "Due tomorrow" : `${daysLeft} days left`;
  const variant = daysLeft < 3 ? "bad" : daysLeft < 14 ? "warn" : "muted";
  return (
    <Badge variant={variant} className="tabular-nums">
      {variant !== "muted" && <Clock aria-hidden="true" />}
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
  className,
}: {
  name: string;
  src?: string;
  source?: string;
  size?: number;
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
      className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-white shadow-[0_0_0_1px_var(--border),var(--sh-xs)]", className)}
      style={{ width: size, height: size, borderRadius: radius }}
    >
      {show ? (
        <img src={src} alt={`${name} logo`} className="size-full object-contain p-[12%]" onError={() => setBroken(true)} />
      ) : (
        <span
          aria-hidden="true"
          className="grid size-full place-items-center bg-[linear-gradient(160deg,var(--subtle),var(--tile))] font-extrabold tracking-[-.02em] text-ink-2"
          style={{ fontSize: Math.round(size * (initials.length > 1 ? 0.34 : 0.42)) }}
        >
          {initials || name[0]}
        </span>
      )}
    </span>
  );
}

/* College header row: logo, name, place and facts. Wraps cleanly on phones. */
export function CollegeHeader({ name, meta, logo, source, aside }: { name: string; meta: string; logo?: string; source?: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3.5">
      <CollegeLogo name={name} src={logo} source={source} size={52} />
      <div className="min-w-0 flex-1">
        <div className="text-lg font-bold leading-6 tracking-[-.01em] text-ink">{name}</div>
        <div className="text-[13px] leading-5 text-muted-foreground">{meta}</div>
      </div>
      {aside}
    </div>
  );
}

/* Short note under a section: where the numbers come from. */
export function SourceNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 flex items-start gap-1.5 text-[13px] leading-5 text-muted-foreground">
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

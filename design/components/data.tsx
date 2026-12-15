"use client";
/*
 * Data parts for Home and the college pages (PLAN 6, 8, 11.5).
 * - StatTile: label, big number (28px medium, tabular), one line of context.
 * - FactRow: label left, value right; "Not verified" in grey when there is no value.
 * - CategoryTag: Reach (tomato), Match (amber), Safety (jade), always with the word.
 * - DeadlinePill: days left, amber under 14 days, red under 3 or passed (PLAN 6.5).
 * - CollegeLogo: the official logo, or initials on a light tint of the college colour when missing (PLAN 13).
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
    <div className={cn("rounded-xl bg-white p-5 shadow-[0_0_0_1px_var(--border)] max-md:p-4", className)}>
      <div className="text-label font-medium leading-5 text-muted-foreground">{label}</div>
      <div className="mt-1 text-[28px] font-medium leading-9 tracking-[-.02em] text-ink tabular-nums max-md:text-[24px] max-md:leading-8">{value}</div>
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
          <dd className="whitespace-nowrap text-[24px] font-medium leading-8 tracking-[-.02em] text-ink tabular-nums max-md:text-h3 max-md:leading-7">{s.value}</dd>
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

/* Reach / Match / Safety: a neutral pill with a coloured dot, so a category never reads as a warning. */
const CATEGORY = {
  reach: { word: "Reach", dot: "bg-bad-dot" },
  match: { word: "Match", dot: "bg-warn-dot" },
  safety: { word: "Safety", dot: "bg-ok-dot" },
} as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY; className?: string }) {
  const c = CATEGORY[category];
  return (
    <span className={cn("inline-flex h-[22px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-white px-2 text-xs font-medium text-ink shadow-[inset_0_0_0_1px_var(--border)]", className)}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", c.dot)} />
      {c.word}
    </span>
  );
}

/* Days left (PLAN 6.5): neutral from 14 days, amber under 14, red under 3, solid red once passed. The status dot, not an icon, carries the colour, like every tag. */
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
  const variant = daysLeft < 3 ? "bad" : daysLeft < 14 ? "warn" : "muted";
  return (
    <Badge variant={variant} dot={variant !== "muted"} className="tabular-nums">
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
  const radius = Math.round(size * 0.22);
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
          className="grid size-full place-items-center font-medium tracking-[-.01em]"
          style={{
            fontSize: Math.round(size * (initials.length > 1 ? 0.34 : 0.4)),
            // calm restyle: the college's colour as a light tint with the colour itself as text, not a saturated block
            color: color ?? "var(--ink)",
            background: `color-mix(in oklab, ${color ?? "var(--ink)"} 9%, white)`,
            boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color ?? "var(--ink)"} 14%, white)`,
          }}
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
        <div className="text-lg font-semibold leading-6 tracking-[-.01em] text-ink">{name}</div>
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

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
import { CircleCheck, CircleHelp, Clock, Info } from "lucide-react";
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

const CATEGORY = {
  reach: { word: "Reach", cls: "bg-bad-bg text-bad-dark shadow-[inset_0_0_0_1px_var(--bad-line)]" },
  match: { word: "Match", cls: "bg-warn-bg text-warn shadow-[inset_0_0_0_1px_var(--warn-line)]" },
  safety: { word: "Safety", cls: "bg-ok-bg text-ok-dark shadow-[inset_0_0_0_1px_var(--ok-line)]" },
} as const;

export function CategoryTag({ category, className }: { category: keyof typeof CATEGORY; className?: string }) {
  const c = CATEGORY[category];
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold", c.cls, className)}>{c.word}</span>;
}

export function DeadlinePill({ daysLeft, done }: { daysLeft: number; done?: boolean }) {
  if (done)
    return (
      <span className="inline-flex h-6 items-center gap-1 rounded-full bg-ok-bg px-2.5 text-xs font-semibold text-ok-dark shadow-[inset_0_0_0_1px_var(--ok-line)]">
        <CircleCheck className="size-3" aria-hidden="true" />
        Submitted
      </span>
    );
  const tone = daysLeft < 3 ? "bad" : daysLeft < 14 ? "warn" : "muted";
  const text = daysLeft < 0 ? `${-daysLeft} ${-daysLeft === 1 ? "day" : "days"} ago` : daysLeft === 0 ? "Due today" : daysLeft === 1 ? "Due tomorrow" : `${daysLeft} days left`;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-semibold tabular-nums",
        tone === "bad" && "bg-bad-bg text-bad-dark shadow-[inset_0_0_0_1px_var(--bad-line)]",
        tone === "warn" && "bg-warn-bg text-warn shadow-[inset_0_0_0_1px_var(--warn-line)]",
        tone === "muted" && "bg-muted text-ink-2",
      )}
    >
      {tone !== "muted" && <Clock className="size-3" aria-hidden="true" />}
      {text}
    </span>
  );
}

export function CollegeLogo({ name, src, size = 40, className }: { name: string; src?: string; size?: number; className?: string }) {
  const [broken, setBroken] = React.useState(false);
  const initials = name
    .replace(/^(The|University of)\s+/i, "")
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <span
      className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-[0_0_0_1px_var(--border)]", className)}
      style={{ width: size, height: size }}
    >
      {src && !broken ? (
        <img src={src} alt="" className="size-full object-contain p-1" onError={() => setBroken(true)} />
      ) : (
        <span aria-hidden="true" className="font-bold text-ink-2" style={{ fontSize: size * 0.36 }}>
          {initials || name[0]}
        </span>
      )}
    </span>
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

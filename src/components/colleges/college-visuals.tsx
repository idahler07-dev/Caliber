"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { AppIcon, type IconName } from "./college-icons";

/**
 * The page is black, white and one orange. The college's own colour stays in
 * the hero, so every school reads equally clearly underneath it.
 */
export const PAGE_INK = {
  "--c": "#ff6a13",
  "--c-text": "var(--ink)",
  "--c-soft": "#ff6a13",
  "--c-line": "#e4e2dc",
  "--c-tint": "#f4f3f0",
} as React.CSSProperties;

export const CARD = "rounded-[20px] bg-white shadow-[inset_0_0_0_1px_#e4e2dc,0_12px_24px_-20px_rgb(25_24_22/.35)]";

function Arc({ d, stroke, width, share = 1 }: { d: string; stroke: string; width: number; share?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      initial={reduced ? false : { pathLength: 0 }}
      whileInView={{ pathLength: share }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: reduced ? 0 : DURATION.data, ease: EASE_EDITORIAL }}
    />
  );
}

const at = (cx: number, cy: number, r: number, turn: number) => {
  const a = Math.PI * (1 + turn);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};
const p2 = (n: number) => n.toFixed(2);

/** Where the middle half of students scored, and where you are. */
export function Gauge({
  from,
  to,
  score,
  lo,
  hi,
  label,
  children,
}: {
  from: number;
  to: number;
  score: number | null;
  lo: number;
  hi: number;
  label: string;
  children: React.ReactNode;
}) {
  const turn = (v: number) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  const [cx, cy, r] = [120, 118, 98];
  const arc = (a: number, b: number) => {
    const [x1, y1] = at(cx, cy, r, a);
    const [x2, y2] = at(cx, cy, r, b);
    return `M${p2(x1)} ${p2(y1)}A${r} ${r} 0 0 1 ${p2(x2)} ${p2(y2)}`;
  };
  const you = score == null ? null : at(cx, cy, r, turn(score));
  return (
    <div className="relative w-full max-w-[252px]" role="img" aria-label={label}>
      <svg viewBox="0 0 240 132" className="block w-full" aria-hidden>
        <path d={arc(0, 1)} fill="none" stroke="var(--c-line)" strokeWidth="20" strokeLinecap="round" />
        <Arc d={arc(turn(from), turn(to))} stroke="var(--c)" width={20} />
        {you ? <circle cx={p2(you[0])} cy={p2(you[1])} r="12" fill="var(--ink)" stroke="#fff" strokeWidth="4" /> : null}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">{children}</div>
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** One calendar page: the month, and the day as big as it goes. */
export function MonthPage({ dateLabel, note }: { dateLabel: string | null; note?: string }) {
  const [m = "", d = ""] = (dateLabel ?? "").split(" ");
  const month = MONTHS.indexOf(m);
  const day = month < 0 ? 0 : Number(d) || 0;
  return (
    <div
      role="img"
      aria-label={day ? `${LONG[month]} ${day}` : "No date yet"}
      className="w-[168px] overflow-hidden rounded-[18px] bg-white text-center shadow-[inset_0_0_0_1px_#e4e2dc,0_14px_28px_-18px_rgb(25_24_22/.45)]"
    >
      <p className="bg-ink py-2 text-[14px] leading-5 font-semibold text-white">{day ? LONG[month] : "Deadline"}</p>
      <p className="pt-3 text-[64px] leading-[64px] font-bold tracking-[-0.05em] text-ink tabular-nums">{day || "?"}</p>
      <p className="min-h-5 pt-1 pb-4 text-[14px] leading-5 font-medium text-ink-2">{note}</p>
    </div>
  );
}

/** A big number and a few grey words. */
export function BigFact({ value, label, className }: { value: React.ReactNode; label: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-[40px] leading-[44px] font-bold tracking-[-0.045em] text-ink tabular-nums @3xl:text-[56px] @3xl:leading-[56px]">{value}</p>
      <p className="mt-1.5 text-[14px] leading-5 text-ink-muted">{label}</p>
    </div>
  );
}

/** A smaller fact: its tile, then what it is. */
export function FactTile({ icon, value, label, className }: { icon: IconName; value: React.ReactNode; label: React.ReactNode; className?: string }) {
  return (
    <li className={cn(CARD, "flex min-w-0 flex-col gap-4 p-4 @3xl:p-5", className)}>
      <AppIcon name={icon} />
      <div className="min-w-0">
        <p className="text-[20px] leading-6 font-semibold tracking-[-0.015em] text-ink tabular-nums">{value}</p>
        <p className="mt-0.5 text-[14px] leading-5 text-ink-muted">{label}</p>
      </div>
    </li>
  );
}

/** One more thing to know, folded away until it is wanted. */
export function More({ icon, title, hint, children }: { icon: IconName; title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-4 px-4 py-3 transition-colors duration-[var(--t-press)] hover:bg-[#faf9f7] @3xl:px-6 [&::-webkit-details-marker]:hidden">
        <AppIcon name={icon} size="sm" />
        <span className="min-w-0 flex-1 @3xl:flex @3xl:items-baseline @3xl:justify-between @3xl:gap-6">
          <span className="block text-[16px] leading-6 font-semibold text-ink">{title}</span>
          {hint ? <span className="block truncate text-[14px] leading-5 text-ink-muted group-open:hidden">{hint}</span> : null}
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 text-ink-2 transition-transform duration-[var(--t-move)] group-open:rotate-180" />
      </summary>
      <div className="px-4 pt-1 pb-6 @3xl:pr-6 @3xl:pl-[76px]">{children}</div>
    </details>
  );
}

/** The folded sections, as one card. */
export function MoreGroup({ label, children }: { label: string; children: React.ReactNode }) {
  if (!React.Children.toArray(children).length) return null;
  return (
    <section aria-label={label} className={cn(CARD, "divide-y divide-[#e4e2dc] overflow-hidden")}>
      {children}
    </section>
  );
}

export type Row = [label: React.ReactNode, value: React.ReactNode];

/** Facts inside a folded section. Rows with nothing to say are left out. */
export function Facts({ rows }: { rows: (Row | null)[] }) {
  const kept = rows.filter((r): r is Row => r != null && r[1] != null);
  if (!kept.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-x-5 gap-y-5 @lg:gap-x-10 @3xl:grid-cols-3">
      {kept.map(([label, value], i) => (
        <div key={i} className={cn("min-w-0", typeof value === "string" && value.length > 24 && "col-span-2 @lg:col-span-1")}>
          <dt className="text-[14px] leading-5 text-ink-muted">{label}</dt>
          <dd className="mt-0.5 text-[16px] leading-6 font-semibold break-words text-ink tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

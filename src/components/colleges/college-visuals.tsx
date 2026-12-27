"use client";

import * as React from "react";
import { ChevronDown } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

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

export const CARD = "rounded-[20px] bg-[#f6f6f8]";

/** One fact in a shared card: the value big, then what it is. */
export function FactTile({ value, label, className }: { value: React.ReactNode; label: React.ReactNode; className?: string }) {
  return (
    <li className={cn("flex min-w-0 flex-row-reverse items-baseline justify-between gap-3 py-3 @3xl:block @3xl:py-2", className)}>
      <p className="font-heading break-words text-right text-[16px] leading-[1.2] font-[550] @3xl:text-left tracking-[-0.02em] text-ink tabular-nums @3xl:text-[clamp(19px,2.3cqw,24px)]">{value}</p>
      <p className="@3xl:mt-1.5 text-[15px] leading-5 text-ink-2 @3xl:text-[16px] @3xl:leading-6">{label}</p>
    </li>
  );
}

/** One more thing to know, folded away until it is wanted. */
export function More({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-4 px-4 py-3 transition-colors duration-[var(--t-press)] hover:bg-[#eeeef1] @3xl:px-7 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 @3xl:flex @3xl:items-baseline @3xl:justify-between @3xl:gap-6">
          <span className="block text-[16px] leading-6 font-semibold text-ink">{title}</span>
          {hint ? <span className="block text-pretty text-[14px] leading-5 text-ink-muted group-open:hidden">{hint}</span> : null}
        </span>
        <ChevronDown aria-hidden className="size-5 shrink-0 stroke-[2.5] text-ink-2 transition-transform duration-[var(--t-move)] group-open:rotate-180" />
      </summary>
      <div className="px-4 pt-1 pb-6 @3xl:px-7">{children}</div>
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

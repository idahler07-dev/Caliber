"use client";

import * as React from "react";
import { ChevronDown } from "./college-icons";
import { cn } from "@/lib/utils";

/** Information uses cobalt. Orange marks the next action. */
export const PAGE_INK = {
  "--c": "#4559d9",
  "--c-text": "var(--ink)",
  "--c-soft": "#ff6a13",
  "--c-line": "#dce1ec",
  "--c-tint": "#f4f3f0",
} as React.CSSProperties;

export const CARD = "rounded-[22px] bg-[#e9eeff]";

/** One fact in a shared card: the value big, then what it is. */
export function FactTile({ value, label, className, share }: { share?: number; value: React.ReactNode; label: React.ReactNode; className?: string }) {
  return (
    <li className={cn("flex min-w-0 flex-row-reverse items-baseline justify-between gap-3 py-3.5", share != null && "relative pb-5", className)}>
      <p className="font-heading break-words text-right text-[16px] leading-[1.2] font-[660] tracking-[-0.02em] text-ink tabular-nums @3xl:text-lg">{value}</p>
      <p className="text-[15px] leading-5 text-[#383e50] @3xl:text-[16px] @3xl:leading-6">{label}</p>
      {share != null ? (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-2 h-1.5 overflow-hidden rounded-full bg-[#eeecfa]">
          <span className="block h-full rounded-full bg-[#6557ba]" style={{ width: `${Math.min(1, Math.max(0, share)) * 100}%` }} />
        </span>
      ) : null}
    </li>
  );
}

/** One more thing to know, folded away until it is wanted. */
export function More({ title, hint, children }: { title: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className="flex min-h-[72px] cursor-pointer list-none items-center gap-4 px-1 py-3 transition-colors duration-[var(--t-press)] rounded-xl hover:bg-[#f4f6fc] @3xl:px-2 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1 @3xl:flex @3xl:items-baseline @3xl:justify-between @3xl:gap-6">
          <span className="block text-[16px] leading-6 font-semibold text-ink">{title}</span>
          {hint ? <span className="block text-pretty text-[14px] leading-5 text-ink-muted group-open:hidden">{hint}</span> : null}
        </span>
        <ChevronDown aria-hidden className="size-8 rounded-full bg-[#eff0f4] p-1.5 shrink-0 stroke-[2] text-[#292a32] transition-transform duration-[var(--t-move)] group-open:rotate-180" />
      </summary>
      <div className="rounded-2xl bg-[#f7f8fc] px-4 py-5 mb-5 @3xl:p-7">{children}</div>
    </details>
  );
}

/** The folded sections, as one card. */
export function MoreGroup({ label, children }: { label: string; children: React.ReactNode }) {
  if (!React.Children.toArray(children).length) return null;
  return (
    <section aria-label={label} className="divide-y divide-[#e5e5e8] border-y border-[#e5e5e8]">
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
    <dl className="grid gap-x-7 gap-y-5 @sm:grid-cols-2 @3xl:grid-cols-3">
      {kept.map(([label, value], i) => (
        <div key={i} className={cn("min-w-0", typeof value === "string" && value.length > 24 && "col-span-full @3xl:col-span-2")}>
          <dt className="text-[14px] leading-5 text-pretty text-ink-muted">{label}</dt>
          <dd className="mt-1 text-[16px] leading-6 font-semibold text-pretty break-words text-ink tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

"use client";
/*
 * Bento pieces of the Quiet style (from the kit's Home and college pages, Dec 15): a white tile with
 * a small grey title and icon, a big number, a bar that grows in once, and a true-scale column chart.
 * One idea per tile; a number or a simple chart first, few words.
 */
import * as React from "react";
import { motion } from "motion/react";
import type { Icon } from "./icons";
import { cn } from "@/lib/utils";
import { IconChip } from "./icon-chip";
import { IconArt, type IconArtName } from "@/components/icons/icon-art";

export const EASE = [0.16, 1, 0.3, 1] as const;

export function Tile({ title, icon: I, art, className, children }: { title: string; icon?: Icon; art?: IconArtName; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col gap-4 rounded-[16px] border border-line bg-white p-5 max-sm:p-4", className)}>
      <h2 className="t-h2 flex items-center gap-2.5 text-ink">
        {art ? <IconArt name={art} className="size-8" /> : I ? <IconChip icon={I} /> : null}
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Big({ children, unit }: { children: React.ReactNode; unit?: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-[32px] font-medium leading-9 tracking-[-.035em] text-ink tabular-nums">{children}</span>
      {unit && <span className="text-label text-muted-foreground">{unit}</span>}
    </div>
  );
}

/* A bar that grows from the left once it is on screen. */
export function Grow({ to, className, delay = 0 }: { to: number; className?: string; delay?: number }) {
  return (
    <motion.span
      className={cn("absolute inset-y-0 left-0 origin-left rounded-full", className)}
      style={{ width: `${to}%` }}
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    />
  );
}

/* A proper column chart: true-scale bars from a zero (or given) baseline,
 * one highlighted, an optional dashed reference line, labels under the axis.
 * Bars grow up once on scroll; static with reduced motion. */
export function Columns({
  data,
  min = 0,
  max,
  height = 112,
  highlight,
  values = "highlight",
  refLine,
  fmt = (v: number) => String(v),
  label,
  axis = "all",
  tone,
  highlightIndex,
  tones,
}: {
  data: { label: string; value: number }[];
  min?: number;
  max: number;
  height?: number;
  highlight?: (i: number) => boolean;
  values?: "all" | "highlight" | "none";
  refLine?: { value: number; label: string };
  fmt?: (v: number) => string;
  label: string;
  axis?: "all" | "ends" | "none";
  tone?: (i: number) => string;
  /** the same as highlight and tone, as plain values, for server components */
  highlightIndex?: number;
  tones?: string[];
}) {
  if (highlightIndex != null && !highlight) highlight = (i) => i === highlightIndex;
  if (tones && !tone) tone = (i) => tones[i] ?? "bg-input";
  const span = max - min;
  const pct = (v: number) => (span > 0 ? Math.max(0, Math.min(1, (v - min) / span)) * 100 : 0);
  const gap = data.length > 10 ? "gap-[3px]" : "gap-2";
  // room at the top for value labels, so bars keep their true scale below it
  const top = values === "none" ? 0 : 20;
  return (
    <figure aria-label={label} className="flex flex-col gap-2">
      <div className="relative" style={{ height }}>
        <div className="absolute inset-x-0 bottom-0" style={{ top }}>
          {refLine && (
            <div className="absolute inset-x-0 z-10 flex items-center" style={{ bottom: `${pct(refLine.value)}%` }} aria-hidden="true">
              <span className="h-px flex-1 border-t border-dashed border-ink/40" />
              <span className="w-14 pl-2 text-[12px] font-medium text-muted-foreground tabular-nums">{refLine.label}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-px bg-border" aria-hidden="true" />
          <ol className={cn("relative flex h-full items-end", gap, refLine && "pr-14")}>
            {data.map((d, i) => {
              const on = highlight?.(i) ?? false;
              const show = values === "all" || (values === "highlight" && on);
              const h = pct(d.value);
              return (
                <li key={i} className="relative flex h-full min-w-0 flex-1 flex-col justify-end" aria-label={`${d.label}: ${fmt(d.value)}`}>
                  <motion.span
                    className={cn("relative block w-full rounded-t-[5px] rounded-b-[2px]", tone ? tone(i) : on ? "bg-ink" : "bg-input")}
                    style={{ height: h > 0 ? `${h}%` : 3, originY: 1 }}
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ delay: Math.min(i * 0.03, 0.12), duration: 0.55, ease: EASE }}
                  >
                    {show && (
                      <span className={cn("absolute inset-x-[-8px] bottom-full mb-1 text-center text-[12px] whitespace-nowrap tabular-nums", on ? "font-medium text-ink" : "text-muted-foreground")}>
                        {fmt(d.value)}
                      </span>
                    )}
                  </motion.span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {axis !== "none" && (
        <div className={cn("flex text-[12px] text-muted-foreground tabular-nums", gap, refLine && "pr-14")} aria-hidden="true">
          {axis === "all" ? (
            data.map((d, i) => (
              <span key={i} className={cn("min-w-0 flex-1 truncate text-center", highlight?.(i) && "font-medium text-ink")}>
                {d.label}
              </span>
            ))
          ) : data.length > 0 ? (
            <>
              <span className="flex-1">{data[0].label}</span>
              <span>{data[data.length - 1].label}</span>
            </>
          ) : null}
        </div>
      )}
    </figure>
  );
}

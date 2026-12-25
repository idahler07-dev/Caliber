"use client";

import Link from "next/link";
import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";

export type SatScale = { lo: number; hi: number };

/** One scale for every college on the list, so bars and the student's line can be compared row to row. */
export function satScale(ranges: { sat25: number | null; sat75: number | null }[], score: number | null): SatScale {
  const lows = ranges.flatMap((r) => (r.sat25 != null && r.sat75 != null ? [r.sat25] : []));
  const low = Math.min(...lows, score ?? 1600, 1400);
  return { lo: Math.max(400, Math.floor((low - 30) / 50) * 50), hi: 1600 };
}

const at = (n: number, s: SatScale) => ((Math.min(Math.max(n, s.lo), s.hi) - s.lo) / (s.hi - s.lo)) * 100;

/** The student's score as a vertical line. Rows stack their pieces into one line down the list. */
export function ScoreLine({ score, scale, delay = 0, className }: { score: number; scale: SatScale; delay?: number; className?: string }) {
  return (
    <motion.span
      aria-hidden="true"
      className={cn("pointer-events-none absolute w-0.5 origin-top bg-brand", className)}
      style={{ left: `${at(score, scale)}%`, x: "-50%" }}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ duration: 0.09, delay, ease: "linear" }}
    />
  );
}

/** The chip at the top of the line, kept inside the chart at both ends. */
export function ScoreChip({ score, scale, className }: { score: number | null; scale: SatScale; className?: string }) {
  if (score == null) {
    return (
      <Link href="/profile" className={cn("text-[13px] leading-5 font-medium text-brand-deep underline-offset-4 hover:underline", className)}>
        Add your SAT score
      </Link>
    );
  }
  const x = at(score, scale);
  return (
    <span
      className={cn("absolute rounded-full bg-brand-deep px-2.5 text-[13px] leading-6 font-semibold whitespace-nowrap text-white tabular-nums", className)}
      style={{ left: `clamp(40px, ${x}%, calc(100% - 40px))`, transform: "translateX(-50%)" }}
    >
      You {score}
    </span>
  );
}

/** The middle half of admitted students (25th to 75th percentile) as a bar on the shared scale. */
export function SatRange({
  sat25,
  sat75,
  testBlind,
  score,
  scale,
  tone,
  delay = 0,
}: {
  sat25: number | null;
  sat75: number | null;
  testBlind: boolean;
  score: number | null;
  scale: SatScale;
  tone: string;
  delay?: number;
}) {
  if (testBlind || sat25 == null || sat75 == null) {
    return <span className="relative bg-(--row,#fff) py-1 transition-colors duration-200 pr-3 text-[13px] leading-5 text-ink-muted">{testBlind ? "Doesn’t use the SAT" : "SAT range not listed"}</span>;
  }
  const from = at(sat25, scale);
  const to = at(sat75, scale);
  const inside = score != null && score >= sat25 && score <= sat75;
  const label = `SAT ${sat25} to ${sat75}${score == null ? "" : inside ? `, your ${score} is in this range` : `, your ${score} is ${score > sat75 ? "above" : "below"} it`}`;
  return (
    <div role="img" aria-label={label} className="relative h-10 w-full">
      <span aria-hidden="true" className="absolute inset-x-0 top-2 h-2 rounded-full bg-surface-2" />
      <motion.span
        aria-hidden="true"
        className={cn("absolute top-2 h-2 origin-left rounded-full", tone)}
        style={{ left: `${from}%`, width: `${to - from}%` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: DURATION.data, delay, ease: EASE_EDITORIAL }}
      />
      {score != null ? (
        inside ? (
          <span aria-hidden="true" className="absolute top-1 z-[2] size-4 -translate-x-1/2 rounded-full border-[3px] border-white bg-brand shadow-[0_0_0_1.5px_var(--brand)]" style={{ left: `${at(score, scale)}%` }} />
        ) : null
      ) : null}
      <span
        aria-hidden="true"
        className="absolute top-5 z-[2] bg-(--row,#fff) px-1.5 transition-colors duration-200 text-[13px] leading-5 whitespace-nowrap text-ink-2 tabular-nums"
        style={{ left: `clamp(42px, ${(from + to) / 2}%, calc(100% - 42px))`, transform: "translateX(-50%)" }}
      >
        {sat25}–{sat75}
      </span>
    </div>
  );
}

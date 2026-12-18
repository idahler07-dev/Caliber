"use client";

import * as P from "@phosphor-icons/react";
import type { ToolId } from "@/lib/free-tools";
import { cn } from "@/lib/utils";

/*
 * Tool icons (Dec 18 round 4): each tool has its own colour, never shared
 * with another tool: blue SAT, green grades, pink English tests, yellow time,
 * violet essays (design/REDESIGN.md). Icons say what the tool works on: an
 * answer sheet with filled bubbles for the SAT, an "EN" speech mark for
 * English tests. Drawn in Phosphor's duotone style (20% fill, 16 px stroke
 * on a 256 grid) so they sit with the Phosphor ones.
 */
type IconC = (p: { size: number }) => React.ReactElement;

/* An answer sheet: three rows of bubbles, one filled in each. */
const BubbleSheet: IconC = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="none" aria-hidden="true">
    <rect x="40" y="24" width="176" height="208" rx="16" fill="currentColor" opacity="0.2" />
    <rect x="40" y="24" width="176" height="208" rx="16" stroke="currentColor" strokeWidth="16" />
    {[76, 128, 180].map((cy, r) => (
      <g key={cy}>
        {[84, 128, 172].map((cx, c) => (
          <circle key={cx} cx={cx} cy={cy} r="14" stroke="currentColor" strokeWidth="12" fill={c === [1, 0, 2][r] ? "currentColor" : "none"} />
        ))}
      </g>
    ))}
  </svg>
);

/* A speech bubble that says EN. */
const EnglishMark: IconC = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="none" aria-hidden="true">
    <path d="M48 40h160a16 16 0 0 1 16 16v120a16 16 0 0 1-16 16H112l-48 36v-36H48a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Z" fill="currentColor" opacity="0.2" />
    <path d="M48 40h160a16 16 0 0 1 16 16v120a16 16 0 0 1-16 16H112l-48 36v-36H48a16 16 0 0 1-16-16V56a16 16 0 0 1 16-16Z" stroke="currentColor" strokeWidth="16" strokeLinejoin="round" />
    <path d="M114 80H78v72h36M78 116h30" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M138 152V80l42 72V80" stroke="currentColor" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function phosphor(I: P.Icon): IconC {
  function Duo({ size }: { size: number }) {
    return <I size={size} weight="duotone" />;
  }
  return Duo;
}

const TOOL: Record<ToolId, { icon: IconC; tile: string }> = {
  "sat-check": { icon: BubbleSheet, tile: "bg-sky-bg text-sky-text" },
  gpa: { icon: phosphor(P.Calculator), tile: "bg-ok-bg text-ok-dark" },
  english: { icon: EnglishMark, tile: "bg-pink-bg text-pink-text" },
  rounds: { icon: phosphor(P.CalendarCheck), tile: "bg-warn-bg text-warn" },
  essay: { icon: phosphor(P.PenNib), tile: "bg-violet-bg text-violet-text" },
};

export function ToolTile({ id, size = "md", className }: { id: ToolId; size?: "sm" | "md" | "lg"; className?: string }) {
  const t = TOOL[id];
  const I = t.icon;
  const box = size === "lg" ? "size-14 rounded-[16px]" : size === "sm" ? "size-9 rounded-[10px]" : "size-11 rounded-[13px]";
  const icon = size === "lg" ? 30 : size === "sm" ? 20 : 24;
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center shadow-[inset_0_0_0_1px_rgba(0,0,0,.05)]", box, t.tile, className)}>
      <I size={icon} />
    </span>
  );
}

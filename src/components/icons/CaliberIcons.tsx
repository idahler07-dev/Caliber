import * as React from "react";
import { cn } from "@/lib/utils";

/*
 * Caliber's 12 core icons (Daler's icon sheet, Dec 18): lineless, solid,
 * bulk duotone in three colours: ink, warm stone and one orange accent.
 * Drawn on a 48 grid. Colours come from CSS variables (tokens.css), so the
 * ToolIcon tile can recolour them on hover and when active.
 */
const INK = "var(--ci-ink)";
const STONE = "var(--ci-stone)";
const ACCENT = "var(--ci-accent)";

export type CaliberIconName =
  | "sat-check"
  | "gpa"
  | "english"
  | "rounds"
  | "essay"
  | "explore"
  | "aid"
  | "timed"
  | "desmos"
  | "reference"
  | "review"
  | "shortlist";

const PATHS: Record<CaliberIconName, React.ReactNode> = {
  /* Rosette: a score you earn */
  "sat-check": (
    <>
      <path d="M15.5 27.5 10 40.5l5.6-.9 3 4.9 5.2-12.4z" fill={INK} />
      <path d="M32.5 27.5 38 40.5l-5.6-.9-3 4.9-5.2-12.4z" fill={INK} />
      <circle cx="24" cy="19" r="14" fill={STONE} />
      <circle cx="24" cy="19" r="5.5" fill={ACCENT} />
    </>
  ),
  /* Calculator */
  gpa: (
    <>
      <rect x="10.5" y="4" width="27" height="40" rx="6" fill={STONE} />
      <rect x="15.5" y="9" width="17" height="8" rx="4" fill={INK} />
      <circle cx="19" cy="25.5" r="3.6" fill={INK} />
      <circle cx="29" cy="25.5" r="3.6" fill={INK} />
      <circle cx="19" cy="35" r="3.6" fill={INK} />
      <circle cx="29" cy="35" r="3.6" fill={ACCENT} />
    </>
  ),
  /* Two speech bubbles */
  english: (
    <>
      <path d="M9 6h17a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5H15l-4.5 4.2V25A5 5 0 0 1 4 20v-9a5 5 0 0 1 5-5Z" fill={STONE} />
      <path d="M22 16h18a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5h-1.5v5.2L32.8 36H22a5 5 0 0 1-5-5V21a5 5 0 0 1 5-5Z" fill={INK} />
    </>
  ),
  /* Calendar with one day marked */
  rounds: (
    <>
      <rect x="5" y="9" width="38" height="34" rx="6" fill={STONE} />
      <path d="M11 9h26a6 6 0 0 1 6 6v3H5v-3a6 6 0 0 1 6-6Z" fill={INK} />
      <rect x="13.5" y="4" width="4" height="10" rx="2" fill={STONE} />
      <rect x="30.5" y="4" width="4" height="10" rx="2" fill={STONE} />
      <rect x="29" y="27" width="8" height="8" rx="2" fill={ACCENT} />
    </>
  ),
  /* Fountain-pen nib */
  essay: (
    <g transform="rotate(45 24 24)">
      <path d="M24 2 34.5 19c0 6.5-2.5 10.5-5 13h-11c-2.5-2.5-5-6.5-5-13Z" fill={INK} />
      <rect x="23" y="5" width="2" height="12" rx="1" fill="#fff" />
      <circle cx="24" cy="19" r="3" fill="#fff" />
      <rect x="16.5" y="32" width="15" height="4.5" rx="2.25" fill={STONE} />
      <rect x="18" y="36" width="12" height="9" rx="2.5" fill={INK} />
    </g>
  ),
  /* Four tiles, one picked */
  explore: (
    <>
      <rect x="5" y="5" width="17" height="17" rx="4.5" fill={INK} />
      <rect x="26" y="5" width="17" height="17" rx="4.5" fill={ACCENT} />
      <rect x="5" y="26" width="17" height="17" rx="4.5" fill={INK} />
      <rect x="26" y="26" width="17" height="17" rx="4.5" fill={INK} />
    </>
  ),
  /* College hall */
  aid: (
    <>
      <path d="M24 4.5 43 14v3.5H5V14Z" fill={STONE} />
      <rect x="9.5" y="20" width="6" height="18" rx="1" fill={INK} />
      <rect x="32.5" y="20" width="6" height="18" rx="1" fill={INK} />
      <path d="M21 38V29a3 3 0 0 1 6 0v9Z" fill={ACCENT} />
      <rect x="5" y="38" width="38" height="5.5" rx="1.5" fill={INK} />
    </>
  ),
  /* Stopwatch */
  timed: (
    <>
      <rect x="18" y="3" width="12" height="4.5" rx="2.25" fill={INK} />
      <rect x="22.25" y="6" width="3.5" height="6" fill={INK} />
      <rect x="35" y="9.5" width="4" height="6" rx="1.5" transform="rotate(45 37 12.5)" fill={INK} />
      <circle cx="24" cy="28" r="16" fill={STONE} />
      <path d="M24 28 31 21" stroke={ACCENT} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="24" cy="28" r="4" fill={INK} />
    </>
  ),
  /* Parabola on axes */
  desmos: (
    <>
      <rect x="22.5" y="4" width="3" height="40" rx="1.5" fill={STONE} />
      <rect x="4" y="34" width="40" height="3" rx="1.5" fill={STONE} />
      <path d="M9 8c3 17 8.5 27 15 27S36 25 39 8" stroke={ACCENT} strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </>
  ),
  /* Set square and ruler */
  reference: (
    <>
      <path fillRule="evenodd" d="M7 7.5a1.5 1.5 0 0 1 2.56-1.06l33 33A1.5 1.5 0 0 1 41.5 42H8.5A1.5 1.5 0 0 1 7 40.5Zm6.5 14V35.5h14Z" fill={STONE} />
      <path d="M7 32.5h8.5V42H12v-6H7Z" fill={ACCENT} />
      <rect x="27" y="3" width="4.5" height="30" rx="2.25" transform="rotate(-45 29.25 18)" fill={INK} />
    </>
  ),
  /* Two cards, the front one marked */
  review: (
    <>
      <rect x="7" y="6" width="21" height="30" rx="4.5" transform="rotate(-8 17.5 21)" fill={STONE} />
      <rect x="17" y="12" width="23" height="32" rx="5" fill={INK} />
      <rect x="23" y="17" width="11" height="3.5" rx="1.75" fill={ACCENT} />
    </>
  ),
  /* Bookmark with a curled corner */
  shortlist: (
    <>
      <path d="M8 9a4 4 0 0 1 8 0v5H10a2 2 0 0 1-2-2Z" fill={STONE} />
      <path d="M12 5h24a4 4 0 0 1 4 4v33.2a.8.8 0 0 1-1.25.66L28 35l-10.75 7.86A.8.8 0 0 1 16 42.2V9a4 4 0 0 0-4-4Z" fill={INK} />
    </>
  ),
};

export function CaliberIcon({ name, size = 24, className }: { name: CaliberIconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" className={cn("shrink-0", className)}>
      {PATHS[name]}
    </svg>
  );
}

/*
 * ToolIcon: the one icon tile. Warm stone by default; on hover (inside a
 * `group`) or when active it turns to a soft orange tile with orange ink.
 * No rainbow tiles: area colours stay on chips, bars and text.
 */
export function ToolIcon({
  name,
  size = "md",
  active = false,
  className,
}: {
  name: CaliberIconName;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  className?: string;
}) {
  const box = size === "lg" ? "size-14 rounded-[16px]" : size === "sm" ? "size-9 rounded-[10px]" : "size-11 rounded-[13px]";
  const icon = size === "lg" ? 32 : size === "sm" ? 22 : 26;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center bg-icon-tile transition-colors duration-150 ease-out group-hover:bg-icon-tile-on group-hover:[--ci-ink:var(--icon-ink-on)]",
        active && "bg-icon-tile-on [--ci-ink:var(--icon-ink-on)]",
        box,
        className,
      )}
    >
      <CaliberIcon name={name} size={icon} />
    </span>
  );
}

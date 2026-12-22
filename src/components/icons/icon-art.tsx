import * as React from "react";
import { cn } from "@/lib/utils";

/*
 * Caliber's one icon family: a soft tinted tile, one bold ink glyph and one orange accent, on a
 * 40 x 40 grid. The landing page's animated icons (landing3/art.tsx) are the same drawings.
 * Few shapes and thick lines, so it reads at 24 px as well as at 64 px.
 */
const INK = "#1b2c3b";
const ORANGE = "#ff641a";
const TANGERINE = "#ffebd9";
const SAND = "#ddeaff";
const SLATE = "#e7edf6";
const SAGE = "#ddf5ef";

const line = { fill: "none", stroke: INK, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const thin = { ...line, strokeWidth: 1.8 } as const;
const accent = { ...line, stroke: ORANGE } as const;
const white = { fill: "none", stroke: "#fff", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const type = { textAnchor: "middle", fontWeight: 700, fontFamily: "var(--font-sans)" } as const;

const ART = {
  list: [TANGERINE, <>
    <path d="M17 12h12M17 20h12M17 28h12" {...line} />
    <circle cx="11.5" cy="12" r="2.6" fill="#e5484d" /><circle cx="11.5" cy="20" r="2.6" fill="#e9a23b" /><circle cx="11.5" cy="28" r="2.6" fill="#2f9e55" />
  </>],
  essay: [SAND, <>
    <path d="M11 9h12l5 5v17H11z" {...line} /><path d="M15 18h8M15 23h6" {...thin} />
    <path d="M23 31l1-4 8-8 3 3-8 8z" fill={ORANGE} /><path d="M23 31l1-4 3 3z" fill={INK} />
  </>],
  sat: [SLATE, <>
    <g fill="none" stroke={INK} strokeWidth="1.6"><circle cx="12" cy="12" r="2.6" /><circle cx="12" cy="20" r="2.6" /><circle cx="12" cy="28" r="2.6" /></g>
    <path d="M18 12h11M18 20h6M18 28h11" {...thin} />
    <circle cx="29" cy="20" r="5.5" fill={ORANGE} /><path d="M26.6 20.2l1.7 1.7 3.2-3.4" {...white} />
  </>],
  chart: [SAGE, <>
    <path d="M9 31h22" {...line} /><path d="M13 31v-6M20 31v-11" {...line} strokeWidth={4} /><path d="M27 31V11" {...accent} strokeWidth={4} />
  </>],
  compare: [TANGERINE, <>
    <path d="M9 31h22" {...line} /><path d="M13 31v-8M27 31v-11" {...line} strokeWidth={4} /><path d="M20 31V12" {...accent} strokeWidth={4} />
  </>],
  cost: [SAGE, <>
    <path d="M11 9h16v22l-2.7-2-2.6 2-2.7-2-2.6 2-2.7-2-2.7 2z" {...line} /><path d="M15 15h8M15 20h5" {...thin} />
    <circle cx="28" cy="26" r="6" fill={ORANGE} /><text x="28" y="29.2" fontSize="9" fill="#fff" {...type}>$</text>
  </>],
  gpa: [TANGERINE, <>
    <text x="20" y="24" fontSize="13" letterSpacing="-0.5" fill={INK} {...type}>4.0</text><path d="M12 29h16" {...accent} strokeWidth={2.6} />
  </>],
  english: [SLATE, <>
    <path d="M9 12q0-3 3-3h16q3 0 3 3v10q0 3-3 3H17l-5 5v-5q-3 0-3-3z" {...line} /><text x="20" y="21" fontSize="9.5" fill={ORANGE} {...type}>Aa</text>
  </>],
  calendar: [SAND, <>
    <path d="M10 13q0-3 3-3h14q3 0 3 3v15q0 3-3 3H13q-3 0-3-3z" {...line} /><path d="M10 16h20M15 7v5M25 7v5" {...line} />
    <circle cx="24" cy="24" r="3" fill={ORANGE} />
  </>],
  rounds: [SLATE, <>
    <circle cx="12" cy="12" r="3" {...line} /><circle cx="28" cy="12" r="3" {...line} />
    <path d="M12 15v2q0 4 4 4h8q4 0 4-4v-2M20 21v4" {...line} /><circle cx="20" cy="28.5" r="4" fill={ORANGE} />
  </>],
  timer: [TANGERINE, <>
    <circle cx="20" cy="22" r="10" {...line} /><path d="M17 8h6M20 8v4" {...line} /><path d="M20 22v-5.5M20 22l4 2.5" {...accent} strokeWidth={2.4} />
  </>],
  review: [TANGERINE, <>
    <path d="M30.5 20A10.5 10.5 0 1 1 26.6 11.8" {...line} /><path d="M27.5 6.8v5.4h-5.4" {...line} /><path d="M15.6 20.4l3.2 3.2 6-6.6" {...accent} strokeWidth={2.8} />
  </>],
  target: [SLATE, <>
    <circle cx="19" cy="21" r="10.5" {...line} /><circle cx="19" cy="21" r="5" {...thin} />
    <path d="M19 21L29 11" {...accent} strokeWidth={2.6} /><path d="M27.5 7.5v5h5l-2.6 2.6h-5v-5z" fill={ORANGE} />
  </>],
  book: [SLATE, <>
    <path d="M20 13q-4-3-11-3v17q7 0 11 3 4-3 11-3V10q-7 0-11 3z" {...line} /><path d="M20 13v17" {...thin} />
    <path d="M24 10.6v9l2.5-2 2.5 2v-9.4z" fill={ORANGE} />
  </>],
  checklist: [SAND, <>
    <path d="M10 13q0-3 3-3h14q3 0 3 3v16q0 3-3 3H13q-3 0-3-3z" {...line} /><path d="M16 7.5h8v5h-8z" fill={INK} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M15 22.4l3.4 3.4 6.6-7.2" {...accent} strokeWidth={2.8} />
  </>],
  campus: [SAND, <>
    <path d="M9 16.5L20 10l11 6.5z" {...line} /><path d="M12.5 20v7M20 20v7M27.5 20v7" {...line} /><path d="M9 31h22" {...line} />
    <path d="M20 10V5h6l-1.6 1.9L26 8.8h-6" fill={ORANGE} />
  </>],
  explore: [SAGE, <>
    <circle cx="18" cy="18" r="8.5" {...line} /><path d="M24.5 24.5L31 31" {...line} strokeWidth={3} /><path d="M21.6 14.4l-2.2 5-5 2.2 2.2-5z" fill={ORANGE} />
  </>],
  chat: [TANGERINE, <>
    <path d="M9 12q0-3 3-3h16q3 0 3 3v10q0 3-3 3H17l-5 5v-5q-3 0-3-3z" {...line} />
    <circle cx="14.5" cy="17" r="1.7" fill={ORANGE} /><circle cx="20" cy="17" r="1.7" fill={ORANGE} /><circle cx="25.5" cy="17" r="1.7" fill={ORANGE} />
  </>],
  people: [SAGE, <>
    <circle cx="16" cy="14.5" r="4.5" {...line} /><path d="M7.5 30q0-7.5 8.5-7.5t8.5 7.5" {...line} />
    <circle cx="27" cy="16" r="3.6" fill={ORANGE} /><path d="M26 22.6q6.6-.6 6.6 6.4" {...accent} />
  </>],
  letter: [SAND, <>
    <path d="M9 14q0-3 3-3h16q3 0 3 3v12q0 3-3 3H12q-3 0-3-3z" {...line} /><path d="M10 13.4l10 7.6 10-7.6" {...line} /><circle cx="30" cy="28" r="4.4" fill={ORANGE} />
  </>],
  star: [SAND, <>
    <path d="M20 8.5l3.5 7.2 7.9 1.1-5.7 5.5 1.4 7.8-7.1-3.8-7.1 3.8 1.4-7.8-5.7-5.5 7.9-1.1z" {...line} /><circle cx="20" cy="20" r="3" fill={ORANGE} />
  </>],
  graph: [SLATE, <>
    <path d="M10 9v21h21" {...line} /><path d="M13.5 13q6.5 24 13 0" {...accent} strokeWidth={2.6} />
  </>],
  ruler: [SAGE, <>
    <path d="M10 9v21h21z" {...line} /><path d="M15 21v4h4z" fill={ORANGE} stroke={ORANGE} strokeWidth="1.6" strokeLinejoin="round" />
  </>],
  cards: [SLATE, <>
    <path d="M15.5 8.500h12q3 0 3 3v14" {...line} /><path d="M9.5 16.500q0-3 3-3h9q3 0 3 3v12q0 3-3 3h-9q-3 0-3-3z" {...line} />
    <path d="M17 18l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.500z" fill={ORANGE} />
  </>],
  lock: [SLATE, <>
    <path d="M10.5 20q0-2.5 2.5-2.500h14q2.5 0 2.5 2.500v9q0 2.5-2.5 2.500H13q-2.5 0-2.5-2.500z" {...line} /><path d="M14.5 17.500V14a5.5 5.5 0 0 1 11 0v3.5" {...line} />
    <circle cx="20" cy="24.5" r="2.8" fill={ORANGE} />
  </>],
  data: [SAGE, <>
    <ellipse cx="20" cy="12" rx="10" ry="3.6" {...line} /><path d="M10 12v16q0 3.6 10 3.600t10-3.600V12" {...line} /><path d="M10 20q0 3.6 10 3.600t10-3.6" {...accent} strokeWidth={2.4} />
  </>],
} satisfies Record<string, [string, React.ReactNode]>;

export type IconArtName = keyof typeof ART;

export function IconArt({ name, className }: { name: IconArtName; className?: string }) {
  const [tint, glyph] = ART[name];
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" data-icon-art={name} className={cn("size-10 shrink-0", className)}>
      <rect width="40" height="40" rx="11" fill={tint} />
      {glyph}
    </svg>
  );
}

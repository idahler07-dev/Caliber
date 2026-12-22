"use client";
/* Landing icons: one bold glyph and one orange accent on a soft tint, drawn on a 40 × 40 grid so they
   stay clear from 16 px to 52 px. When `on` turns true the strokes draw in and the accent pops. */
import * as React from "react";
import { motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE, useReducedMotion } from "./motion";

export type ArtId = "list" | "essay" | "sat" | "compare" | "cost" | "gpa" | "english" | "rounds" | "grader";

const TINT: Record<ArtId, string> = {
  list: "#ffebd9",
  essay: "#ddeaff",
  sat: "#e7edf6",
  compare: "#ffebd9",
  cost: "#eef5ef",
  gpa: "#ffebd9",
  english: "#e7edf6",
  rounds: "#ddeaff",
  grader: "#ddeaff",
};
const INK = "#1b2c3b";
const ORANGE = "#ff641a";
const SW = 2.2;

export function ChapterArt({ id, on, className }: { id: ArtId | string; on: boolean; className?: string }) {
  const reduced = useReducedMotion();
  /* Draws in the first time it turns on, then stays drawn: no half-drawn dots when it turns off again. */
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    if (on) setSeen(true);
  }, [on]);
  const live = on || seen || reduced;
  /* lines draw in, the accent pops a beat later */
  const draw = (i = 0) => ({
    initial: false as const,
    animate: { pathLength: live ? 1 : 0, opacity: live ? 1 : 0 },
    transition: { duration: reduced ? 0 : 0.5, ease: EASE, delay: on && !reduced ? 0.05 + i * 0.08 : 0 },
  });
  const pop = (delay = 0.28) => ({
    initial: false as const,
    animate: { scale: live ? 1 : 0.4, opacity: live ? 1 : 0 },
    transition: reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 520, damping: 24, delay: on ? delay : 0 },
  });
  const line = { fill: "none", stroke: INK, strokeWidth: SW, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const key = (id in TINT ? id : "list") as ArtId;
  return (
    <svg viewBox="0 0 40 40" className={cn("size-11 shrink-0 md:size-12", className)} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill={TINT[key]} />
      {key === "list" ? (
        <>
          {[12, 20, 28].map((y, i) => (
            <motion.path key={y} d={`M17 ${y}h12`} {...line} {...draw(i)} />
          ))}
          {["#e5484d", "#e9a23b", "#2f9e55"].map((c, i) => (
            <motion.circle key={c} cx="11.5" cy={12 + i * 8} r="2.6" fill={c} style={{ transformOrigin: `11.5px ${12 + i * 8}px` }} {...pop(0.2 + i * 0.06)} />
          ))}
        </>
      ) : key === "essay" ? (
        <>
          <motion.path d="M11 9h12l5 5v17H11z" {...line} {...draw()} />
          <motion.path d="M15 18h8M15 23h6" {...line} strokeWidth={1.8} {...draw(1)} />
          <motion.g style={{ transformOrigin: "28px 26px" }} {...pop()}>
            <path d="M23 31l1-4 8-8 3 3-8 8z" fill={ORANGE} />
            <path d="M23 31l1-4 3 3z" fill={INK} />
          </motion.g>
        </>
      ) : key === "sat" ? (
        <>
          {[12, 20, 28].map((y, i) => (
            <motion.g key={y} {...draw(i)}>
              <circle cx="12" cy={y} r="2.6" fill="none" stroke={INK} strokeWidth={1.6} />
              <path d={`M18 ${y}h${i === 1 ? 6 : 11}`} {...line} strokeWidth={1.8} />
            </motion.g>
          ))}
          <motion.g style={{ transformOrigin: "29px 20px" }} {...pop()}>
            <circle cx="29" cy="20" r="5.5" fill={ORANGE} />
            <path d="M26.6 20.2l1.7 1.7 3.2-3.4" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </>
      ) : key === "compare" ? (
        <>
          <motion.path d="M9 31h22" {...line} {...draw()} />
          <motion.path d="M13 31v-8M27 31v-11" {...line} strokeWidth={4} {...draw(1)} />
          <motion.path d="M20 31V12" fill="none" stroke={ORANGE} strokeWidth={4} strokeLinecap="round" {...draw(2)} />
        </>
      ) : key === "cost" ? (
        <>
          <motion.path d="M11 9h16v22l-2.7-2-2.6 2-2.7-2-2.6 2-2.7-2-2.7 2z" {...line} {...draw()} />
          <motion.path d="M15 15h8M15 20h5" {...line} strokeWidth={1.8} {...draw(1)} />
          <motion.g style={{ transformOrigin: "28px 26px" }} {...pop()}>
            <circle cx="28" cy="26" r="6" fill={ORANGE} />
            <text x="28" y="29.2" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" fontFamily="var(--font-sans)">
              $
            </text>
          </motion.g>
        </>
      ) : key === "gpa" ? (
        <>
          <motion.text x="20" y="24" textAnchor="middle" fontSize="13" fontWeight="700" fill={INK} fontFamily="var(--font-sans)" letterSpacing="-0.5" initial={false} animate={{ opacity: live ? 1 : 0.35 }} transition={{ duration: reduced ? 0 : 0.4 }}>
            4.0
          </motion.text>
          <motion.path d="M12 29h16" fill="none" stroke={ORANGE} strokeWidth={SW + 0.4} strokeLinecap="round" {...draw(1)} />
        </>
      ) : key === "english" ? (
        <>
          <motion.path d="M9 12q0-3 3-3h16q3 0 3 3v10q0 3-3 3H17l-5 5v-5q-3 0-3-3z" {...line} {...draw()} />
          <motion.text x="20" y="21" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={ORANGE} fontFamily="var(--font-sans)" style={{ transformOrigin: "20px 18px" }} {...pop()}>
            Aa
          </motion.text>
        </>
      ) : key === "rounds" ? (
        <>
          <motion.path d="M10 13q0-3 3-3h14q3 0 3 3v15q0 3-3 3H13q-3 0-3-3z" {...line} {...draw()} />
          <motion.path d="M10 16h20M15 7v5M25 7v5" {...line} {...draw(1)} />
          <motion.circle cx="24" cy="24" r="3" fill={ORANGE} style={{ transformOrigin: "24px 24px" }} {...pop()} />
        </>
      ) : (
        /* grader */
        <>
          <circle cx="20" cy="20" r="10" fill="none" stroke="#e6e2d9" strokeWidth={3.2} />
          <motion.circle cx="20" cy="20" r="10" fill="none" stroke={ORANGE} strokeWidth={3.2} strokeLinecap="round" transform="rotate(-90 20 20)" initial={false} animate={{ pathLength: live ? 0.75 : 0, opacity: live ? 1 : 0 }} transition={{ duration: reduced ? 0 : 0.8, ease: EASE, delay: on ? 0.1 : 0 }} />
          <text x="20" y="23.3" textAnchor="middle" fontSize="9" fontWeight="700" fill={INK} fontFamily="var(--font-sans)">
            7.5
          </text>
        </>
      )}
    </svg>
  );
}

/** An icon that plays its entrance when it scrolls into view. */
export function ArtInView({ id, className }: { id: ArtId; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className="inline-flex">
      <ChapterArt id={id} on={inView} className={className} />
    </span>
  );
}

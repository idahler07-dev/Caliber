"use client";
/* Drawn miniatures of Caliber's own screens (one icon language for the whole landing page).
   Each is a 76×52 card in the product's colours; parts slide in when `on` turns true. */
import * as React from "react";
import { motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE, useReducedMotion } from "./motion";

export type ArtId = "list" | "essay" | "sat" | "compare" | "cost" | "gpa" | "english" | "rounds" | "grader";

const RED = { chip: "#fde3e0", dot: "#e5675d", ink: "#b42318" };
const AMBER = { chip: "#fbefcd", dot: "#e9b43c" };
const GREEN = { chip: "#dcf1e3", dot: "#4fae6c", ink: "#1e6b3a", strong: "#2f9e55" };
const T = { fontFamily: "var(--font-sans)", fontWeight: 600 } as const;

export function ChapterArt({ id, on, className }: { id: ArtId | string; on: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const pop = (i: number) => ({
    initial: false as const,
    animate: { opacity: on ? 1 : 0.55, x: on || reduced ? 0 : -3 },
    transition: { duration: 0.45, ease: EASE, delay: on ? 0.05 + i * 0.07 : 0 },
  });
  return (
    <svg viewBox="0 0 76 52" className={cn("h-[44px] w-[64px] shrink-0 md:h-[52px] md:w-[76px]", className)} aria-hidden="true">
      <rect x="0.5" y="0.5" width="75" height="51" rx="9" fill="var(--paper)" stroke="var(--line)" />
      {id === "list" ? (
        <>
          {[
            { y: 9, ...RED },
            { y: 22, ...AMBER },
            { y: 35, ...GREEN },
          ].map((r, i) => (
            <motion.g key={i} {...pop(i)}>
              <circle cx="12" cy={r.y + 4} r="4" fill="#fff" stroke="var(--line)" />
              <rect x="20" y={r.y + 1.5} width="26" height="3" rx="1.5" fill="var(--ink)" opacity="0.75" />
              <rect x="20" y={r.y + 6} width="16" height="2" rx="1" fill="var(--ink-muted)" opacity="0.45" />
              <rect x="52" y={r.y} width="16" height="8" rx="3" fill={r.chip} />
              <circle cx="56" cy={r.y + 4} r="1.6" fill={r.dot} />
            </motion.g>
          ))}
        </>
      ) : id === "essay" ? (
        <>
          <motion.rect x="14" y="6" width="48" height="40" rx="4" fill="#fff" stroke="var(--line)" {...pop(0)} />
          <motion.rect x="19" y="12" width="34" height="5" rx="1.5" fill="#fff0b3" {...pop(1)} />
          <motion.rect x="19" y="13.5" width="30" height="2" rx="1" fill="var(--ink)" opacity="0.7" {...pop(1)} />
          <motion.rect x="19" y="21" width="38" height="5" rx="1.5" fill="#dcebff" {...pop(2)} />
          <motion.rect x="19" y="22.5" width="34" height="2" rx="1" fill="var(--ink)" opacity="0.7" {...pop(2)} />
          <motion.g {...pop(3)}>
            <rect x="19" y="31.5" width="36" height="2" rx="1" fill="var(--ink-muted)" opacity="0.4" />
            <rect x="19" y="37.5" width="24" height="2" rx="1" fill="var(--ink-muted)" opacity="0.4" />
          </motion.g>
          <CalDot x={60} y={10} {...pop(4)} />
        </>
      ) : id === "sat" ? (
        <>
          {[
            { y: 7, fill: "#fff", stroke: "var(--line)", mark: null },
            { y: 18, fill: "#eefaf2", stroke: "#9fd3b0", mark: "ok" },
            { y: 29, fill: "#fef3f2", stroke: "#f3b8b3", mark: "x" },
            { y: 40, fill: "#fff", stroke: "var(--line)", mark: null },
          ].map((r, i) => (
            <motion.g key={i} {...pop(i)}>
              <rect x="10" y={r.y} width="56" height="8" rx="4" fill={r.fill} stroke={r.stroke} strokeWidth="0.8" />
              <circle cx="15" cy={r.y + 4} r="2.4" fill={r.mark === "ok" ? GREEN.strong : r.mark === "x" ? RED.dot : "#fff"} stroke={r.mark ? "none" : "var(--ink-muted)"} strokeWidth="0.7" />
              {r.mark === "ok" ? <path d={`M13.9 ${r.y + 4}l.9.9 1.6-1.8`} stroke="#fff" strokeWidth="0.8" fill="none" strokeLinecap="round" /> : null}
              <rect x="21" y={r.y + 3} width={i === 1 ? 32 : 26 - i * 2} height="2" rx="1" fill={r.mark === "ok" ? GREEN.ink : r.mark === "x" ? RED.ink : "var(--ink)"} opacity="0.7" />
            </motion.g>
          ))}
        </>
      ) : id === "compare" ? (
        <>
          <motion.g {...pop(0)}>
            {[30, 46, 62].map((x) => (
              <circle key={x} cx={x} cy="10" r="4" fill="#fff" stroke="var(--line)" />
            ))}
          </motion.g>
          {[
            { y: 20, w: [9, 11, 7] },
            { y: 29, w: [7, 5, 9] },
            { y: 38, w: [8, 6, 11] },
          ].map((r, i) => (
            <motion.g key={i} {...pop(i + 1)}>
              <rect x="8" y={r.y} width="12" height="2" rx="1" fill="var(--ink-muted)" opacity="0.5" />
              {r.w.map((w, j) => (
                <g key={j}>
                  <rect x={25 + j * 16} y={r.y - 0.5} width="11" height="3" rx="1.5" fill="var(--line-subtle)" />
                  <rect x={25 + j * 16} y={r.y - 0.5} width={w} height="3" rx="1.5" fill={i === 2 ? "var(--brand)" : "var(--ink)"} opacity={i === 2 ? 1 : 0.6} />
                </g>
              ))}
            </motion.g>
          ))}
        </>
      ) : id === "cost" ? (
        <>
          <motion.path d="M20 6h36v38l-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2z" fill="#fff" stroke="var(--line)" strokeLinejoin="round" {...pop(0)} />
          <motion.g {...pop(1)}>
            <rect x="25" y="12" width="14" height="2" rx="1" fill="var(--ink)" opacity="0.6" />
            <rect x="44" y="12" width="7" height="2" rx="1" fill="var(--ink)" opacity="0.6" />
            <rect x="25" y="18" width="12" height="2" rx="1" fill="var(--ink)" opacity="0.6" />
            <rect x="45" y="18" width="6" height="2" rx="1" fill="var(--ink)" opacity="0.6" />
          </motion.g>
          <motion.g {...pop(2)}>
            <rect x="25" y="24" width="10" height="2" rx="1" fill="var(--brand-deep)" opacity="0.8" />
            <rect x="43" y="24" width="8" height="2" rx="1" fill="var(--brand-deep)" />
          </motion.g>
          <motion.g {...pop(3)}>
            <path d="M25 30.5h26" stroke="var(--line)" strokeDasharray="1.5 1.5" />
            <rect x="25" y="34" width="18" height="4" rx="1.5" fill="var(--ink)" />
          </motion.g>
        </>
      ) : id === "gpa" ? (
        <>
          <motion.g {...pop(0)}>
            <rect x="7" y="14" width="24" height="24" rx="6" fill="#fff" stroke="var(--line)" />
            <text x="19" y="30" textAnchor="middle" fontSize="10" fill="var(--ink)" style={T}>
              18
            </text>
            <rect x="12" y="33" width="14" height="1.6" rx="0.8" fill="var(--ink-muted)" opacity="0.5" />
          </motion.g>
          <motion.path d="M34 26h7m-2.5-3 3 3-3 3" stroke="var(--brand)" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" {...pop(1)} />
          <motion.g {...pop(2)}>
            <rect x="45" y="14" width="24" height="24" rx="6" fill="#fdf1e8" stroke="#f6dcc7" />
            <text x="57" y="30" textAnchor="middle" fontSize="10" fill="var(--brand-deep)" style={T}>
              3.8
            </text>
            <rect x="50" y="33" width="14" height="1.6" rx="0.8" fill="var(--brand-deep)" opacity="0.4" />
          </motion.g>
        </>
      ) : id === "english" ? (
        <>
          {[
            { y: 8, w: 40, c: "var(--ink)" },
            { y: 21, w: 46, c: "var(--brand)" },
            { y: 34, w: 34, c: "var(--ink)" },
          ].map((r, i) => (
            <motion.g key={i} {...pop(i)}>
              <rect x="9" y={r.y} width="10" height="10" rx="3" fill={i === 1 ? "#fdf1e8" : "#fff"} stroke={i === 1 ? "#f6dcc7" : "var(--line)"} />
              <rect x="23" y={r.y + 4} width="44" height="2.4" rx="1.2" fill="var(--line-subtle)" />
              <rect x="23" y={r.y + 4} width={r.w} height="2.4" rx="1.2" fill={r.c} opacity={i === 1 ? 1 : 0.55} />
            </motion.g>
          ))}
        </>
      ) : id === "rounds" ? (
        <>
          <motion.g {...pop(0)}>
            <rect x="10" y="8" width="56" height="36" rx="5" fill="#fff" stroke="var(--line)" />
            <path d="M10 16h56" stroke="var(--line)" />
            <rect x="10" y="8" width="56" height="8" rx="5" fill="#fdf1e8" />
            <path d="M22 5v6M54 5v6" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
          </motion.g>
          {[
            { x: 15, ...GREEN },
            { x: 32, ...AMBER },
            { x: 49, ...RED },
          ].map((c, i) => (
            <motion.g key={i} {...pop(i + 1)}>
              <rect x={c.x} y="24" width="12" height="12" rx="3" fill={c.chip} />
              <circle cx={c.x + 6} cy="30" r="2" fill={c.dot} />
            </motion.g>
          ))}
        </>
      ) : (
        /* grader */
        <>
          <motion.rect x="9" y="6" width="36" height="40" rx="4" fill="#fff" stroke="var(--line)" {...pop(0)} />
          <motion.g {...pop(1)}>
            {[13, 19, 25, 31, 37].map((y, i) => (
              <rect key={y} x="14" y={y} width={i === 4 ? 14 : 26 - (i % 2) * 5} height="2" rx="1" fill="var(--ink-muted)" opacity="0.45" />
            ))}
          </motion.g>
          <motion.g {...pop(2)}>
            <circle cx="56" cy="26" r="11" fill="#fff" stroke="var(--line-subtle)" strokeWidth="3" />
            <circle cx="56" cy="26" r="11" fill="none" stroke="var(--brand)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 11 * 0.75} 999`} transform="rotate(-90 56 26)" />
            <text x="56" y="29.5" textAnchor="middle" fontSize="9" fill="var(--ink)" style={T}>
              7.5
            </text>
          </motion.g>
        </>
      )}
    </svg>
  );
}

function CalDot({ x, y, ...rest }: { x: number; y: number } & React.ComponentProps<typeof motion.g>) {
  return (
    <motion.g {...rest}>
      <circle cx={x} cy={y} r="5.5" fill="var(--brand)" />
      <rect x={x - 2.4} y={y - 1.2} width="1.6" height="2.4" rx="0.8" fill="#fff" />
      <rect x={x + 0.8} y={y - 1.2} width="1.6" height="2.4" rx="0.8" fill="#fff" />
    </motion.g>
  );
}

/** A miniature that plays its entrance when it scrolls into view. */
export function ArtInView({ id, className }: { id: ArtId; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className="inline-flex">
      <ChapterArt id={id} on={inView} className={className} />
    </span>
  );
}

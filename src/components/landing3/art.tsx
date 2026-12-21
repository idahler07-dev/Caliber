"use client";
/* Drawn miniatures of Caliber's own screens (one icon language for the whole landing page).
   Each is a 76×52 card in the product's colours; parts slide in when `on` turns true. */
import * as React from "react";
import { motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { EASE, useReducedMotion } from "./motion";

export type ArtId = "list" | "essay" | "sat" | "compare" | "cost" | "gpa" | "english" | "rounds" | "grader";

const orange = "var(--brand)";
const tint = "#fdf1e8";
const ink = "var(--ink)";
const edge = "var(--line-strong)";

function Page({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return <>
    <rect x={x + 1} y={y + 2} width={w} height={h} rx="5" opacity=".09" />
    <rect x={x} y={y} width={w} height={h} rx="5" fill="white" stroke={edge} />
  </>;
}

function Lines({ x, y, widths }: { x: number; y: number; widths: number[] }) {
  return <g opacity=".65">
    {widths.map((w, i) => <rect key={i} x={x} y={y + 5 * i} width={w} height="2" rx="1" />)}
  </g>;
}

function Campus({ x, y }: { x: number; y: number }) {
  return <path transform={`translate(${x} ${y})`} d="M0 4 6 0l6 4ZM1 5h2v5H1zm4 0h2v5H5zm4 0h2v5H9zM0 11h12v1H0Z" />;
}

// Keep static rotations on the outer groups so the entrance can't overwrite them.
export function ChapterArt({ id, on, className }: { id: ArtId | string; on: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const pop = (i: number) => ({
    initial: false as const,
    animate: { opacity: on ? 1 : 0.6, x: on || reduced ? 0 : -3 },
    transition: { duration: reduced ? 0 : 0.42, ease: EASE, delay: on && !reduced ? i * 0.075 : 0 },
  });
  return (
    <svg viewBox="0 0 76 52" className={cn("h-[44px] w-[64px] shrink-0 md:h-[52px] md:w-[76px]", className)}
      fill={ink} strokeLinecap="round" strokeLinejoin="round" fontWeight="650" aria-hidden="true">
      {id === "list" ? (
        <g transform="rotate(-5 38 26)">
          <path d="M7 10q0-5 5-5h17l5 5h29q5 0 5 5v28H7Z" fill={orange} />
          {[10, 22, 34].map((y, i) => (
            <motion.g key={y} {...pop(i)}>
              <Page x={11} y={y} w={60} h={12} />
              <circle cx="18" cy={y+6} r="3.5" fill={["#e5675d","#e9b43c","#4fae6c"][i]} />
              <rect x="25" y={y+4.5} width={23-i*3} height="3" rx="1.5" />
              <path d={`M56 ${y+6}h9`} stroke={edge} strokeWidth="3" />
            </motion.g>
          ))}
        </g>
      ) : id === "essay" || id === "grader" ? (
        <>
          <g transform="rotate(-7 32 26)">
            <rect x="9" y="7" width="40" height="39" rx="4" fill={tint} stroke={orange} />
            <Page x={14} y={5} w={40} h={41} />
            <motion.g {...pop(0)}>
              <path d="M20 13h14" stroke={ink} strokeWidth="3" />
              <path d="M21 25h22" stroke={orange} opacity=".35" strokeWidth="6" />
              <Lines x={20} y={19} widths={[28,23,27,18]} />
            </motion.g>
            <motion.path {...pop(1)} d="M20 40q7-2 14 0" stroke={orange} strokeWidth="2" fill="none" />
          </g>
          {id === "essay" ? (
            <g transform="rotate(33 55 25)">
              <motion.g {...pop(2)}>
                <rect x="50" y="5" width="10" height="31" rx="2" fill={orange} />
                <path d="M50 11h10v4H50Zm0 25h10l-5 10Z" />
              </motion.g>
            </g>
          ) : (
            <motion.g {...pop(2)}>
              <circle cx="57" cy="30" r="15" fill="white" stroke={tint} strokeWidth="4" />
              <circle cx="57" cy="30" r="15" fill="none" stroke={orange} strokeWidth="4" strokeDasharray="71 95" transform="rotate(-90 57 30)" />
              <text x="57" y="34" textAnchor="middle" fontSize="12">7.5</text>
            </motion.g>
          )}
        </>
      ) : id === "sat" ? (
        <g transform="rotate(4 38 26)">
          <Page x={9} y={5} w={54} h={41} />
          <path d="M16 12h30" stroke={ink} strokeWidth="3" />
          {[16,25,34].map((y,i) => (
            <motion.g key={y} {...pop(i)}>
              <rect x="15" y={y} width="42" height="7" rx="3.5" fill={i===1 ? tint : "var(--paper)"} stroke={i===1 ? orange : edge} />
              <circle cx="20" cy={y+3.5} r="2" fill={i===1 ? orange : edge} />
              <rect x="25" y={y+2.5} width={22-i*3} height="2" rx="1" />
            </motion.g>
          ))}
          <motion.g {...pop(3)}>
            <circle cx="61" cy="14" r="11" fill={orange} stroke="white" strokeWidth="2" />
            <path d="m56 14 3 3 6-7" stroke="white" fill="none" strokeWidth="2.4" />
          </motion.g>
        </g>
      ) : id === "compare" ? (
        [0,1].map(i => (
          <g key={i} transform={i ? "translate(38 8) rotate(6 15 19)" : "translate(7 5) rotate(-6 15 19)"}>
            <motion.g {...pop(i)}>
              <Page x={0} y={0} w={30} h={37} />
              <g fill={i ? ink : orange}><Campus x={9} y={5} /></g>
              {[20,25,30].map((y,j) => <rect key={y} x="5" y={y} width={i ? [16,12,20][j] : [12,20,15][j]} height="3" rx="1.5" fill={j===1 ? orange : ink} opacity={j===1 ? 1 : .55}/>)}
            </motion.g>
          </g>
        ))
      ) : id === "cost" ? (
        <>
          <g transform="rotate(-8 31 26)">
            <path d="M13 4h38v42l-5-3-5 3-5-3-5 3-5-3-5 3-4-3-4 3Z" stroke={edge} fill="white" />
            <motion.g {...pop(0)}>
              <Lines x={19} y={11} widths={[14,11,16]} /><Lines x={39} y={11} widths={[7,7,7]} />
              <path d="M18 28h28" stroke={ink} strokeDasharray="2 3" />
              <rect x="19" y="33" width="21" height="4" rx="2"/>
            </motion.g>
          </g>
          <motion.g {...pop(1)}>
            <circle cx="55" cy="32" r="15" fill={orange} stroke="white" strokeWidth="2" />
            <text x="55" y="38" fontSize="18" textAnchor="middle" fill="white">$</text>
          </motion.g>
        </>
      ) : id === "gpa" ? (
        <>
          <g transform="rotate(-8 25 23)">
            <Page x={8} y={5} w={34} h={38}/>
            <Lines x={14} y={13} widths={[20,14,17]}/>
            <motion.path {...pop(0)} d="M15 34l4-5 4 2 7-7" stroke={orange} strokeWidth="2.5" fill="none"/>
          </g>
          <motion.g {...pop(1)}>
            <rect x="32" y="17" width="39" height="29" rx="8" fill={ink} />
            <text x="51" y="35" textAnchor="middle" fill="white" fontSize="16">3.8</text>
            <path d="M43 40h17" stroke={orange} strokeWidth="3" />
          </motion.g>
        </>
      ) : id === "english" ? (
        <>
          <motion.g {...pop(0)}>
            <path d="M6 12Q6 5 13 5h32q7 0 7 7v12q0 7-7 7H23l-10 7v-7q-7 0-7-7Z" fill="white" stroke={edge} />
            <text x="14" y="23" fontSize="14">7.5</text>
          </motion.g>
          <motion.g {...pop(1)}>
            <path d="M35 27q0-7 7-7h22q7 0 7 7v10q0 6-7 6v7l-10-7H42q-7 0-7-7Z" fill={orange}/>
            <text x="53" y="36" textAnchor="middle" fontSize="13" fill="white">110</text>
          </motion.g>
        </>
      ) : (
        <g transform="rotate(-5 38 26)">
          <Page x={11} y={8} w={54} h={37}/>
          <path d="M11 18v-5q0-5 5-5h44q5 0 5 5v5Z" fill={orange} />
          <path d="M23 5v7m30-7v7" stroke={ink} strokeWidth="4" />
          {["#4fae6c","#e9b43c","#e5675d"].map((color,i) => (
            <motion.g key={color} {...pop(i)}>
              <circle cx={23+i*15} cy="30" r="5" fill={color} />
              <rect x={19+i*15} y="38" width="8" height="2" rx="1" opacity=".45" />
            </motion.g>
          ))}
        </g>
      )}
    </svg>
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

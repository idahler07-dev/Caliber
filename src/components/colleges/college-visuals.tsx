"use client";

import * as React from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/*
 * The pictures under the college's banner. All of them are drawn in the college's own colour:
 * --c for the part that matters, --c-soft and --c-tint for what sits behind it.
 */

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const onWhite = ([r, g, b]: number[]) => 1.05 / (0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b) + 0.05);

/** The college's colour, darkened only as far as it takes to read on white (Arizona State's gold needs it, navy doesn't). */
export function collegeInk(bg: string): React.CSSProperties {
  const n = parseInt(bg.replace("#", ""), 16);
  const base = [n >> 16, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const reach = (min: number) => {
    let k = 1;
    while (k > 0.2 && onWhite(base.map((v) => v * k)) < min) k -= 0.02;
    return `rgb(${base.map((v) => Math.round(v * k * 255)).join(" ")})`;
  };
  return {
    "--c": reach(3.1),
    "--c-text": reach(5),
    "--c-soft": `color-mix(in oklab, ${bg} 34%, white)`,
    "--c-line": `color-mix(in oklab, ${bg} 20%, white)`,
    "--c-tint": `color-mix(in oklab, ${bg} 9%, white)`,
  } as React.CSSProperties;
}

/** A white tile: its picture on a tinted stage, then the words. */
export function Tile({ stage, stageClass, className, children, as: As = "div" }: { stage: React.ReactNode; stageClass?: string; className?: string; children: React.ReactNode; as?: "div" | "li" }) {
  return (
    <As className={cn("group flex min-w-0 flex-col rounded-[20px] bg-white p-2 shadow-[inset_0_0_0_1px_var(--line)]", className)}>
      <div className={cn("relative flex items-center justify-center overflow-hidden rounded-[14px] bg-(--c-tint)", stageClass)}>{stage}</div>
      <div className="flex min-w-0 flex-1 flex-col px-3 pt-4 pb-3 @3xl:px-4">{children}</div>
    </As>
  );
}

/** An illustrated fact: the picture, the answer, what it's about. */
export function FactTile({ art, value, label, className }: { art: React.ReactNode; value: React.ReactNode; label: React.ReactNode; className?: string }) {
  return (
    <Tile as="li" stage={art} stageClass="h-[112px] @3xl:h-[136px]" className={cn("min-w-[calc(50%-6px)] flex-1", className)}>
      <span className="text-[20px] leading-6 font-semibold tracking-[-0.015em] text-ink tabular-nums">{value}</span>
      <span className="mt-0.5 text-[14px] leading-5 text-ink-muted">{label}</span>
    </Tile>
  );
}

/* ---------- Charts ---------- */

function Arc({ d, stroke, width, share = 1, delay = 0 }: { d: string; stroke: string; width: number; share?: number; delay?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      initial={reduced ? false : { pathLength: 0 }}
      whileInView={{ pathLength: share }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: reduced ? 0 : DURATION.data, ease: EASE_EDITORIAL, delay: reduced ? 0 : delay }}
    />
  );
}

const at = (cx: number, cy: number, r: number, turn: number) => {
  const a = Math.PI * (1 + turn);
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};
const p2 = (n: number) => n.toFixed(2);

/** Half a dial from the lowest score to the highest, the usual range lit, the student's score marked. */
export function Gauge({ from, to, score, lo, hi, label, children }: { from: number; to: number; score: number | null; lo: number; hi: number; label: string; children: React.ReactNode }) {
  const turn = (v: number) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)));
  const [cx, cy, r] = [120, 118, 98];
  const arc = (a: number, b: number) => {
    const [x1, y1] = at(cx, cy, r, a);
    const [x2, y2] = at(cx, cy, r, b);
    return `M${p2(x1)} ${p2(y1)}A${r} ${r} 0 0 1 ${p2(x2)} ${p2(y2)}`;
  };
  const you = score == null ? null : at(cx, cy, r, turn(score));
  return (
    <div className="relative w-full max-w-[252px]" role="img" aria-label={label}>
      <svg viewBox="0 0 240 132" className="block w-full" aria-hidden="true">
        <path d={arc(0, 1)} fill="none" stroke="var(--c-line)" strokeWidth="18" strokeLinecap="round" />
        <Arc d={arc(turn(from), turn(to))} stroke="var(--c)" width={18} />
        {you ? <circle cx={p2(you[0])} cy={p2(you[1])} r="11" fill="var(--ink)" stroke="#fff" strokeWidth="4" /> : null}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">{children}</div>
    </div>
  );
}

/** A full ring: `share` of it in the college's colour. */
export function Ring({ share, size, width = 14, label, soft = "var(--c-line)", children }: { share: number; size: string; width?: number; label?: string; soft?: string; children: React.ReactNode }) {
  const r = 80 - width / 2 - 1;
  return (
    <div className={cn("relative grid shrink-0 place-items-center", size)} role={label ? "img" : undefined} aria-label={label}>
      <svg viewBox="0 0 160 160" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" stroke={soft} strokeWidth={width} />
        <Arc d={`M${80 + r} 80A${r} ${r} 0 1 1 ${80 - r} 80A${r} ${r} 0 1 1 ${80 + r} 80`} stroke="var(--c)" width={width} share={Math.min(1, share)} />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = 86_400_000;

/** The deadline's own month, its day filled in. "Jan 6" already is the student's day, so no clock is read for it. */
export function MonthPage({ dateLabel, daysLeft }: { dateLabel: string; daysLeft: number }) {
  const [m, d] = dateLabel.split(" ");
  const month = MONTHS.indexOf(m);
  const day = Number(d);
  if (month < 0 || !day) return <EmptyMonth />;
  const near = Date.now() + daysLeft * DAY;
  const year = new Date(near).getUTCFullYear() + (month === 0 && new Date(near).getUTCMonth() === 11 ? 1 : month === 11 && new Date(near).getUTCMonth() === 0 ? -1 : 0);
  const lead = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const today = day - daysLeft;
  return (
    <div className="w-[212px] overflow-hidden rounded-[14px] bg-white shadow-[0_1px_2px_rgb(25_24_22/.06),0_10px_24px_-12px_rgb(25_24_22/.28)]" role="img" aria-label={`${LONG[month]} ${day}`}>
      <p className="bg-(--c-text) py-1 text-center text-[13px] leading-5 font-semibold text-white">{LONG[month]}</p>
      <div className="grid grid-cols-7 px-2.5 pt-1.5 pb-2 text-center text-[13px] leading-none tabular-nums" aria-hidden="true">
        {Array.from({ length: length + lead }, (_, i) => {
          const n = i - lead + 1;
          return (
            <span
              key={i}
              className={cn(
                "mx-auto grid size-[22px] place-items-center",
                n === day ? "rounded-full bg-(--c-text) font-semibold text-white" : n === today ? "rounded-full font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]" : n < today ? "text-ink-muted/60" : "text-ink-2",
              )}
            >
              {n > 0 ? n : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function EmptyMonth() {
  return (
    <div className="w-[212px] overflow-hidden rounded-[14px] bg-white shadow-[0_1px_2px_rgb(25_24_22/.06),0_10px_24px_-12px_rgb(25_24_22/.28)]" aria-hidden="true">
      <div className="h-7 bg-(--c-text)" />
      <div className="grid grid-cols-7 gap-2 px-4 py-4">
        {Array.from({ length: 28 }, (_, i) => (
          <span key={i} className="mx-auto size-3.5 rounded-full bg-(--c-line)" />
        ))}
      </div>
    </div>
  );
}

/** One teacher, and the students who share them. */
export function ClassDots({ students }: { students: number }) {
  const n = Math.min(40, Math.max(1, Math.round(students)));
  const per = n > 24 ? 10 : n > 15 ? 8 : 6;
  return (
    <div className="flex flex-col items-center gap-2.5" aria-hidden="true">
      <Person className="size-8 text-(--c)" />
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(per, n)}, minmax(0, 1fr))` }}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className="size-2.5 rounded-full bg-(--c-soft)" />
        ))}
      </div>
    </div>
  );
}

const Person = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} fill="currentColor">
    <circle cx="16" cy="9.500" r="6.500" />
    <path d="M3.500 28.500a12.500 10.500 0 0 1 25 0 1.500 1.500 0 0 1-1.500 1.500H5a1.500 1.500 0 0 1-1.500-1.500z" />
  </svg>
);

/** Twenty people, the international ones in colour. */
export function PeopleDots({ rate }: { rate: number }) {
  const on = Math.max(1, Math.round(rate * 20));
  return (
    <div className="grid grid-cols-5 gap-x-2 gap-y-1.5" aria-hidden="true">
      {Array.from({ length: 20 }, (_, i) => (
        <Person key={i} className={cn("size-[22px] @3xl:size-[26px]", i < on ? "text-(--c)" : "text-(--c-line)")} />
      ))}
    </div>
  );
}

/* ---------- Illustrations: one light (top left), one paper white, the college's colour ---------- */

const move = "transition-transform duration-[var(--t-slide)] ease-[var(--ease-app)] motion-reduce:transition-none";
const paperShadow = "drop-shadow(0 6px 8px rgb(25 24 22 / .14)) drop-shadow(0 1px 1px rgb(25 24 22 / .1))";

function Art({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 200 136" className="h-full w-full" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {children}
    </svg>
  );
}

/** An answer sheet. Filled in when scores are read, blank when they aren't. */
export function TestArt({ used }: { used: boolean }) {
  const picks = [1, 3, 0, 2, 1];
  return (
    <Art>
      <g className={cn(move, "group-hover:-translate-y-1.5")} style={{ filter: paperShadow }}>
        <rect x="46" y="20" width="108" height="140" rx="12" fill="#fff" />
        <rect x="58" y="32" width="44" height="7" rx="3.500" fill="var(--c)" />
        <rect x="124" y="32" width="18" height="7" rx="3.500" fill="var(--c-line)" />
        {picks.map((pick, row) => (
          <g key={row}>
            <rect x="58" y={54 + row * 21} width="8" height="4" rx="2" fill="var(--c-soft)" />
            {[0, 1, 2, 3].map((c) => (
              <circle key={c} cx={82 + c * 18} cy={56 + row * 21} r="6.500" fill={used && c === pick ? "var(--c)" : "#fff"} stroke={used && c === pick ? "var(--c)" : "var(--c-soft)"} strokeWidth="2" />
            ))}
          </g>
        ))}
      </g>
    </Art>
  );
}

/** As many sheets as there are essays, up to five, fanned like a hand of cards. */
const FAN = ["", "group-hover:-rotate-3", "group-hover:rotate-3"];
export function EssayArt({ count }: { count: number }) {
  const n = Math.min(5, Math.max(1, count));
  const step = n > 3 ? 11 : 15;
  return (
    <Art>
      {Array.from({ length: n }, (_, i) => {
        const angle = (i - (n - 1) / 2) * step;
        return (
          <g key={i} className={cn(move, n > 1 && FAN[i === 0 ? 1 : i === n - 1 ? 2 : 0])} style={{ transformOrigin: "100px 190px", transformBox: "view-box" }}>
            <g transform={`rotate(${angle} 100 190)`} style={{ filter: "drop-shadow(0 2px 4px rgb(25 24 22 / .16))" }}>
              <rect x="61" y="26" width="78" height="118" rx="10" fill="#fff" />
              <rect x="72" y="39" width="30" height="7" rx="3.500" fill="var(--c)" />
              {[55, 66, 77, 88, 99, 110, 121].map((y, k) => (
                <rect key={y} x="72" y={y} width={k % 3 === 2 ? 38 : 56} height="4" rx="2" fill="var(--c-line)" />
              ))}
            </g>
          </g>
        );
      })}
    </Art>
  );
}

/** As many envelopes as there are letters, up to three. */
export function LetterArt({ count }: { count: number }) {
  const n = Math.min(3, Math.max(1, count));
  return (
    <Art>
      {Array.from({ length: n }, (_, i) => {
        const back = n - 1 - i;
        const y = 42 + (n - 1) * 9 - back * 20;
        const w = 124 - back * 14;
        const x = 100 - w / 2;
        return (
          <g key={i} className={cn(move, back === 0 ? "group-hover:translate-y-1" : "group-hover:-translate-y-1")} style={{ filter: "drop-shadow(0 3px 5px rgb(25 24 22 / .15))" }}>
            <rect x={x} y={y} width={w} height={78} rx="10" fill={back ? "color-mix(in oklab, var(--c-line) 45%, white)" : "#fff"} />
            <path d={`M${x + 3} ${y + 5}L${100 - 7} ${y + 42}a11 11 0 0 0 14 0L${x + w - 3} ${y + 5}`} fill="none" stroke={back ? "var(--c-line)" : "var(--c-soft)"} strokeWidth="3" strokeLinejoin="round" />
            {back === 0 ? (
              <>
                <circle cx="100" cy={y + 43} r="12" fill="var(--c)" />
                <path d={`M94.500 ${y + 43}l4 4 7-7.500`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : null}
          </g>
        );
      })}
    </Art>
  );
}

/** A receipt coming out of its slot. */
export function FeeArt() {
  return (
    <Art>
      <rect x="38" y="22" width="124" height="16" rx="8" fill="var(--c)" />
      <rect x="50" y="28" width="100" height="4" rx="2" fill="rgb(0 0 0 / .32)" />
      <g className={cn(move, "group-hover:translate-y-2")} style={{ clipPath: "inset(-8px 0 -40px 0)" }}>
        <path d="M58 24h84v88l-7 7-7-7-7 7-7-7-7 7-7-7-7 7-7-7-7 7-7-7-7 7-7-7z" fill="#fff" style={{ filter: paperShadow }} transform="translate(0 7)" />
        <rect x="70" y="48" width="34" height="5" rx="2.500" fill="var(--c-line)" />
        <rect x="118" y="48" width="12" height="5" rx="2.500" fill="var(--c-line)" />
        <rect x="70" y="60" width="26" height="5" rx="2.500" fill="var(--c-line)" />
        <rect x="118" y="60" width="12" height="5" rx="2.500" fill="var(--c-line)" />
        <path d="M70 76h60" stroke="var(--c-soft)" strokeWidth="2" strokeDasharray="4 4" />
        <rect x="70" y="87" width="24" height="9" rx="4.500" fill="var(--c)" />
        <rect x="106" y="87" width="24" height="9" rx="4.500" fill="var(--c)" />
      </g>
      <rect x="38" y="22" width="124" height="9" rx="4.500" fill="var(--c)" />
    </Art>
  );
}

export function HomeArt() {
  return (
    <Art>
      <g style={{ filter: paperShadow }}>
        <path d="M52 66h96v76H52z" fill="#fff" />
        <path d="M128 26h12v28h-12z" fill="var(--c-soft)" />
        <path d="M95 22.500a8 8 0 0 1 10 0l54 41a5 5 0 0 1-3 9H44a5 5 0 0 1-3-9z" fill="var(--c)" />
      </g>
      <rect x="64" y="86" width="26" height="24" rx="4" fill="var(--c-line)" />
      <path d="M77 86v24M64 98h26" stroke="#fff" strokeWidth="2.500" />
      <path d="M106 142V96a10 10 0 0 1 10-10h8a10 10 0 0 1 10 10v46z" fill="var(--c-soft)" />
      <circle cx="127" cy="116" r="2.500" fill="var(--c)" />
    </Art>
  );
}

export function MedalArt() {
  return (
    <Art>
      <g className={cn(move, "group-hover:-translate-y-1")}>
        <path d="M76 78l-14 50 20-8 12 16 12-46z" fill="var(--c-soft)" />
        <path d="M124 78l14 50-20-8-12 16-12-46z" fill="var(--c-soft)" />
        <g style={{ filter: paperShadow }}>
          <path d={Array.from({ length: 24 }, (_, i) => { const a = (Math.PI * i) / 12; const r = i % 2 ? 39 : 44; return `${i ? "L" : "M"}${p2(100 + r * Math.cos(a))} ${p2(58 + r * Math.sin(a))}`; }).join("") + "z"} fill="var(--c)" stroke="var(--c)" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="100" cy="58" r="30" fill="#fff" />
        </g>
        <path d="M100 39l5.900 12 13.200 1.900-9.500 9.300 2.200 13.100L100 69.100l-11.800 6.200 2.200-13.100-9.500-9.300L94.100 51z" fill="var(--c)" stroke="var(--c)" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </Art>
  );
}

export function FormArt() {
  return (
    <Art>
      <g className={cn(move, "group-hover:-translate-y-1.5")} style={{ filter: paperShadow }}>
        <rect x="46" y="22" width="108" height="140" rx="12" fill="#fff" />
        <path d="M46 34a12 12 0 0 1 12-12h84a12 12 0 0 1 12 12v14H46z" fill="var(--c)" />
        <rect x="58" y="32" width="46" height="6" rx="3" fill="#fff" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="58" y={60 + i * 26} width="18" height="18" rx="5" fill={i < 2 ? "var(--c)" : "#fff"} stroke={i < 2 ? "var(--c)" : "var(--c-soft)"} strokeWidth="2" />
            {i < 2 ? <path d={`M62.500 ${69.500 + i * 26}l3.200 3.200 6-6.400`} fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" /> : null}
            <rect x="86" y={62 + i * 26} width={i === 1 ? 40 : 54} height="5" rx="2.500" fill="var(--c-soft)" />
            <rect x="86" y={71 + i * 26} width={i === 1 ? 26 : 34} height="4" rx="2" fill="var(--c-line)" />
          </g>
        ))}
      </g>
    </Art>
  );
}

/** Coins: pay, and aid that was given. */
export function CoinArt() {
  const stack = (x: number, n: number) =>
    Array.from({ length: n }, (_, i) => {
      const y = 116 - i * 13;
      return (
        <g key={`${x}-${i}`}>
          <path d={`M${x - 24} ${y}v7a24 9 0 0 0 48 0v-7z`} fill="var(--c)" />
          <path d={`M${x - 24} ${y}v7a24 9 0 0 0 48 0v-7z`} fill="rgb(0 0 0 / .16)" />
          <ellipse cx={x} cy={y} rx="24" ry="9" fill="var(--c)" />
          <ellipse cx={x} cy={y} rx="16" ry="5.500" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" />
        </g>
      );
    });
  return (
    <Art>
      <ellipse cx="100" cy="127" rx="86" ry="8" fill="var(--c-line)" />
      {stack(46, 2)}
      {stack(100, 4)}
      {stack(154, 6)}
    </Art>
  );
}

/** City towers, suburban streets or open country. Light falls from the left, so every right side is in shade. */
const SHADE = "rgb(25 24 22 / .13)";
export function PlaceArt({ setting }: { setting: "URBAN" | "SUBURBAN" | "RURAL" }) {
  const windows = (x: number, y: number, cols: number, rows: number, fill: string, lit = "var(--c)") =>
    Array.from({ length: cols * rows }, (_, i) => <rect key={i} x={x + (i % cols) * 9} y={y + Math.floor(i / cols) * 11} width="5" height="6" rx="1" fill={(i * 7) % 5 === 1 ? lit : fill} />);
  const tower = (x: number, y: number, w: number, fill: string) => (
    <>
      <path d={`M${x} 140V${y + 3}a3 3 0 0 1 3-3h${w - 6}a3 3 0 0 1 3 3V140z`} fill={fill} />
      <path d={`M${x + w * 0.68} ${y}h${w * 0.32 - 3}a3 3 0 0 1 3 3V140h-${w * 0.32}z`} fill={SHADE} />
    </>
  );
  const tree = (x: number, y: number, s = 1) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="3" cy="0" rx="13" ry="2.500" fill={SHADE} />
      <path d="M-1.500 0v-18h3V0z" fill="var(--c-text)" />
      <path d="M0-46c8 0 13 7 13 16s-5 16-13 16-13-7-13-16 5-16 13-16z" fill="var(--c)" />
      <path d="M0-46c8 0 13 7 13 16s-5 16-13 16c6-6 8-22 0-32z" fill={SHADE} />
    </g>
  );
  const house = (x: number, y: number, s: number) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-6 0h88l-10 5H2z" fill={SHADE} />
      <path d="M58-50h8v16h-8z" fill="var(--c-text)" />
      {/* the long side, then the gable in front of it */}
      <path d="M22-26h54V0H22z" fill="#fff" />
      <path d="M22-26h54V0H22z" fill="rgb(25 24 22 / .06)" />
      <path d="M20-46h50l11 20H34z" fill="var(--c)" />
      <path d="M0-26l19-20 19 20V0H0z" fill="#fff" />
      <path d="M-4-24l23-25 23 25" fill="none" stroke="var(--c-text)" strokeWidth="4.500" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 0v-14a6 6 0 0 1 12 0V0z" fill="var(--c)" />
      <circle cx="19" cy="-32" r="3" fill="var(--c-soft)" />
      <rect x="45" y="-19" width="10" height="11" rx="1.500" fill="var(--c-soft)" />
      <rect x="61" y="-19" width="10" height="11" rx="1.500" fill="var(--c-soft)" />
      <path d="M50-19v11M66-19v11" stroke="#fff" strokeWidth="1.500" />
    </g>
  );
  return (
    <svg viewBox="0 0 200 136" className="h-full w-full overflow-visible" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {setting === "URBAN" ? (
        <>
          <path d="M-300 140V104h260V84h24v14h20V66h26v24h24V56h30v30h22V48h28v34h20V62h26v34h24V80h22v24h260v36z" fill="var(--c-line)" />
          {tower(34, 58, 38, "var(--c-soft)")}
          {windows(40, 67, 3, 6, "#fff", "#fff")}
          {tower(124, 46, 40, "#fff")}
          {windows(131, 56, 3, 7, "var(--c-line)")}
          <path d="M97 8v18" stroke="var(--c-text)" strokeWidth="2" strokeLinecap="round" />
          <path d="M86 34v-7a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v7z" fill="var(--c)" />
          {tower(76, 32, 42, "var(--c)")}
          {windows(84, 43, 3, 8, "rgb(255 255 255 / .45)", "#fff")}
          <path d="M-300 130h800v8h-800z" fill="var(--c-soft)" />
          {tree(22, 132, 0.62)}
          {tree(121, 132, 0.5)}
          {tree(178, 132, 0.7)}
        </>
      ) : setting === "SUBURBAN" ? (
        <>
          <path d="M-300 140V96q90-22 180 0t140-10 110 0 120 4 250 2v48z" fill="var(--c-line)" />
          {tree(16, 104, 0.6)}
          {tree(100, 100, 0.7)}
          {tree(186, 102, 0.6)}
          {house(112, 112, 0.9)}
          <path d="M-300 140v-24q200-10 400-4t400 0v28z" fill="var(--c-soft)" />
          {house(28, 124, 1.08)}
          <path d="M42 124h14l10 16H34z" fill="#fff" />
          {tree(136, 130, 0.95)}
          {tree(14, 132, 0.8)}
          {tree(172, 128, 0.7)}
        </>
      ) : (
        <>
          <circle cx="146" cy="38" r="16" fill="#fff" />
          <path d="M-300 140V84q100-30 200-6t130-26 110 22 130-18 230 26v58z" fill="var(--c-line)" />
          <path d="M-300 140v-34q190-26 340-6t170-14 290 18v36z" fill="var(--c-soft)" />
          {house(98, 108, 0.62)}
          <path d="M-300 140v-16q220-20 400-4t400 0v20z" fill="var(--c)" />
          <path d="M-300 140v-9q220-18 400-3t400 0v12z" fill={SHADE} />
          {tree(84, 110, 0.6)}
          {tree(40, 122, 1.1)}
          {tree(62, 121, 0.8)}
          {tree(168, 121, 0.9)}
        </>
      )}
    </svg>
  );
}

/** The application itself, open in a window that runs off the bottom of the tile. */
export function WindowArt() {
  return (
    <svg viewBox="0 0 220 124" className={cn(move, "absolute top-5 left-1/2 w-[240px] -translate-x-1/2 group-hover:-translate-y-1.5 @3xl:top-7 @3xl:w-[300px]")} aria-hidden="true" style={{ filter: paperShadow }}>
      <path d="M0 12A12 12 0 0 1 12 0h196a12 12 0 0 1 12 12v112H0z" fill="#fff" />
      <path d="M0 12A12 12 0 0 1 12 0h196a12 12 0 0 1 12 12v10H0z" fill="var(--c)" />
      {[13, 22, 31].map((x) => (
        <circle key={x} cx={x} cy="11" r="2.600" fill="#fff" fillOpacity=".85" />
      ))}
      <rect x="60" y="6.500" width="100" height="9" rx="4.500" fill="#fff" fillOpacity=".3" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="16" y={36 + i * 18} width="44" height="12" rx="6" fill={i === 1 ? "var(--c-line)" : "transparent"} />
          <circle cx="24" cy={42 + i * 18} r="3" fill={i === 0 ? "var(--c)" : i === 1 ? "var(--c-text)" : "var(--c-soft)"} />
          <rect x="31" y={40 + i * 18} width={[20, 24, 17, 22][i]} height="4" rx="2" fill={i === 1 ? "var(--c-text)" : "var(--c-soft)"} />
        </g>
      ))}
      <path d="M72 32v92" stroke="var(--c-line)" strokeWidth="1.500" />
      <rect x="86" y="36" width="46" height="6" rx="3" fill="var(--c-text)" />
      {[50, 74].map((y) => (
        <g key={y}>
          <rect x="86" y={y} width="118" height="17" rx="5" fill="#fff" stroke="var(--c-soft)" strokeWidth="1.500" />
          <rect x="94" y={y + 6.500} width={y === 50 ? 54 : 38} height="4" rx="2" fill="var(--c-soft)" />
          <circle cx="192" cy={y + 8.500} r="5.500" fill="var(--c)" />
          <path d={`M189.300 ${y + 8.700}l2 2 3.500-3.800`} fill="none" stroke="#fff" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <rect x="86" y="100" width="46" height="16" rx="8" fill="var(--c)" />
      <rect x="97" y="106" width="24" height="4" rx="2" fill="#fff" />
    </svg>
  );
}

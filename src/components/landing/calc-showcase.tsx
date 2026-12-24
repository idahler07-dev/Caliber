"use client";

/*
 * Landing showcase (Daler, Dec 19): a Digital SAT Math question solved with
 * the graphing calculator, played by a scripted cursor like a screen video,
 * but built from DOM and SVG. It never loads Desmos and is not interactive.
 * The cursor aims at elements tagged data-demo-id, measured each step, so it
 * lands on the right spot at any width. It pauses off screen; with reduced
 * motion it shows the finished frame, still. Plan: design/LAYOUT-PLAN.md.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

const EQ1 = "y = 2x + 1";
const EQ2 = "y = −x + 7";
const CHOICES = [
  ["A", "5"],
  ["B", "6"],
  ["C", "7"],
  ["D", "9"],
] as const;

/* graph space: 14px a unit, origin at (28, 126) in a 160 × 140 box */
const P = (x: number, y: number) => [28 + 14 * x, 126 - 14 * y] as const;
const L1 = [P(-1, -1), P(4.5, 10)];
const L2 = [P(-1, 8), P(8.5, -1.5)];
const HIT = P(2, 5);

type Frame = {
  open: boolean;
  n1: number;
  n2: number;
  d1: boolean;
  d2: boolean;
  pill: boolean;
  chosen: boolean;
  cursor: { x: number; y: number };
  press: boolean;
  ripple: number;
  rippleAt: { x: number; y: number };
};

const START: Frame = { open: false, n1: 0, n2: 0, d1: false, d2: false, pill: false, chosen: false, cursor: { x: 24, y: 260 }, press: false, ripple: 0, rippleAt: { x: 0, y: 0 } };
const END: Frame = { ...START, open: true, n1: EQ1.length, n2: EQ2.length, d1: true, d2: true, pill: true, chosen: true };

export function CalcShowcase({ className }: { className?: string }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const [f, setF] = React.useState<Frame>(START);
  const [reduce, setReduce] = React.useState(false);
  /* Narrow stages (phones) have no room beside the question: the calculator
     opens over the lower half and closes again before the answer is picked. */
  const [narrow, setNarrow] = React.useState(true);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 440));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (reduce) {
      setF(END);
      return;
    }
    const el = stage.current;
    if (!el) return;
    let timers: number[] = [];
    let running = false;
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const target = (id: string) => {
      const t = el.querySelector<HTMLElement | SVGElement>(`[data-demo-id="${id}"]`);
      if (!t) return { x: 0, y: 0 };
      const a = t.getBoundingClientRect();
      const s = el.getBoundingClientRect();
      return { x: a.left - s.left + a.width / 2, y: a.top - s.top + a.height / 2 };
    };
    const move = (id: string) => setF((p) => ({ ...p, cursor: target(id) }));
    const click = (id: string, then: (p: Frame) => Partial<Frame>) => {
      setF((p) => ({ ...p, press: true, ripple: p.ripple + 1, rippleAt: target(id) }));
      at(120, () => setF((p) => ({ ...p, press: false, ...then(p) })));
    };
    const type = (key: "n1" | "n2", text: string, from: number) => {
      for (let i = 1; i <= text.length; i++) at(from + i * 45, () => setF((p) => ({ ...p, [key]: i })));
    };
    const loop = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setF((p) => ({ ...START, ripple: p.ripple, cursor: { x: el.clientWidth * 0.2, y: el.clientHeight - 24 } }));
      at(500, () => move("btn-calc"));
      at(1200, () => click("btn-calc", () => ({ open: true })));
      type("n1", EQ1, 1650);
      at(1700, () => setF((p) => ({ ...p, d1: true })));
      type("n2", EQ2, 2450);
      at(2500, () => setF((p) => ({ ...p, d2: true })));
      at(3300, () => move("pt"));
      at(4000, () => click("pt", () => ({ pill: true })));
      if (el.clientWidth < 440) {
        at(4700, () => move("btn-calc"));
        at(5300, () => click("btn-calc", () => ({ open: false })));
        at(5800, () => move("opt-c"));
        at(6500, () => click("opt-c", () => ({ chosen: true })));
        at(8600, loop);
      } else {
        at(4700, () => move("opt-c"));
        at(5400, () => click("opt-c", () => ({ chosen: true })));
        at(7600, loop);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        loop();
      } else if (!e.isIntersecting && running) {
        running = false;
        timers.forEach(clearTimeout);
        timers = [];
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [reduce]);
  /* reduced motion on a phone: the still frame shows the answer, not the window */
  const open = f.open && !(reduce && narrow);

  return (
    <div
      ref={stage}
      aria-label="Example: a Digital SAT Math question solved with the graphing calculator"
      role="img"
      className={cn("relative h-[360px] overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-md)] select-none sm:h-[400px]", className)}
    >
      {/* test bar */}
      <div aria-hidden="true" className="flex h-11 items-center justify-between border-b px-4">
        <span className="text-label font-semibold text-ink tabular-nums">Question 14</span>
        <span data-demo-id="btn-calc" className={cn("flex h-8 items-center gap-1.5 rounded-md px-2.5 text-caption font-semibold transition-colors duration-150", f.open ? "bg-ink text-white" : "text-ink shadow-[0_0_0_1px_var(--border)]")}>
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M2.5 2.5v11h11" /><path d="M4.5 11c2-4.5 4-6 5.5-4s2.5.5 3.5-3" /></svg>
          Calculator
        </span>
      </div>

      {/* question */}
      <div aria-hidden="true" className={cn("p-4 transition-opacity duration-200", narrow ? (open ? "opacity-40" : "") : "w-[42%] pr-2")}>
        <p className="text-sm leading-6 text-ink">
          The system <span className="font-medium whitespace-nowrap tabular-nums">y = 2x + 1</span> and <span className="font-medium whitespace-nowrap tabular-nums">y = −x + 7</span> has solution (x, y). What is the value of x + y?
        </p>
        <ul className={cn("mt-3 grid gap-1.5", narrow && "max-w-[220px]")}>
          {CHOICES.map(([k, v]) => {
            const on = k === "C" && f.chosen;
            return (
              <li
                key={k}
                data-demo-id={`opt-${k.toLowerCase()}`}
                className={cn("flex h-8 items-center gap-2.5 rounded-md px-2 text-sm transition-colors duration-150", on ? "bg-ink text-white" : "text-ink shadow-[0_0_0_1px_var(--border)]")}
              >
                <span className={cn("grid size-5 place-items-center rounded-full text-[12px] font-semibold", on ? "bg-white text-ink" : "shadow-[0_0_0_1px_var(--border)]")}>{k}</span>
                <span className="tabular-nums">{v}</span>
                {on ? (
                  <svg viewBox="0 0 16 16" className="ml-auto size-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      {/* calculator window */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute right-3 bottom-3 flex flex-col overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,.12),0_12px_32px_-8px_rgba(0,0,0,.3)] transition-[opacity,transform] duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
          narrow ? "left-3 h-[62%]" : "top-14 w-[56%]",
          open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
      >
        <div className="flex h-7 shrink-0 items-center justify-between bg-[#252421] px-2">
          <span className="rounded-[4px] bg-white px-1.5 text-[12px] leading-5 font-medium text-[#252421]">Graphing</span>
          <span className="grid grid-cols-3 gap-[2px]">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="size-[2px] rounded-full bg-white/60" />
            ))}
          </span>
          <span className="w-12" />
        </div>
        <div className="flex min-h-0 flex-1">
          <div className="w-[40%] shrink-0 border-r text-[12px] tabular-nums">
            {[
              [EQ1, f.n1, "#bd400a"],
              [EQ2, f.n2, "#252421"],
            ].map(([eq, n, c], i) => (
              <div key={i} className="flex h-8 items-center gap-1.5 border-b px-2">
                <span className="size-2 shrink-0 rounded-full" style={{ background: c as string }} />
                <span className="truncate text-ink">
                  {(eq as string).slice(0, n as number)}
                  {(n as number) > 0 && (n as number) < (eq as string).length ? <span className="ml-px inline-block h-3 w-px translate-y-0.5 bg-ink" /> : null}
                </span>
              </div>
            ))}
          </div>
          <svg viewBox="0 0 160 140" className="min-w-0 flex-1" preserveAspectRatio="xMidYMid meet">
            <defs>
              <pattern id="cs-grid" width="14" height="14" patternUnits="userSpaceOnUse" x="0" y="0">
                <path d="M14 0H0V14" fill="none" stroke="#ebe9e3" strokeWidth="0.75" />
              </pattern>
            </defs>
            <rect width="160" height="140" fill="url(#cs-grid)" />
            <line x1="28" y1="0" x2="28" y2="140" stroke="#78736c" strokeWidth="0.9" />
            <line x1="0" y1="126" x2="160" y2="126" stroke="#78736c" strokeWidth="0.9" />
            {[
              [L1, f.d1, "#bd400a"],
              [L2, f.d2, "#252421"],
            ].map(([l, on, c], i) => {
              const [[x1, y1], [x2, y2]] = l as typeof L1;
              return (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={c as string}
                  strokeWidth="2"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={on ? 0 : 1}
                  style={{ transition: on ? "stroke-dashoffset 600ms cubic-bezier(0.22,1,0.36,1)" : "none" }}
                />
              );
            })}
            <circle data-demo-id="pt" cx={HIT[0]} cy={HIT[1]} r={f.pill ? 3.6 : 3} fill={f.d2 ? "#252421" : "transparent"} stroke="#fff" strokeWidth="1.2" />
            <g style={{ opacity: f.pill ? 1 : 0, transition: "opacity 150ms" }}>
              <rect x={HIT[0] + 6} y={HIT[1] - 19} width="34" height="14" rx="7" fill="#fff" stroke="#D9D5CC" strokeWidth="0.75" />
              <text x={HIT[0] + 23} y={HIT[1] - 9} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#191816">(2, 5)</text>
            </g>
          </svg>
        </div>
      </div>

      {/* click ripple */}
      {f.ripple > 0 && !reduce ? (
        <span
          key={f.ripple}
          aria-hidden="true"
          className="calc-ripple pointer-events-none absolute size-6 rounded-full border-2 border-brand"
          style={{ left: f.rippleAt.x - 12, top: f.rippleAt.y - 12 }}
        />
      ) : null}

      {/* cursor: the wrapper glides (650ms), the arrow dips on press (120ms) */}
      {!reduce ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0"
          style={{ transform: `translate(${f.cursor.x - 3}px, ${f.cursor.y - 2}px)`, transition: "transform 650ms cubic-bezier(0.16,1,0.3,1)" }}
        >
          <svg
            viewBox="0 0 20 20"
            className="block size-5 drop-shadow-[0_1px_1px_rgba(0,0,0,.3)]"
            style={{ transform: `scale(${f.press ? 0.88 : 1})`, transformOrigin: "3px 2px", transition: "transform 120ms cubic-bezier(0.22,1,0.36,1)" }}
          >
            <path d="M3 2l12 7.5-5.2 1.2 3 5.6-2.2 1.2-3-5.7L3.6 15.5z" fill="#191816" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        </span>
      ) : null}
    </div>
  );
}

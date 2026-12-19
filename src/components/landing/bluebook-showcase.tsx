"use client";

/*
 * Landing showcase (Daler, Dec 19): the Bluebook-style practice test, played
 * by a scripted cursor like a screen video but built from DOM. It is not
 * interactive and loads no test. The cursor aims at elements tagged
 * data-demo-id, measured each step, so it lands right at any width. It pauses
 * off screen; with reduced motion it shows one finished frame, still.
 * The look follows src/components/bluebook (bluebook.css), at a smaller size.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

const PASSAGE =
  "In 2019, marine biologists studying deep-sea hydrothermal vents observed that certain shrimp species navigate toward faint thermal radiation rather than visible sunlight. Because no sunlight reaches those depths, the researchers concluded that the shrimp's specialized dorsal organs evolved specifically to detect infrared emissions.";
const STEM = "Which choice best states the main purpose of the text?";
const OPTIONS = [
  ["A", "To explain how a deep-sea species locates vents without sunlight."],
  ["B", "To report a finding about how deep-sea shrimp sense heat."],
  ["C", "To question earlier measurements of infrared radiation."],
  ["D", "To describe the chemistry of deep-sea thermal emissions."],
] as const;
const PASSAGE_2 =
  "Although urban planners long assumed that adding highway lanes permanently reduces traffic congestion, empirical studies show that expanded capacity quickly attracts additional drivers, a phenomenon known as induced demand.";
const STEM_2 = "Which choice best describes the function of the phrase “induced demand”?";

const DASH = "repeating-linear-gradient(to right,#2d3340 0,#2d3340 16px,transparent 16px,transparent 20px,#6b7280 20px,#6b7280 34px,transparent 34px,transparent 38px)";
const START_SECONDS = 1912;

type Frame = {
  q: 1 | 2;
  chosen: string | null;
  elim: boolean;
  struck: boolean;
  flagged: boolean;
  nav: boolean;
  cursor: { x: number; y: number };
  press: boolean;
  ripple: number;
  rippleAt: { x: number; y: number };
};

const START: Frame = { q: 1, chosen: null, elim: false, struck: false, flagged: false, nav: false, cursor: { x: 30, y: 400 }, press: false, ripple: 0, rippleAt: { x: 0, y: 0 } };
const END: Frame = { ...START, chosen: "B", elim: true, struck: true, flagged: true };

function Flag({ className, filled }: { className?: string; filled?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill={filled ? "currentColor" : "none"} aria-hidden="true">
      <path d="M3.5 2.5h9v11.5L8 10.75 3.5 14V2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

export function BluebookShowcase({ className }: { className?: string }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const [f, setF] = React.useState<Frame>(START);
  const [reduce, setReduce] = React.useState(false);
  const [wide, setWide] = React.useState(false);
  const [seconds, setSeconds] = React.useState(START_SECONDS);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWide(el.clientWidth >= 720));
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
    let tick = 0;
    let running = false;
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const target = (id: string) => {
      const t = el.querySelector<HTMLElement>(`[data-demo-id="${id}"]`);
      if (!t) return { x: 0, y: 0 };
      const a = t.getBoundingClientRect();
      const s = el.getBoundingClientRect();
      return { x: a.left - s.left + Math.min(a.width / 2, 120), y: a.top - s.top + a.height / 2 };
    };
    const move = (id: string) => setF((p) => ({ ...p, cursor: target(id) }));
    const click = (id: string, then: Partial<Frame>) => {
      setF((p) => ({ ...p, press: true, ripple: p.ripple + 1, rippleAt: target(id) }));
      at(120, () => setF((p) => ({ ...p, press: false, ...then })));
    };
    const loop = () => {
      timers.forEach(clearTimeout);
      timers = [];
      setF((p) => ({ ...START, ripple: p.ripple, cursor: { x: el.clientWidth * 0.12, y: el.clientHeight - 40 } }));
      at(600, () => move("opt-b"));
      at(1300, () => click("opt-b", { chosen: "B" }));
      at(2000, () => move("abc"));
      at(2600, () => click("abc", { elim: true }));
      at(3300, () => move("elim-a"));
      at(3900, () => click("elim-a", { struck: true }));
      at(4600, () => move("mark"));
      at(5200, () => click("mark", { flagged: true }));
      at(5900, () => move("nav"));
      at(6500, () => click("nav", { nav: true }));
      at(8300, () => move("next"));
      at(8900, () => click("next", { nav: false, q: 2, chosen: null, elim: false, struck: false, flagged: false }));
      at(11200, loop);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        loop();
        tick = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
      } else if (!e.isIntersecting && running) {
        running = false;
        timers.forEach(clearTimeout);
        timers = [];
        window.clearInterval(tick);
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      window.clearInterval(tick);
    };
  }, [reduce]);

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");
  const q2 = f.q === 2;

  return (
    <div
      ref={stage}
      role="img"
      aria-label="A Digital SAT practice test in the test-day layout: the timer, a passage and question, answer choices, and the question navigator"
      className={cn(
        "relative flex flex-col overflow-hidden rounded-[20px] bg-white text-[#1e1e1e] shadow-[0_0_0_1px_var(--border),var(--sh-md)] select-none",
        className,
      )}
      style={{ height: wide ? 500 : 600 }}
    >
      {/* top bar */}
      <div aria-hidden="true" className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center bg-[#f4f6fa] px-4">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-semibold">Section 1, Module 1: Reading and Writing</div>
          <div className="text-[12px] font-semibold">Directions ⌄</div>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[17px] leading-5 font-bold tabular-nums">{mm}:{ss}</span>
          <span className="rounded-full border border-[#9ca3af] bg-white px-2.5 text-[12px] leading-4 font-semibold">Hide</span>
        </div>
        <div className="flex justify-end text-[12px] font-semibold">
          <span className="flex flex-col items-center gap-0.5">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true"><path d="M15.5 4.5l4 4L8 20H4v-4L15.5 4.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
            Annotate
          </span>
        </div>
      </div>
      <div aria-hidden="true" className="h-0.5 shrink-0" style={{ backgroundImage: DASH }} />

      {/* split workspace */}
      <div aria-hidden="true" className={cn("flex min-h-0 flex-1", wide ? "flex-row" : "flex-col")}>
        <div className={cn("overflow-hidden px-5", wide ? "w-[46%] py-4" : "shrink-0 py-3")}>
          <p className="max-w-[62ch] font-serif text-[13px] leading-5 sm:text-[14px] sm:leading-6">{q2 ? PASSAGE_2 : PASSAGE}</p>
        </div>
        {wide ? (
          <div className="relative w-3 shrink-0">
            <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-[#d0d5dd]" />
            <span className="absolute top-1/2 left-1/2 h-9 w-4 -translate-x-1/2 -translate-y-1/2 rounded bg-[#2d3340]" />
          </div>
        ) : (
          <div className="h-px shrink-0 bg-[#d0d5dd]" />
        )}
        <div className="min-w-0 flex-1 overflow-hidden px-5 py-3">
          <div className="flex items-center justify-between bg-[#f3f4f6] pr-1" style={{ borderBottom: "1.5px dashed #9ca3af" }}>
            <div className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center bg-[#111] text-[13px] font-bold text-white tabular-nums">{f.q}</span>
              <span data-demo-id="mark" className={cn("flex items-center gap-1.5 rounded px-1.5 py-1 text-[12px] font-semibold", f.flagged && "text-[#c41e3a]")}>
                <Flag className="size-3.5" filled={f.flagged} />
                Mark for Review
              </span>
            </div>
            <span
              data-demo-id="abc"
              className={cn("rounded border px-2 py-0.5 text-[12px] font-bold line-through", f.elim ? "border-[#2f5bea] bg-[#2f5bea] text-white" : "border-[#9ca3af] bg-white")}
            >
              ABC
            </span>
          </div>
          <p className="mt-3 text-[13px] leading-5 sm:text-[14px]">{q2 ? STEM_2 : STEM}</p>
          <ul className="mt-3 space-y-2">
            {OPTIONS.map(([k, text]) => {
              const on = !q2 && f.chosen === k;
              const struck = !q2 && f.struck && k === "A";
              return (
                <li key={k} className="flex items-center gap-2">
                  <div
                    data-demo-id={`opt-${k.toLowerCase()}`}
                    className={cn(
                      "relative flex min-h-9 min-w-0 flex-1 items-center gap-2.5 rounded-lg border-[1.5px] px-2.5 py-1.5 text-[12px] leading-4 transition-colors duration-150 sm:text-[13px]",
                      on ? "border-2 border-[#2f5bea] bg-[#eef2ff]" : "border-[#4b5563]",
                      struck && "opacity-40",
                    )}
                  >
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] text-[12px] font-bold", on ? "border-[#2f5bea] bg-[#2f5bea] text-white" : "border-[#1e1e1e]")}>{k}</span>
                    <span className="min-w-0 truncate">{q2 ? ["It names why wider highways rarely stay uncongested.", "It introduces an exception to a pattern.", "It criticizes funding for public transit.", "It gives a historical example of expansion."][OPTIONS.findIndex((o) => o[0] === k)] : text}</span>
                    {struck ? <span className="absolute inset-x-[-4px] top-1/2 h-[1.5px] bg-[#1e1e1e]" /> : null}
                  </div>
                  {f.elim && !q2 ? (
                    <span data-demo-id={`elim-${k.toLowerCase()}`} className="grid w-9 shrink-0 place-items-center text-[12px] font-semibold">
                      {struck ? (
                        <span className="underline">Undo</span>
                      ) : (
                        <span className="relative grid size-5 place-items-center rounded-full border-[1.5px] border-[#525866] text-[12px] text-[#525866]">
                          {k}
                          <span className="absolute h-[1.5px] w-6 -rotate-[35deg] bg-[#1e1e1e]" />
                        </span>
                      )}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div aria-hidden="true" className="h-0.5 shrink-0" style={{ backgroundImage: DASH }} />

      {/* bottom bar */}
      <div aria-hidden="true" className="relative z-10 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center bg-[#f4f6fa] px-4">
        <span className="truncate text-[13px] font-semibold max-sm:hidden">Practice Candidate</span>
        <span className="sm:hidden" />
        <div className="flex justify-center">
          {f.nav ? (
            <div className="absolute bottom-[calc(100%+12px)] left-1/2 w-[min(330px,calc(100%-24px))] -translate-x-1/2 rounded-xl border border-[#d0d5dd] bg-white p-3.5 shadow-[0_16px_40px_rgba(0,0,0,.18)] animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]">
              <div className="mb-2 text-[12px] font-bold">Section 1, Module 1: Reading and Writing</div>
              <div className="mb-3 flex items-center justify-center gap-4 border-y border-[#d0d5dd] py-2 text-[12px]">
                <span>Current</span>
                <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border-[1.5px] border-dashed border-[#4b5563]" />Unanswered</span>
                <span className="flex items-center gap-1 text-[#c41e3a]"><Flag className="size-3" filled />For Review</span>
              </div>
              <div className="grid grid-cols-9 gap-1.5">
                {Array.from({ length: 27 }, (_, i) => {
                  const n = i + 1;
                  const done = n === 1 && f.chosen;
                  return (
                    <span
                      key={n}
                      className={cn(
                        "relative grid h-6 place-items-center rounded-[4px] text-[12px] font-bold tabular-nums",
                        done ? "border-[1.5px] border-[#2f5bea] bg-[#2f5bea] text-white" : "border-[1.5px] border-dashed border-[#4b5563] text-[#2f5bea]",
                        n === 1 && "shadow-[0_0_0_2px_#111]",
                      )}
                    >
                      {n}
                      {n === 1 && f.flagged ? <Flag className="absolute -top-1 -right-1 size-2.5 text-[#c41e3a]" filled /> : null}
                    </span>
                  );
                })}
              </div>
            </div>
          ) : null}
          <span data-demo-id="nav" className="rounded-lg bg-[#1e1e1e] px-3.5 py-2 text-[13px] font-semibold text-white tabular-nums">
            Question {f.q} of 27 ⌃
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <span className="rounded-full bg-[#2f5bea]/40 px-4 py-2 text-[13px] font-bold text-white">Back</span>
          <span data-demo-id="next" className="rounded-full bg-[#2f5bea] px-5 py-2 text-[13px] font-bold text-white">Next</span>
        </div>
      </div>

      {/* click ripple */}
      {f.ripple > 0 && !reduce ? (
        <span
          key={f.ripple}
          aria-hidden="true"
          className="calc-ripple pointer-events-none absolute z-20 size-6 rounded-full border-2 border-brand"
          style={{ left: f.rippleAt.x - 12, top: f.rippleAt.y - 12 }}
        />
      ) : null}

      {/* cursor: the wrapper glides, the arrow dips on press */}
      {!reduce ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-20"
          style={{ transform: `translate(${f.cursor.x - 3}px, ${f.cursor.y - 2}px)`, transition: "transform 650ms cubic-bezier(0.16,1,0.3,1)" }}
        >
          <svg
            viewBox="0 0 20 20"
            className="block size-5 drop-shadow-[0_1px_1px_rgba(0,0,0,.3)]"
            style={{ transform: `scale(${f.press ? 0.88 : 1})`, transformOrigin: "3px 2px", transition: "transform 120ms cubic-bezier(0.22,1,0.36,1)" }}
          >
            <path d="M3 2l12 7.5-5.2 1.2 3 5.6-2.2 1.2-3-5.7L3.6 15.5z" fill="#181614" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
        </span>
      ) : null}
    </div>
  );
}

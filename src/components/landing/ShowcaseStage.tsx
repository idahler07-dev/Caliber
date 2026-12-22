"use client";

/*
 * ShowcaseStage (overhaul pass 3.2): four real React scenes under the hero, played by a virtual
 * cursor. Each scene tags its targets with data-demo-id; every step measures the target against
 * the stage, so the cursor lands dead centre at any width. A click dips the cursor, rings out in
 * orange and fires the same state change a visitor's tap would. The first real pointer-down hands
 * control to the visitor (cursor hidden, "Interactive · Reset demo" pill). Reduced motion: no
 * autoplay, finished frames, still fully clickable. No Desmos script is loaded here: the SAT scene
 * is DOM and SVG only.
 */
import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { CollegeLogo } from "@/components/ui/data";

type Tab = "aid" | "deadlines" | "sat" | "essay";
const TABS: { id: Tab; label: string }[] = [
  { id: "aid", label: "Colleges & aid" },
  { id: "deadlines", label: "Deadlines" },
  { id: "sat", label: "SAT® + Desmos" },
  { id: "essay", label: "Essay rubric" },
];

/* ---------- scene state ---------- */

type Scene = {
  // aid
  added: string[];
  withinOnly: boolean;
  // deadlines
  openRow: string | null;
  reminder: boolean;
  // sat
  calc: boolean;
  n1: number;
  n2: number;
  pill: boolean;
  choice: string | null;
  // essay
  scored: boolean;
  part: string | null;
};

const EMPTY: Scene = { added: [], withinOnly: false, openRow: null, reminder: false, calc: false, n1: 0, n2: 0, pill: false, choice: null, scored: false, part: null };

const EQ1 = "y = 2x + 1";
const EQ2 = "y = −x + 7";

const FINAL: Record<Tab, Partial<Scene>> = {
  aid: { added: ["amherst", "bowdoin"], withinOnly: true },
  deadlines: { openRow: "brown", reminder: true },
  sat: { calc: true, n1: EQ1.length, n2: EQ2.length, pill: true, choice: "C" },
  essay: { scored: true, part: "reflection" },
};

type Step =
  | { click: string; set: (s: Scene) => Partial<Scene>; wait?: number }
  | { type: "n1" | "n2"; text: string; wait?: number }
  | { pause: number };

const SCRIPTS: Record<Tab, Step[]> = {
  aid: [
    { click: "add-amherst", set: (s) => ({ added: [...s.added, "amherst"] }) },
    { click: "add-bowdoin", set: (s) => ({ added: [...s.added, "bowdoin"] }) },
    { click: "within", set: () => ({ withinOnly: true }), wait: 1600 },
  ],
  deadlines: [
    { click: "row-brown", set: () => ({ openRow: "brown" }), wait: 900 },
    { click: "remind", set: () => ({ reminder: true }), wait: 1800 },
  ],
  sat: [
    { click: "calc-btn", set: () => ({ calc: true }), wait: 250 },
    { type: "n1", text: EQ1 },
    { type: "n2", text: EQ2, wait: 500 },
    { click: "pt", set: () => ({ pill: true }), wait: 500 },
    { click: "opt-C", set: () => ({ choice: "C" }), wait: 1800 },
  ],
  essay: [
    { click: "score", set: () => ({ scored: true }), wait: 900 },
    { click: "part-reflection", set: () => ({ part: "reflection" }), wait: 2000 },
  ],
};

/* ---------- stage ---------- */

export function ShowcaseStage({ className }: { className?: string }) {
  const stage = React.useRef<HTMLDivElement>(null);
  const [tab, setTab] = React.useState<Tab>("aid");
  const [s, setS] = React.useState<Scene>(EMPTY);
  const [playing, setPlaying] = React.useState(true);
  const [human, setHuman] = React.useState(false);
  const [reduce, setReduce] = React.useState(false);
  const [step, setStep] = React.useState(0);
  const [cursor, setCursor] = React.useState({ x: 40, y: 300, shown: false, press: false });
  const [ripple, setRipple] = React.useState({ n: 0, x: 0, y: 0 });
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    if (mq.matches) setS({ ...EMPTY, ...FINAL.aid });
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const auto = playing && !human && !reduce && visible;

  // the script runner: one scene at a time, cancelled by any change of tab/mode
  React.useEffect(() => {
    if (!auto) {
      setCursor((c) => ({ ...c, shown: false }));
      return;
    }
    const el = stage.current;
    if (!el) return;
    let dead = false;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
    const target = (id: string) => {
      const t = el.querySelector<Element>(`[data-demo-id="${id}"]`);
      if (!t) return null;
      const a = t.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
    };
    (async () => {
      setS(EMPTY);
      setStep(0);
      setCursor({ x: el.clientWidth * 0.5, y: el.clientHeight - 28, shown: true, press: false });
      await sleep(700);
      const script = SCRIPTS[tab];
      for (let i = 0; i < script.length && !dead; i++) {
        const st = script[i];
        setStep(i + 1);
        if ("pause" in st) {
          await sleep(st.pause);
        } else if ("type" in st) {
          for (let k = 1; k <= st.text.length && !dead; k++) {
            setS((p) => ({ ...p, [st.type]: k }));
            await sleep(55);
          }
          await sleep(st.wait ?? 250);
        } else {
          const p = target(st.click);
          if (!p) continue;
          setCursor((c) => ({ ...c, ...p, shown: true }));
          await sleep(700);
          if (dead) return;
          setCursor((c) => ({ ...c, press: true }));
          setRipple((r) => ({ n: r.n + 1, ...p }));
          await sleep(120);
          setCursor((c) => ({ ...c, press: false }));
          setS((prev) => ({ ...prev, ...st.set(prev) }));
          await sleep(st.wait ?? 650);
        }
      }
      if (dead) return;
      await sleep(1400);
      if (dead) return;
      const next = TABS[(TABS.findIndex((t) => t.id === tab) + 1) % TABS.length].id;
      setTab(next);
    })();
    return () => {
      dead = true;
    };
  }, [auto, tab]);

  function takeOver() {
    if (human) return;
    setHuman(true);
    setCursor((c) => ({ ...c, shown: false }));
  }
  function reset() {
    setHuman(false);
    setPlaying(true);
    setS(reduce ? { ...EMPTY, ...FINAL[tab] } : EMPTY);
  }
  function pick(t: Tab) {
    setTab(t);
    setS(reduce || human || !playing ? { ...EMPTY, ...(reduce ? FINAL[t] : {}) } : EMPTY);
  }
  const set = (patch: Partial<Scene>) => setS((p) => ({ ...p, ...patch }));
  const steps = SCRIPTS[tab].length;

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {/* tabs with a sliding indicator */}
      <div role="tablist" aria-label="Product demo" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:justify-center sm:px-0">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls="showcase-panel"
            onClick={() => pick(t.id)}
            className={cn(
              "relative h-9 shrink-0 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors",
              tab === t.id ? "text-white" : "text-ink-2 hover:text-ink",
            )}
          >
            {tab === t.id ? (
              <motion.span layoutId="showcase-tab" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: reduce ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }} />
            ) : null}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      <div
        ref={stage}
        id="showcase-panel"
        role="tabpanel"
        aria-label={TABS.find((t) => t.id === tab)?.label}
        onPointerDown={takeOver}
        className="relative h-[420px] overflow-hidden rounded-[16px] border border-line bg-surface select-none sm:h-[380px]"
      >
        {/* chrome: dots, play/pause or the takeover pill */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-2">
          {human ? (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={reset}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-[12px] font-medium text-ink-2 hover:text-ink"
            >
              Interactive · Reset demo
            </button>
          ) : reduce ? null : (
            <button
              type="button"
              aria-label={playing ? "Pause demo" : "Play demo"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setPlaying((p) => !p)}
              className="hitbox-44 grid size-7 place-items-center rounded-full border border-line bg-surface text-ink-2 hover:text-ink"
            >
              <svg viewBox="0 0 16 16" className="size-3" aria-hidden="true">
                {playing ? <path fill="currentColor" d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path fill="currentColor" d="M5 3l8 5-8 5z" />}
              </svg>
            </button>
          )}
        </div>
        <div aria-hidden="true" className={cn("absolute top-[22px] left-4 z-30 flex gap-1 transition-opacity", !auto && "opacity-0")}>
          {Array.from({ length: steps }, (_, i) => (
            <span key={i} className={cn("h-1 w-4 rounded-full transition-colors", i < step && auto ? "bg-ink" : "bg-line")} />
          ))}
        </div>

        <div className="h-full pt-12">
          {tab === "aid" ? <AidScene s={s} set={set} /> : null}
          {tab === "deadlines" ? <DeadlineScene s={s} set={set} /> : null}
          {tab === "sat" ? <SatScene s={s} set={set} /> : null}
          {tab === "essay" ? <EssayScene s={s} set={set} /> : null}
        </div>

        {/* virtual cursor + ripple (never takes pointer events) */}
        <span
          key={ripple.n}
          aria-hidden="true"
          className={cn("pointer-events-none absolute z-40 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent-brand", ripple.n ? "animate-[demo-ripple_520ms_cubic-bezier(.16,1,.3,1)_forwards]" : "opacity-0")}
          style={{ left: ripple.x, top: ripple.y }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-50"
          style={{
            transform: `translate(${cursor.x - 3}px, ${cursor.y - 2}px) scale(${cursor.press ? 0.88 : 1})`,
            transition: "transform 650ms cubic-bezier(.16,1,.3,1), opacity 200ms",
            opacity: cursor.shown ? 1 : 0,
          }}
        >
          <svg width="20" height="22" viewBox="0 0 20 22">
            <path d="M2 1.5v16.2l4.3-4.1 2.9 6.6 2.9-1.3-2.9-6.4h6.2z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}

/* ---------- scenes ---------- */

type SceneProps = { s: Scene; set: (p: Partial<Scene>) => void };

const AID_ROWS = [
  { id: "amherst", name: "Amherst College", place: "Amherst, MA", coa: 90670, aid: 73000 },
  { id: "bowdoin", name: "Bowdoin College", place: "Brunswick, ME", coa: 88820, aid: 69000 },
  { id: "uchicago", name: "University of Chicago", place: "Chicago, IL", coa: 94971, aid: 64000 },
];
const BUDGET = 20000;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function AidScene({ s, set }: SceneProps) {
  const rows = AID_ROWS.filter((r) => !s.withinOnly || r.coa - r.aid <= BUDGET);
  return (
    <div className="flex h-full flex-col px-4 pb-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 pb-3">
        <span className="num rounded-full border border-line px-2.5 py-1 text-[12px] text-ink-2">Budget {usd(BUDGET)} / yr</span>
        <button
          type="button"
          data-demo-id="within"
          aria-pressed={s.withinOnly}
          onClick={() => set({ withinOnly: !s.withinOnly })}
          className={cn("rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors", s.withinOnly ? "border-ink bg-ink text-white" : "border-line text-ink")}
        >
          Within budget
        </button>
      </div>
      <ul className="divide-y divide-line overflow-hidden rounded-[12px] border border-line">
        {rows.map((r) => {
          const pay = r.coa - r.aid;
          const ok = pay <= BUDGET;
          const on = s.added.includes(r.id);
          return (
            <motion.li layout key={r.id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
              <CollegeLogo name={r.name} size={36} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink">{r.name}</span>
                <span className="num block text-[12px] text-muted-foreground">
                  {r.place} · {usd(r.coa)} COA
                </span>
              </span>
              <span className="text-right">
                <span className={cn("num block text-sm font-semibold", ok ? "text-pass" : "text-accent-brand-hover")}>{usd(pay)}</span>
                <span className="block text-[12px] text-muted-foreground">est. you pay</span>
              </span>
              <button
                type="button"
                data-demo-id={`add-${r.id}`}
                aria-label={on ? `${r.name} added` : `Add ${r.name}`}
                aria-pressed={on}
                onClick={() => set({ added: on ? s.added.filter((x) => x !== r.id) : [...s.added, r.id] })}
                className={cn("grid size-8 shrink-0 place-items-center rounded-[8px] border text-sm transition-colors", on ? "border-ink bg-ink text-white" : "border-line text-ink")}
              >
                {on ? "✓" : "+"}
              </button>
            </motion.li>
          );
        })}
      </ul>
      <p className="mt-auto pt-3 text-[12px] text-muted-foreground">Cost of attendance minus average international award. Sample figures.</p>
    </div>
  );
}

const DEADLINES = [
  { id: "brown", college: "Brown University", round: "Early Decision", local: "Nov 2, 09:59", official: "Nov 1, 23:59 EST" },
  { id: "uchicago", college: "University of Chicago", round: "Early Action", local: "Nov 2, 09:59", official: "Nov 1, 23:59 EST" },
  { id: "amherst", college: "Amherst College", round: "Regular Decision", local: "Jan 6, 09:59", official: "Jan 5, 23:59 EST" },
];

function DeadlineScene({ s, set }: SceneProps) {
  return (
    <div className="flex h-full flex-col px-4 pb-4 sm:px-6">
      <div className="pb-3 text-[12px] text-muted-foreground">Your time zone · Tashkent (UTC+5)</div>
      <ul className="divide-y divide-line overflow-hidden rounded-[12px] border border-line">
        {DEADLINES.map((d) => {
          const open = s.openRow === d.id;
          return (
            <li key={d.id}>
              <button
                type="button"
                data-demo-id={`row-${d.id}`}
                aria-expanded={open}
                onClick={() => set({ openRow: open ? null : d.id })}
                className="flex w-full items-center gap-3 px-3 py-3 text-left sm:px-4"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-ink">{d.college}</span>
                  <span className="block text-[12px] text-muted-foreground">{d.round}</span>
                </span>
                <span className="text-right">
                  <span className="num block text-sm font-semibold text-ink">{d.local} UZT</span>
                  <span className="num block text-[12px] text-muted-foreground">Official: {d.official}</span>
                </span>
              </button>
              {open ? (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-2 bg-subtle px-3 py-3 sm:px-4">
                  <span className="text-[13px] text-ink-2">Binding. One ED application only.</span>
                  <button
                    type="button"
                    data-demo-id="remind"
                    aria-pressed={s.reminder}
                    onClick={() => set({ reminder: !s.reminder })}
                    className={cn("rounded-[8px] border px-3 py-1.5 text-[13px] font-medium", s.reminder ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink")}
                  >
                    {s.reminder ? "Reminder set · 7 days before" : "Remind me"}
                  </button>
                </motion.div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* graph space: 14px a unit, origin at (28,126) in a 160 × 140 box */
const P = (x: number, y: number) => [28 + 14 * x, 126 - 14 * y] as const;
const L1 = [P(-1, -1), P(4.5, 10)] as const;
const L2 = [P(-1, 8), P(8.5, -1.5)] as const;
const HIT = P(2, 5);

function SatScene({ s, set }: SceneProps) {
  const d1 = s.n1 >= EQ1.length;
  const d2 = s.n2 >= EQ2.length;
  return (
    <div className="relative flex h-full flex-col px-4 pb-4 sm:px-6">
      <div className="flex items-center justify-between border-b border-line pb-2">
        <span className="text-[12px] font-medium text-ink-2">Math · Module 1 · Question 7</span>
        <button
          type="button"
          data-demo-id="calc-btn"
          onClick={() => set({ calc: !s.calc })}
          className={cn("rounded-[6px] border px-2 py-1 text-[12px] font-medium", s.calc ? "border-ink bg-ink text-white" : "border-line text-ink")}
        >
          Calculator
        </button>
      </div>
      <div className={cn("grid flex-1 gap-4 pt-3", s.calc && "sm:grid-cols-[1fr_1.1fr]")}>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink">
            What is the value of <i>x</i> + <i>y</i> for the system <span className="num whitespace-nowrap">y = 2x + 1</span> and{" "}
            <span className="num whitespace-nowrap">y = −x + 7</span>?
          </p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-1">
            {(["A", "B", "C", "D"] as const).map((k, i) => {
              const on = s.choice === k;
              return (
                <li key={k}>
                  <button
                    type="button"
                    data-demo-id={`opt-${k}`}
                    aria-pressed={on}
                    onClick={() => set({ choice: k })}
                    className={cn("flex w-full items-center gap-2 rounded-[8px] border px-2.5 py-1.5 text-left text-sm", on ? "border-ink bg-subtle" : "border-line")}
                  >
                    <span className={cn("grid size-5 place-items-center rounded-full border text-[11px] font-semibold", on ? "border-ink bg-ink text-white" : "border-ink-muted text-ink")}>{k}</span>
                    <span className="num">{["5", "6", "7", "9"][i]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        {s.calc ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-4 bottom-4 flex h-[190px] overflow-hidden rounded-[8px] border border-line bg-surface sm:static sm:h-auto"
          >
            <div className="flex w-[42%] flex-col border-r border-line">
              <div className="flex h-6 items-center bg-[#1F242D] px-2 text-[11px] font-medium text-white">Graphing</div>
              {[
                [EQ1, s.n1, "#c93700"],
                [EQ2, s.n2, "#1F242D"],
              ].map(([eq, n, c], i) => (
                <div key={i} className="flex items-center gap-1.5 border-b border-line px-2 py-1.5">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: c as string }} />
                  <span className="num truncate text-[12px] text-ink">{(eq as string).slice(0, n as number)}</span>
                </div>
              ))}
            </div>
            <svg viewBox="0 0 160 140" className="h-full flex-1" role="img" aria-label="Both lines cross at (2, 5)">
              {Array.from({ length: 11 }, (_, i) => (
                <g key={i} stroke="#dce2eb" strokeWidth="0.6">
                  <line x1={28 + 14 * (i - 2)} y1="0" x2={28 + 14 * (i - 2)} y2="140" />
                  <line x1="0" y1={126 - 14 * (i - 1)} x2="160" y2={126 - 14 * (i - 1)} />
                </g>
              ))}
              <line x1="28" y1="0" x2="28" y2="140" stroke="#788597" strokeWidth="0.8" />
              <line x1="0" y1="126" x2="160" y2="126" stroke="#788597" strokeWidth="0.8" />
              {(
                [
                  [L1, d1, "#c93700"],
                  [L2, d2, "#1F242D"],
                ] as const
              ).map(([[a, b], on, c], i) => (
                <line
                  key={i}
                  x1={a[0]}
                  y1={a[1]}
                  x2={b[0]}
                  y2={b[1]}
                  stroke={c}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={on ? 0 : 1}
                  style={{ transition: "stroke-dashoffset 600ms cubic-bezier(.16,1,.3,1)" }}
                />
              ))}
              <circle
                data-demo-id="pt"
                cx={HIT[0]}
                cy={HIT[1]}
                r="3.4"
                fill={d2 ? "#111" : "transparent"}
                stroke="#fff"
                strokeWidth="1.2"
                style={{ cursor: "pointer" }}
                onClick={() => set({ pill: true })}
              />
              {s.pill ? (
                <g>
                  <rect x={HIT[0] + 6} y={HIT[1] - 18} width="30" height="13" rx="3" fill="#111" />
                  <text x={HIT[0] + 21} y={HIT[1] - 9} textAnchor="middle" fontSize="8" fill="#fff" fontFamily="inherit">
                    (2, 5)
                  </text>
                </g>
              ) : null}
            </svg>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}

const PARTS = [
  { id: "structure", label: "Structure", score: 21 },
  { id: "voice", label: "Voice", score: 20 },
  { id: "reflection", label: "Reflection", score: 15 },
  { id: "detail", label: "Specific detail", score: 22 },
];

function EssayScene({ s, set }: SceneProps) {
  const total = PARTS.reduce((n, p) => n + p.score, 0);
  return (
    <div className="grid h-full gap-4 px-4 pb-4 sm:grid-cols-[1.2fr_1fr] sm:px-6">
      <div className="hidden flex-col gap-2 overflow-hidden rounded-[12px] border border-line p-4 sm:flex">
        <span className="text-[12px] text-muted-foreground">Common App · Prompt 5 · 612 / 650 words</span>
        <p className="text-sm leading-6 text-ink-2">
          My grandmother kept every receipt in a biscuit tin. The summer I turned fifteen, I started counting them with her, and I learned why she counted each one twice…
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <span className="text-sm font-medium text-ink">Rubric score</span>
          <span className="num text-[28px] font-semibold tracking-[-.02em] text-ink">
            {s.scored ? total : "—"}
            <span className="text-sm font-normal text-muted-foreground"> / 100</span>
          </span>
        </div>
        <ul className="flex flex-col gap-1">
          {PARTS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                data-demo-id={`part-${p.id}`}
                onClick={() => set({ part: p.id })}
                className={cn("flex w-full flex-col gap-1 rounded-[8px] px-2 py-1.5 text-left", s.part === p.id && "bg-subtle")}
              >
                <span className="flex justify-between text-[13px]">
                  <span className="text-ink">{p.label}</span>
                  <span className="num text-ink-2">{s.scored ? `${p.score} / 25` : "— / 25"}</span>
                </span>
                <span className="h-1 overflow-hidden rounded-full bg-line">
                  <span className="block h-full origin-left rounded-full bg-ink transition-transform duration-500" style={{ transform: `scaleX(${s.scored ? p.score / 25 : 0})` }} />
                </span>
              </button>
            </li>
          ))}
        </ul>
        {s.part === "reflection" && s.scored ? (
          <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-[8px] border border-line px-3 py-2 text-[13px] text-ink-2">
            What did counting the receipts change in how you see money now?
          </motion.p>
        ) : (
          <button
            type="button"
            data-demo-id="score"
            onClick={() => set({ scored: true })}
            className="press mt-auto rounded-[8px] bg-ink px-3 py-2 text-sm font-medium text-white"
          >
            Score draft
          </button>
        )}
      </div>
    </div>
  );
}

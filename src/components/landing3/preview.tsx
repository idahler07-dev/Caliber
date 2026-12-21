"use client";
import * as React from "react";
import { AnimatePresence, animate, motion, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { Cal } from "@/components/ui/cal";
import { CaliberLogo } from "@/components/ui/logo";
import { Logo } from "@/components/ui/kit";
import { Calendar, Compass, Home, PenNib, Pencil, Wallet, BookOpenText, TrendUp, Clipboard } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { EASE, useReducedMotion, useTyped } from "./motion";

/* ---------- timeline ---------- */

const SCENES = [
  { id: "list", beats: 6 },
  { id: "essay", beats: 7 },
  { id: "sat", beats: 8 },
] as const;
const TOTAL = SCENES.reduce((n, s) => n + s.beats, 0);
type SceneId = (typeof SCENES)[number]["id"];
function locate(beat: number): { scene: SceneId; b: number } {
  let n = beat;
  for (const s of SCENES) {
    if (n < s.beats) return { scene: s.id, b: n };
    n -= s.beats;
  }
  return { scene: "essay", b: 6 };
}

const fade = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0 }, transition: { duration: 0.3, ease: EASE } };

/* ---------- colour links: a chip in Cal's panel and the text it points at share one colour ---------- */
const TONE = {
  key: "bg-[#fff0b3]",
  evidence: "bg-[#dcebff]",
  brand: "bg-brand-tint",
} as const;
type Tone = keyof typeof TONE;

/* ---------- atoms ---------- */
function Ring({ value, size = 40 }: { value: number; size?: number }) {
  const r = (size - 5) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line-subtle)" strokeWidth="3.5" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value / 100) }}
          transition={{ duration: 0.9, ease: EASE }}
        />
      </svg>
      <span className="num relative text-[12px] leading-none font-medium text-ink">{value}</span>
    </span>
  );
}

function Chip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "accent" }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1 rounded-md px-2 text-[12px] font-medium", tone === "accent" ? "bg-win-tint text-win-ink" : "bg-surface-2 text-ink-2")}>{children}</span>
  );
}

/* ---------- the colleges ---------- */
const ROWS = [
  { name: "Rice University", city: "Houston, TX", logo: "/college-logos/rice-university.png", band: "Reach", fit: 58, cost: "$29k" },
  { name: "Boston University", city: "Boston, MA", logo: "/college-logos/boston-university.png", band: "Reach", fit: 64, cost: "$41k" },
  { name: "Purdue University", city: "West Lafayette, IN", logo: "/college-logos/purdue-university-main-campus.png", band: "Likely", fit: 88, cost: "$34k" },
];
const MICHIGAN = { name: "University of Michigan", city: "Ann Arbor, MI", logo: "/college-logos/university-of-michigan-ann-arbor.png", band: "Target", fit: 72, cost: "$31k" };

type Reg = (key: string) => (el: HTMLElement | null) => void;

function CollegeRow({ c, lit, compact }: { c: typeof MICHIGAN; lit?: boolean; compact?: boolean }) {
  return (
    <motion.div
      layout
      transition={{ duration: 0.3, ease: EASE }}
      className={cn("flex items-center gap-3 border-b border-line-subtle px-4 last:border-b-0", compact ? "h-[60px]" : "h-[64px]", lit && "bg-win-tint/60")}
    >
      <Logo name={c.name} src={c.logo} size={32} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] leading-5 font-medium text-ink">{c.name}</p>
        <p className="truncate text-[12px] leading-4 text-ink-muted">{c.city}</p>
      </div>
      {compact ? null : (
        <div className="w-[72px] text-right">
          <p className="num text-[14px] leading-5 font-medium text-ink">{c.cost}</p>
          <p className="text-[11px] leading-4 text-ink-muted">after aid</p>
        </div>
      )}
      <span className="flex w-[64px] justify-end"><BandChip band={c.band} /></span>
      <Ring value={c.fit} size={compact ? 34 : 38} />
    </motion.div>
  );
}

function SceneList({ b, reg, compact }: { b: number; reg: Reg; compact?: boolean }) {
  const added = b >= 2;
  const spot = b >= 3;
  const rows = added ? [ROWS[0]!, ROWS[1]!, MICHIGAN, ROWS[2]!] : ROWS;
  const counts = { Reach: 2, Target: added ? 1 : 0, Likely: 1 };
  return (
    <div className="relative">
      <p className="text-[22px] leading-7 font-medium tracking-[-0.02em] text-ink">My list</p>
      <p className="mt-1 text-[13px] text-ink-muted">{added ? "4 colleges across 3 categories" : "3 colleges, no target yet"}</p>
      <div className="mt-5 grid grid-cols-3 overflow-hidden rounded-xl border border-line">
        {(["Reach", "Target", "Likely"] as const).map((k, i) => (
          <div key={k} className={cn("px-4 py-3", i > 0 && "border-l border-line-subtle")}>
            <p className="text-[12px] text-ink-muted">{k}</p>
            <motion.p key={`${k}${counts[k]}`} initial={{ opacity: 0.2, y: 4 }} animate={{ opacity: 1, y: 0 }} className="num text-[22px] leading-7 font-medium text-ink">
              {counts[k]}
            </motion.p>
          </div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
        <AnimatePresence initial={false}>
          {rows.map((c) => (
            <motion.div key={c.name} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.4, ease: EASE }}>
              <CollegeRow c={c} compact={compact} lit={spot && c === MICHIGAN} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {/* the suggestion, clicked in beat 2 */}
      <AnimatePresence>
        {!added ? (
          <motion.div
            {...fade}
            className={cn(
              "rounded-xl border border-line bg-surface p-4",
              compact ? "mt-3" : "absolute top-[88px] left-[600px] w-[300px]",
            )}
          >
            <p className="text-[12px] text-ink-muted">Suggested for you</p>
            <div className="mt-2 flex items-center gap-3">
              <Logo name={MICHIGAN.name} src={MICHIGAN.logo} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-ink">{MICHIGAN.name}</p>
                <p className="text-[12px] text-ink-muted">Target · 72% fit</p>
              </div>
              <span ref={reg("add")} className={cn("inline-flex h-8 items-center rounded-full px-3.5 text-[13px] font-medium text-on-night transition-colors", b === 1 ? "bg-action-press" : "bg-action")}>
                Add
              </span>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ---------- the essay ---------- */
const S1 = "The first thing I fixed was not the robot but the way our team argued about it.";
const S2 = " We stopped voting and started testing, and I learned to listen before I defend an idea.";
function SceneEssay({ b, reg, compact }: { b: number; reg: Reg; compact?: boolean }) {
  const typed = useTyped(S1 + S2, b >= 0, 22);
  const done = typed.length >= (S1 + S2).length || b >= 2;
  const t1 = done ? S1 : typed.slice(0, S1.length);
  const t2 = done ? S2 : typed.slice(S1.length);
  const words = (done ? S1 + S2 : typed).trim().split(/\s+/).filter(Boolean).length;
  const spot1 = b >= 4;
  const spot2 = b >= 5;
  return (
    <div>
      <p className="text-[22px] leading-7 font-medium tracking-[-0.02em] text-ink">Personal statement</p>
      <p className="mt-1 text-[13px] text-ink-muted">Common App · up to 650 words</p>
      <div className={cn("mt-5 flex flex-col rounded-xl border border-line bg-surface", compact ? "min-h-[200px]" : "h-[360px]")}>
        <div className="flex h-10 items-center gap-4 border-b border-line-subtle px-4 text-[12px] text-ink-muted">
          <span className="font-semibold text-ink">B</span>
          <span className="italic">I</span>
          <span className="underline">U</span>
          <span className="ml-auto">Draft 3</span>
        </div>
        <p className="flex-1 px-5 py-4 font-passage text-[16px] leading-[28px] text-ink">
          <span className={cn("rounded-[3px] transition-colors duration-300", spot1 && TONE.key)}>
            {t1}
            {spot1 ? <NoteDot n={1} /> : null}
          </span>
          <span className={cn("rounded-[3px] transition-colors duration-300", spot2 && TONE.evidence)}>
            {t2}
            {spot2 ? <NoteDot n={2} /> : null}
          </span>
          {!done ? <span className="ml-px inline-block h-[18px] w-px translate-y-[3px] animate-pulse bg-ink" /> : null}
        </p>
        <div className="flex h-14 items-center justify-between border-t border-line-subtle px-4">
          <span className="num text-[12px] text-ink-muted">{words} of 650 words</span>
          <span ref={reg("feedback")} className={cn("inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium text-on-night transition-colors", b === 3 ? "bg-action-press" : "bg-action")}>
            Get feedback
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- the SAT question (a Reading and Writing item, the densest screen; opens the preview) ---------- */
const CHOICES = [
  ["A", "She doubts that bees prefer native plants."],
  ["B", "Park size may also explain the result."],
  ["C", "Lawn grass harms bee species."],
  ["D", "Other cities need to be studied."],
] as const;
function Mark({ kind }: { kind: "x" | "check" }) {
  return (
    <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "x" ? <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /> : <path d="M3.5 8.5l3 3 6-7" />}
    </svg>
  );
}
/* right and wrong, shared with Cal's panel so both read as one system */
const OK = { line: "border-[#2f9e5b]", fill: "bg-[#ebf7ef]", dot: "bg-[#2f9e5b]" };
const NO = { line: "border-[#e5484d]", fill: "bg-[#fdeded]", dot: "bg-[#e5484d]", text: "text-[#b42318]" };
/* the note number inside a text, matched to Cal's note: a small dark disc that sits on the line */
export function NoteDot({ n }: { n: number }) {
  return (
    <span className="relative -top-px ml-1 inline-grid size-[18px] place-items-center rounded-full bg-ink align-middle font-sans text-[10px] leading-none font-semibold text-on-night">{n}</span>
  );
}
function SceneSat({ b, reg, clock, stacked }: { b: number; reg: Reg; clock: string; stacked?: boolean }) {
  const wrong = (l: string) => (l === "A" && b >= 3) || (l === "C" && b >= 4);
  const picked = b >= 6;
  return (
    <div className={stacked ? "w-full" : "w-[600px]"}>
      <div className="flex h-12 items-center justify-between border-b border-line-subtle">
        <span className="text-[15px] font-medium text-ink">Question 7</span>
        <span className="num text-[15px] font-semibold text-ink">{clock}</span>
      </div>
      <div className={stacked ? "flex flex-col" : "flex"}>
        <div className={stacked ? "border-b border-line-subtle py-5" : "w-[284px] shrink-0 border-r border-line-subtle py-6 pr-6"}>
          <p className="font-passage text-[16px] leading-[28px] text-ink">
            In 2019, ecologist Mara Ellis studied 40 city parks. Parks planted with more native flowers drew far more bee species than parks covered mostly in lawn grass. Ellis notes,{" "}
            <span className={cn("rounded-[3px] transition-colors duration-300", b >= 1 && TONE.key)}>however, that park size also varied widely</span>, and{" "}
            <span className={cn("rounded-[3px] transition-colors duration-300", b >= 2 && TONE.evidence)}>larger parks tended to have more native flowers</span>.
          </p>
        </div>
        <div className={stacked ? "pt-5" : "min-w-0 flex-1 py-6 pl-6"}>
          <p className="font-passage text-[16px] leading-[26px] text-ink">Which choice best describes how Ellis qualifies her finding?</p>
          <div className="mt-5 flex flex-col gap-2.5">
            {CHOICES.map(([l, v]) => {
              const x = wrong(l);
              const on = picked && l === "B";
              return (
                <span
                  key={l}
                  ref={l === "B" ? reg("choiceB") : undefined}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-2.5 transition-colors duration-300",
                    on ? cn(OK.line, OK.fill) : x ? cn(NO.line, NO.fill) : "border-line-strong bg-surface",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full text-[12px] leading-none font-semibold",
                      on ? cn(OK.dot, "text-white") : x ? cn(NO.dot, "text-white") : "border-[1.5px] border-ink-2 text-ink",
                    )}
                  >
                    {on ? <Mark kind="check" /> : x ? <Mark kind="x" /> : l}
                  </span>
                  <span className={cn("font-passage text-[15px] leading-[22px]", x ? NO.text : "text-ink")}>{v}</span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Cal's panel ---------- */
type CalStep = { kind: "mark"; tone: Tone; text: string; note: string } | { kind: "wrong"; l: string; text: string } | { kind: "ask"; text: string } | { kind: "rail"; text: string; chip?: string } | { kind: "say"; text: string } | { kind: "note"; n: number; tone: Tone; text: string } | { kind: "cross"; l: string; text: string };
function calSteps(scene: SceneId, b: number): { open: boolean; steps: CalStep[]; thinking: boolean } {
  if (scene === "list") {
    if (b < 3) return { open: false, steps: [], thinking: false };
    const s: CalStep[] = [
      { kind: "ask", text: "Is my list balanced now?" },
      { kind: "rail", text: "Read your profile", chip: "GPA 3.8 · SAT 1450" },
    ];
    if (b >= 4) s.push({ kind: "rail", text: "Checked Michigan", chip: "$31k after aid" }, { kind: "say", text: "Yes. Two reach, one target, one likely. Add one more target to be safe." });
    return { open: true, steps: s, thinking: b < 4 };
  }
  if (scene === "essay") {
    if (b < 3) return { open: false, steps: [], thinking: false };
    const s: CalStep[] = [{ kind: "rail", text: "Read your draft", chip: "Personal statement" }];
    if (b >= 4) s.push({ kind: "note", n: 1, tone: "key", text: "Strong opening. Name the argument in one detail." });
    if (b >= 5) s.push({ kind: "note", n: 2, tone: "evidence", text: "Show one test that changed your mind, not the lesson." });
    return { open: true, steps: s, thinking: b < 4 };
  }
  const s: CalStep[] = [{ kind: "ask", text: "Can you guide me without giving the answer?" }];
  if (b >= 1) s.push({ kind: "say", text: "Find the word that limits her claim." }, { kind: "mark", tone: "key", text: "“however”", note: "This is where Ellis holds back." });
  if (b >= 2) s.push({ kind: "mark", tone: "evidence", text: "the other factor", note: "Bigger parks had more flowers too." });
  if (b >= 3) s.push({ kind: "wrong", l: "A", text: "Ellis never doubts the bees." });
  if (b >= 4) s.push({ kind: "wrong", l: "C", text: "Nothing says grass harms bees." });
  return { open: true, steps: s, thinking: b < 1 };
}

function CalPanel({ scene, b, compact }: { scene: SceneId; b: number; compact?: boolean }) {
  const { open, steps, thinking } = calSteps(scene, b);
  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          key={scene}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6, transition: { duration: 0.2 } }}
          transition={{ duration: 0.4, ease: EASE }}
          className={cn("flex flex-col rounded-2xl bg-surface shadow-float", compact ? "absolute inset-0 p-4" : "absolute top-0 right-0 h-[500px] w-[340px] p-5")}
          aria-hidden="true"
        >
          <div className="flex items-center gap-2 border-b border-line-subtle pb-3">
            <Cal size={22} mood={thinking ? "thinking" : "calm"} />
            <span className="text-[13px] font-medium text-ink">Ask Cal</span>
          </div>
          <div className="mt-4 flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
            <AnimatePresence initial={false}>
              {steps.map((s, i) => (
                <motion.div key={`${scene}${i}`} {...fade}>
                  {s.kind === "ask" ? (
                    <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-surface-2 px-3.5 py-2 text-[13px] leading-5 text-ink">{s.text}</p>
                  ) : s.kind === "rail" ? (
                    <div className="border-l-2 border-line pl-3">
                      <p className="text-[12px] text-ink-muted">{s.text}</p>
                      {s.chip ? (
                        <span className="mt-1 inline-flex">
                          <Chip>{s.chip}</Chip>
                        </span>
                      ) : null}
                    </div>
                  ) : s.kind === "mark" ? (
                    <div>
                      <span className={cn("inline-flex rounded-md px-2 py-0.5 text-[13px] font-medium text-ink", TONE[s.tone])}>{s.text}</span>
                      <p className="mt-1 text-[12px] leading-[18px] text-ink-muted">{s.note}</p>
                    </div>
                  ) : s.kind === "wrong" ? (
                    <div className={cn("flex items-start gap-2.5 rounded-xl border p-3", NO.line, NO.fill)}>
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-[11px] leading-none font-semibold text-white", NO.dot)}>{s.l}</span>
                      <p className={cn("text-[13px] leading-5", NO.text)}>{s.text}</p>
                    </div>
                  ) : s.kind === "say" ? (
                    <p className="text-[13px] leading-5 text-ink">{s.text}</p>
                  ) : s.kind === "note" ? (
                    <div className="flex gap-2.5 rounded-xl border border-line-subtle p-3">
                      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-ink", TONE[s.tone])}>{s.n}</span>
                      <p className="text-[13px] leading-5 text-ink">{s.text}</p>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5 rounded-xl border border-line-subtle p-3">
                      <span className="relative grid size-5 shrink-0 place-items-center rounded-full border border-ink text-[11px] text-ink">
                        {s.l}
                        <span className="absolute h-px w-6 bg-ink" />
                      </span>
                      <p className="text-[13px] leading-5 text-ink">{s.text}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {thinking ? (
              <div className="flex items-center gap-2.5">
                <Cal size={28} loading />
                <span className="text-[12px] text-ink-muted">{scene === "list" ? "Reading your list…" : scene === "essay" ? "Reading your draft…" : "Reading the question…"}</span>
              </div>
            ) : null}
          </div>
          <div className="flex h-11 shrink-0 items-center justify-between rounded-xl bg-surface-2 px-3.5 text-[13px] text-ink-muted">
            Ask anything
            <span className="grid size-7 place-items-center rounded-full bg-action text-on-night">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            </span>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- sidebar ---------- */
const NAV_COLLEGES = [
  { icon: Home, label: "Home" },
  { icon: Compass, label: "My list", scene: "list" },
  { icon: PenNib, label: "Essays", scene: "essay" },
  { icon: Calendar, label: "Deadlines" },
  { icon: Wallet, label: "Money" },
];
const NAV_SAT = [
  { icon: Pencil, label: "Practice", scene: "sat" },
  { icon: BookOpenText, label: "Question bank" },
  { icon: Clipboard, label: "Tests" },
  { icon: TrendUp, label: "Progress" },
];
function Sidebar({ scene }: { scene: SceneId }) {
  const sat = scene === "sat";
  return (
    <div className="flex w-[200px] shrink-0 flex-col border-r border-line-subtle bg-paper px-3 py-4">
      <div className="px-2">
        <CaliberLogo size={20} />
      </div>
      <div className="mt-5 grid grid-cols-2 rounded-full bg-surface-2 p-0.5 text-[12px] font-medium">
        {(["Colleges", "SAT"] as const).map((t) => {
          const on = (t === "SAT") === sat;
          return (
            <span key={t} className={cn("relative rounded-full py-1 text-center transition-colors duration-300", on ? "text-ink" : "text-ink-muted")}>
              {on ? <motion.span layoutId="preview-mode-on" className="absolute inset-0 rounded-full bg-surface shadow-xs" transition={{ type: "spring", stiffness: 380, damping: 34 }} /> : null}
              <span className="relative">{t}</span>
            </span>
          );
        })}
      </div>
      <div className="mt-4 flex flex-col gap-0.5">
        {(sat ? NAV_SAT : NAV_COLLEGES).map((n) => {
          const on = n.scene === scene;
          return (
            <span key={n.label} className={cn("relative flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors duration-300", on ? "text-ink" : "text-ink-2")}>
              {on ? <motion.span layoutId="preview-nav-on" className="absolute inset-0 -z-0 rounded-lg bg-surface-2" transition={{ type: "spring", stiffness: 380, damping: 34 }} /> : null}
              <n.icon className={cn("relative size-4", on ? "text-ink" : "text-ink-muted")} />
              <span className="relative">{n.label}</span>
            </span>
          );
        })}
      </div>
      <div className="mt-auto flex items-center gap-2 px-2">
        <span className="grid size-7 place-items-center rounded-full bg-surface-2 text-[12px] font-semibold text-ink">A</span>
        <span className="text-[13px] font-medium text-ink">Alex</span>
      </div>
    </div>
  );
}

/* ---------- cursor ---------- */
function Cursor({ to, pressed }: { to: { x: number; y: number } | null; pressed: boolean }) {
  return (
    <motion.div
      className="pointer-events-none absolute top-0 left-0 z-20"
      initial={false}
      animate={to ? { x: to.x, y: to.y, opacity: 1, scale: pressed ? 0.88 : 1 } : { opacity: 0 }}
      transition={{ x: { duration: 0.7, ease: [0.45, 0, 0.2, 1] }, y: { duration: 0.7, ease: [0.45, 0, 0.2, 1] }, scale: { duration: 0.12 }, opacity: { duration: 0.25 } }}
      aria-hidden="true"
    >
      <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-[0_4px_10px_rgba(17,17,17,0.25)]">
        <path d="M2 1.5v16.2l4.3-4.1 3 6.6 3-1.4-3-6.4 6.2-.3L2 1.5Z" fill="var(--ink)" stroke="var(--surface)" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}


/* ---------- result cards: one real product card per chapter, overlapping the frame edge ---------- */
function Count({ to, prefix = "", suffix = "", className }: { to: number; prefix?: string; suffix?: string; className?: string }) {
  const reduced = useReducedMotion();
  const mv = useMotionValue(to);
  const text = useTransform(mv, (v) => `${prefix}${Math.round(v).toLocaleString("en-US")}${suffix}`);
  React.useEffect(() => {
    if (reduced) {
      mv.jump(to);
      return;
    }
    const c = animate(mv, to, { duration: 1.1, ease: EASE });
    return () => c.stop();
  }, [to, reduced, mv]);
  return <motion.span className={cn("num tabular-nums", className)}>{text}</motion.span>;
}

function Bar({ value, tone, delay = 0 }: { value: number; tone: string; delay?: number }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <motion.span className={cn("block h-full rounded-full", tone)} initial={false} animate={{ width: `${value}%` }} transition={{ duration: 0.9, ease: EASE, delay }} />
    </span>
  );
}

/* 1609plus-style fit chips: Mac red / amber / green */
const BAND_CHIP: Record<string, string> = {
  Reach: "border-[#f3b8b3] text-[#b42318] bg-[#fef3f2]",
  Target: "border-[#f3dc9c] text-[#8a5a00] bg-[#fff8e6]",
  Likely: "border-[#b7e0c4] text-[#1e6b3a] bg-[#eefaf2]",
};
function BandChip({ band }: { band: string }) {
  return <span className={cn("inline-flex h-[22px] items-center rounded-md border px-2 text-[11px] font-medium", BAND_CHIP[band])}>{band}</span>;
}

/* LumiSource-style mini charts, one per plan step */
function MiniBalance({ b }: { b: number }) {
  const added = b >= 2;
  const segs = [
    { k: "Reach", n: 2, tone: "bg-[#e5675d]" },
    { k: "Target", n: added ? 1 : 0, tone: "bg-[#e9b43c]" },
    { k: "Likely", n: 1, tone: "bg-[#4fae6c]" },
  ];
  return (
    <div>
      <div className="flex h-2 w-full gap-1 overflow-hidden rounded-full">
        {segs.map((x) => (
          <motion.span key={x.k} className={cn("h-full rounded-full", x.tone)} initial={false} animate={{ flexGrow: x.n, opacity: x.n ? 1 : 0 }} transition={{ duration: 0.7, ease: EASE }} style={{ flexBasis: 0 }} />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-ink-muted">
        {segs.map((x) => (
          <span key={x.k}>
            {x.k} <Count to={x.n} className="font-medium text-ink" />
          </span>
        ))}
      </div>
    </div>
  );
}
function MiniEssay({ b }: { b: number }) {
  const on = b >= 4;
  const rows = [
    { k: "Story", v: on ? 88 : 64 },
    { k: "Structure", v: on ? 79 : 58 },
    { k: "Voice", v: on ? 84 : 66 },
  ];
  return (
    <div className="flex items-center gap-3">
      <div className="shrink-0 text-center">
        <Count to={on ? 84 : 63} className="block text-[22px] leading-7 font-medium text-ink" />
        <span className="text-[10px] text-ink-muted">/ 100</span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        {rows.map((r, i) => (
          <div key={r.k} className="flex items-center gap-2">
            <span className="w-[52px] text-[10px] text-ink-muted">{r.k}</span>
            <Bar value={r.v} tone="bg-brand" delay={i * 0.08} />
          </div>
        ))}
      </div>
    </div>
  );
}
function MiniTrend({ b }: { b: number }) {
  const solved = b >= 6;
  const bars = [1230, 1290, 1350, solved ? 1380 : 1350];
  return (
    <div className="flex items-end gap-3">
      <div className="shrink-0">
        <Count to={bars[3]!} className="block text-[22px] leading-7 font-medium text-ink" />
        <span className="text-[10px] font-medium text-[#1e6b3a]">+<Count to={bars[3]! - 1230} /> since March</span>
      </div>
      <div className="flex h-[44px] flex-1 items-end gap-1.5">
        {bars.map((v, i) => (
          <motion.span key={i} className={cn("flex-1 rounded-[4px]", i === 3 ? "bg-[#4fae6c]" : "bg-[#cfe9d7]")} initial={false} animate={{ height: `${((v - 1150) / 250) * 44}px` }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.06 }} />
        ))}
      </div>
    </div>
  );
}

/* 1609plus-style "Get started" checklist: one card that stays through the story, ticks a step per chapter,
   and opens the active step to show its chart. */
const PLAN = [
  { id: "list", t: "Build a balanced list" },
  { id: "essay", t: "Get essay feedback" },
  { id: "sat", t: "Practice SAT reading" },
  { id: "deadlines", t: "Plan your deadlines" },
] as const;
function PlanCard({ scene, b, compact }: { scene: SceneId; b: number; compact?: boolean }) {
  const at = SCENES.findIndex((x) => x.id === scene);
  const doneOf = (i: number) => i < at || (i === at && b >= SCENES[at]!.beats - 2);
  const done = PLAN.filter((_, i) => i < 3 && doneOf(i)).length;
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line bg-surface shadow-lg", compact ? "relative" : "absolute top-[340px] -left-[32px] z-10 w-[264px]")} aria-hidden="true">
      <div className="px-4 pt-3.5 pb-3">
        <div className="flex items-baseline justify-between">
          <p className="text-[13px] font-medium text-ink">Your plan</p>
          <p className="text-[12px] text-ink-muted">
            <Count to={done} /> of 4
          </p>
        </div>
        <span className="mt-2 block h-1 overflow-hidden rounded-full bg-surface-2">
          <motion.span className="block h-full rounded-full bg-brand" initial={false} animate={{ width: `${(done / 4) * 100}%` }} transition={{ duration: 0.7, ease: EASE }} />
        </span>
      </div>
      <ul className="border-t border-line-subtle p-1.5">
        {PLAN.map((step, i) => {
          const active = i === at;
          if (compact && !active) return null;
          const isDone = i < 3 && doneOf(i);
          return (
            <motion.li key={step.id} layout transition={{ layout: { duration: 0.45, ease: EASE } }} className={cn("rounded-xl px-2.5 py-2", active && "bg-paper")}>
              <motion.div layout="position" className="flex items-center gap-2.5">
                <span className="relative grid size-[18px] shrink-0 place-items-center">
                  <span className={cn("absolute inset-0 rounded-full border-[1.5px] transition-colors duration-300", active ? "border-brand" : "border-line")} />
                  <motion.span
                    className="absolute inset-0 grid place-items-center rounded-full bg-[#2f9e55]"
                    initial={false}
                    animate={{ scale: isDone ? 1 : 0, opacity: isDone ? 1 : 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 26 }}
                  >
                    <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 6.2 5 8.5l4.5-5" />
                    </svg>
                  </motion.span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn("block truncate text-[12.5px] leading-4 transition-colors duration-300", active || isDone ? "text-ink" : "text-ink-muted", active && "font-medium")}>{step.t}</span>
                </span>
              </motion.div>
              <AnimatePresence initial={false}>
                {active ? (
                  <motion.div
                    key="detail"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="pt-2.5 pb-1 pl-[28px]">{step.id === "list" ? <MiniBalance b={b} /> : step.id === "essay" ? <MiniEssay b={b} /> : <MiniTrend b={b} />}</div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------- click ripple under the cursor ---------- */
function Ripple({ at, run }: { at: { x: number; y: number } | null; run: number }) {
  if (!at || !run) return null;
  return (
    <motion.span
      key={run}
      className="pointer-events-none absolute z-20 size-10 rounded-full border-2 border-brand/50"
      style={{ left: at.x - 20, top: at.y - 20 }}
      initial={{ scale: 0.3, opacity: 0.9 }}
      animate={{ scale: 1.6, opacity: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      aria-hidden="true"
    />
  );
}

/* ---------- main export ---------- */
function useClock(run: boolean) {
  const [s, setS] = React.useState(62);
  React.useEffect(() => {
    if (!run) return;
    const id = window.setInterval(() => setS((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [run]);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/* phone: the scene alone, laid out for a narrow screen, with Cal's panel under it */
function PhoneDemo({scene, b}: {scene: SceneId; b: number}) {
  const added = b >= 2;
  const tip = scene === "list" ? (added ? "Michigan gives you a target. Compare its cost with Purdue next." : "You have two reaches and a likely school. Try adding a target.") :
    scene === "essay" ? (b >= 4 ? "Which test changed your mind? Give the reader one detail." : "Your first line puts us in the middle of a disagreement.") :
    (b >= 2 ? "Larger parks also had more flowers. Can we separate the effects?" : "Look for the word that limits the claim.");
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-line bg-surface p-5 text-left">
      <AnimatePresence initial={false} mode="popLayout">
      <motion.div key={scene} initial={{opacity:0,y:16,filter:"blur(4px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}} exit={{opacity:0,y:-12,filter:"blur(4px)"}} transition={{duration:0.5,ease:EASE}} className="min-h-64">
        {scene === "list" ? <>
          <h3 className="mb-3 text-xl font-semibold">My list</h3>
          {[...ROWS, ...(added ? [MICHIGAN] : [])].map(c => <motion.div initial={{opacity:0}} animate={{opacity:1}} key={c.name} className="flex items-center justify-between gap-3 border-t border-line-subtle py-3 text-sm">
            <span className="font-medium">{c.name}</span><BandChip band={c.band} />
          </motion.div>)}
        </> : scene === "essay" ? <>
          <h3 className="mb-3 text-xl font-semibold">Personal statement</h3>
          <p className="font-passage text-lg leading-relaxed"><span className={b>=4 ? TONE.key : ""}>{S1}</span><span className={b>=5 ? TONE.evidence : ""}>{S2}</span></p>
        </> : <>
          <h3 className="mb-3 text-xl font-semibold">Reading and Writing</h3>
          <p className="font-passage text-lg leading-relaxed">Parks with more native flowers attracted more bee species. <span className={b>=1 ? TONE.key : ""}>However,</span> <span className={b>=2 ? TONE.evidence : ""}>larger parks tended to have more flowers.</span></p>
          <p className="mt-4 text-sm font-medium">{b>=6 ? "✓ Park size may explain the difference." : "What else might explain this finding?"}</p>
        </>}
      </motion.div>
      </AnimatePresence>
      <div className="mt-3">
        <PlanCard scene={scene} b={b} compact />
      </div>
      <div className="mt-4 flex min-h-24 items-center gap-3 border-t border-line pt-3">
        <Cal size={38} mood={added ? "happy" : "calm"} />
        <motion.p key={tip} initial={{opacity:0}} animate={{opacity:1}} className="flex-1 text-sm leading-5">{tip}</motion.p>
      </div>
    </div>
  );
}

const STAGE_W = 1200;
const STAGE_H = 664;
const TOP = 88; /* sticky offset under the nav */
const CAPTION_H = 96;
const CHAPTERS: { id: string; label: string; line: string; frame: string; edge: string }[] = [
  { id: "list", label: "Colleges", line: "A balanced list, gap spotted", frame: "#fdf1e8", edge: "#f6dcc7" },
  { id: "essay", label: "Essays", line: "Questions, never a rewrite", frame: "#fdf6e1", edge: "#f1e2b4" },
  { id: "sat", label: "SAT", line: "Hints, not answers", frame: "#eef2f6", edge: "#d8e0ea" },
];

/** Where each scene starts and ends on the 0..1 scroll track. */
const RANGES = SCENES.reduce<{ from: number; to: number }[]>((acc, s) => {
  const from = acc.length ? acc[acc.length - 1]!.to : 0;
  acc.push({ from, to: from + s.beats / TOTAL });
  return acc;
}, []);

/** One scene layer: crossfades, drifts and un-blurs with scroll instead of cutting. */
function SceneLayer({ index, progress, children }: { index: number; progress: MotionValue<number>; children: React.ReactNode }) {
  const { from, to } = RANGES[index]!;
  const f = 0.035; /* overlap on each side of a cut */
  const first = index === 0;
  const last = index === RANGES.length - 1;
  const inA = first ? -1 : from - f;
  const inB = first ? -0.5 : from + f;
  const outA = last ? 1.5 : to - f;
  const outB = last ? 2 : to + f;
  const opacity = useTransform(progress, [inA, inB, outA, outB], [0, 1, 1, 0]);
  const y = useTransform(progress, [inA, inB, outA, outB], [28, 0, 0, -28]);
  const scale = useTransform(progress, [inA, inB, outA, outB], [0.985, 1, 1, 0.985]);
  const blur = useTransform(progress, [inA, inB, outA, outB], [6, 0, 0, 6]);
  const filter = useTransform(blur, (v) => (v < 0.2 ? "none" : `blur(${v}px)`));
  const pointer = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  return (
    <motion.div className="absolute inset-0 origin-top will-change-transform" style={{ opacity, y, scale, filter, pointerEvents: pointer }}>
      {children}
    </motion.div>
  );
}


/* ---------- chapter art: a drawn miniature of each screen, in the product's own colours ---------- */
function ChapterArt({ id, on }: { id: string; on: boolean }) {
  const reduced = useReducedMotion();
  const pop = (i: number) => ({
    initial: false as const,
    animate: { opacity: on ? 1 : 0.55, x: on || reduced ? 0 : -3 },
    transition: { duration: 0.45, ease: EASE, delay: on ? 0.05 + i * 0.07 : 0 },
  });
  return (
    <svg viewBox="0 0 76 52" className="h-[44px] w-[64px] shrink-0 md:h-[52px] md:w-[76px]" aria-hidden="true">
      <rect x="0.5" y="0.5" width="75" height="51" rx="9" fill="var(--paper)" stroke="var(--line)" />
      {id === "list" ? (
        <>
          {[
            { y: 9, chip: "#fde3e0", dot: "#e5675d" },
            { y: 22, chip: "#fbefcd", dot: "#e9b43c" },
            { y: 35, chip: "#dcf1e3", dot: "#4fae6c" },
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
          <motion.g {...pop(4)}>
            <circle cx="60" cy="10" r="5.5" fill="var(--brand)" />
            <rect x="57.6" y="8.8" width="1.6" height="2.4" rx="0.8" fill="#fff" />
            <rect x="60.8" y="8.8" width="1.6" height="2.4" rx="0.8" fill="#fff" />
          </motion.g>
        </>
      ) : (
        <>
          {[
            { y: 7, fill: "#fff", stroke: "var(--line)", mark: null },
            { y: 18, fill: "#eefaf2", stroke: "#9fd3b0", mark: "ok" },
            { y: 29, fill: "#fef3f2", stroke: "#f3b8b3", mark: "x" },
            { y: 40, fill: "#fff", stroke: "var(--line)", mark: null },
          ].map((r, i) => (
            <motion.g key={i} {...pop(i)}>
              <rect x="10" y={r.y} width="56" height="8" rx="4" fill={r.fill} stroke={r.stroke} strokeWidth="0.8" />
              <circle cx="15" cy={r.y + 4} r="2.4" fill={r.mark === "ok" ? "#2f9e55" : r.mark === "x" ? "#e5675d" : "#fff"} stroke={r.mark ? "none" : "var(--ink-muted)"} strokeWidth="0.7" />
              {r.mark === "ok" ? <path d={`M13.9 ${r.y + 4}l.9.9 1.6-1.8`} stroke="#fff" strokeWidth="0.8" fill="none" strokeLinecap="round" /> : null}
              <rect x="21" y={r.y + 3} width={i === 1 ? 32 : 26 - i * 2} height="2" rx="1" fill={r.mark === "ok" ? "#1e6b3a" : r.mark === "x" ? "#b42318" : "var(--ink)"} opacity="0.7" />
            </motion.g>
          ))}
        </>
      )}
    </svg>
  );
}

function ChapterFill({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const { from, to } = RANGES[index]!;
  const width = useTransform(progress, [from, to], ["0%", "100%"], { clamp: true });
  return <motion.span className="absolute inset-y-0 left-0 bg-brand" style={{ width }} />;
}

export function LivePreview() {
  const wrap = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const story = React.useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { amount: 0.2 });
  const reduced = useReducedMotion();

  /* size: fit the column and, when pinned, the window height */
  const [scale, setScale] = React.useState(1);
  const [phone, setPhone] = React.useState<boolean | null>(null);
  const [pinned, setPinned] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const isPhone = w < 900;
      setPhone(isPhone);
      const byWidth = Math.min(1.08, w / STAGE_W);
      const byHeight = (window.innerHeight - TOP - CAPTION_H - 24) / STAGE_H;
      const s = Math.min(byWidth, byHeight);
      /* pin only when the demo stays readable at the height-fitted size */
      const pin = !isPhone && s >= 0.66;
      setPinned(pin);
      setScale(pin ? s : byWidth);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  const scroll = !reduced && (pinned || phone === true);

  /* scroll progress through the story, smoothed */
  const { scrollYProgress } = useScroll({ target: story, offset: [`start ${TOP}px`, "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 32, mass: 0.6, restDelta: 0.0005 });
  const [beat, setBeat] = React.useState(0);
  useMotionValueEvent(progress, "change", (v) => {
    if (!scroll) return;
    const next = Math.max(0, Math.min(TOTAL - 1, Math.floor(v * TOTAL)));
    setBeat((b) => (b === next ? b : next));
  });

  /* the frame lifts and un-tilts as it comes up from the hero */
  const { scrollYProgress: entry } = useScroll({ target: wrap, offset: ["start end", `start ${TOP + 40}px`] });
  const entrySmooth = useSpring(entry, { stiffness: 120, damping: 30 });
  const tilt = useTransform(entrySmooth, [0, 1], reduced ? [0, 0] : [14, 0]);
  const lift = useTransform(entrySmooth, [0, 1], reduced ? [1, 1] : [0.94, 1]);

  const [manual, setManual] = React.useState(0);
  const shown = scroll ? locate(beat) : { scene: SCENES[manual]!.id, b: SCENES[manual]!.beats - 1 };
  const { scene, b } = shown;
  const sceneIndex = SCENES.findIndex((s) => s.id === scene);
  /* each layer's own beat: earlier scenes rest on their last beat, later ones on their first */
  const localBeat = (i: number) => (i === sceneIndex ? b : i < sceneIndex ? SCENES[i]!.beats - 1 : 0);
  /* scenes crossfade on a short timed spring when the chapter changes, so a scroll that
     stops between chapters never leaves two half-faded screens on top of each other */
  const sceneProgress = useSpring(0, { stiffness: 110, damping: 24, mass: 0.8 });
  React.useEffect(() => {
    const r = RANGES[sceneIndex]!;
    const v = (r.from + r.to) / 2;
    if (reduced) sceneProgress.jump(v);
    else sceneProgress.set(v);
  }, [sceneIndex, sceneProgress, reduced]);
  const layerProgress = sceneProgress;

  function select(index: number) {
    setManual(index);
    const el = story.current;
    const frame = wrap.current;
    if (!scroll || !el || !frame) return;
    const r = RANGES[index]!;
    const at = r.from + (r.to - r.from) * 0.85;
    const top = window.scrollY + el.getBoundingClientRect().top - TOP;
    window.scrollTo({ top: top + (el.offsetHeight - frame.offsetHeight) * at, behavior: reduced ? "auto" : "smooth" });
  }
  const clock = useClock(inView && !reduced && scene === "sat");

  /* cursor targets, measured in stage space */
  const targets = React.useRef(new Map<string, HTMLElement>());
  const reg = React.useCallback<Reg>(
    (key) => (el) => {
      if (el) targets.current.set(key, el);
      else targets.current.delete(key);
    },
    [],
  );
  const cursorKey = !scroll ? null : scene === "list" ? (b === 1 || b === 2 ? "add" : null) : scene === "essay" ? (b === 2 || b === 3 ? "feedback" : null) : b === 5 || b === 6 ? "choiceB" : null;
  const pressed = (scene === "list" && b === 1) || (scene === "essay" && b === 3) || (scene === "sat" && b === 6);
  const [to, setTo] = React.useState<{ x: number; y: number } | null>(null);
  React.useEffect(() => {
    if (reduced || !cursorKey || phone) {
      setTo(null);
      return;
    }
    const id = window.setTimeout(() => {
      const el = targets.current.get(cursorKey);
      const st = stage.current;
      if (!el || !st) return setTo(null);
      const a = el.getBoundingClientRect();
      const s = st.getBoundingClientRect();
      const k = s.width / STAGE_W;
      setTo({ x: (a.left - s.left + a.width * 0.6) / k, y: (a.top - s.top + a.height * 0.55) / k });
    }, 120);
    return () => window.clearTimeout(id);
  }, [cursorKey, reduced, beat, phone]);

  const chapters = (
    <div className="mx-auto mt-6 grid w-full max-w-[900px] grid-cols-3 gap-2 sm:gap-3" style={{ minHeight: CAPTION_H - 20 }}>
      {CHAPTERS.map((c, i) => {
        const on = sceneIndex === i;
        return (
          <button
            key={c.label}
            type="button"
            aria-label={c.label}
            disabled={phone === null}
            aria-pressed={on}
            onClick={() => select(i)}
            className={cn(
              "group relative flex flex-col items-center gap-1.5 overflow-hidden rounded-2xl border bg-surface p-2 pb-2.5 text-center transition-[border-color,box-shadow,opacity] duration-300 md:flex-row md:gap-3 md:p-2.5 md:pr-4 md:text-left",
              on ? "border-line shadow-md" : "border-line-subtle opacity-80 hover:opacity-100",
            )}
          >
            <ChapterArt id={c.id} on={on} />
            <span className="min-w-0">
              <span className="block text-[14px] leading-5 font-medium text-ink">{c.label}</span>
              <span className="hidden text-[12px] leading-4 text-ink-muted md:block">{c.line}</span>
            </span>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-line-subtle">
              <ChapterFill index={i} progress={scroll ? progress : sceneProgress} />
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div ref={story}>
      <div ref={wrap} className={cn("w-full", scroll && "sticky")} style={scroll ? { top: TOP } : undefined} role="region" aria-label="Product preview">
        {phone !== false ? (
          <PhoneDemo scene={scene} b={b} />
        ) : (
          <motion.div style={{ height: STAGE_H * scale, rotateX: tilt, scale: lift, transformPerspective: 1600 }} className="origin-top">
            <div ref={stage} className="relative origin-top-left" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})`, marginLeft: `max(0px, calc((100% - ${STAGE_W * scale}px) / 2))` }}>
              <motion.div className="absolute top-[36px] left-0 h-[540px] w-[1160px] rounded-[24px] border p-3 shadow-[0_40px_80px_-40px_rgba(17,17,17,0.25)]" initial={false} animate={{ backgroundColor: CHAPTERS[sceneIndex]!.frame, borderColor: CHAPTERS[sceneIndex]!.edge }} transition={{ duration: reduced ? 0 : 0.7, ease: EASE }}>
                <div className="flex h-full overflow-hidden rounded-2xl border border-line bg-surface">
                  <Sidebar scene={scene} />
                  <div className="relative flex-1 px-8 py-7">
                    <div className="relative h-full">
                      {SCENES.map((s, i) => (
                        <SceneLayer key={s.id} index={i} progress={layerProgress}>
                          <div className={s.id === "sat" ? "w-[600px]" : "w-[560px]"}>
                            {s.id === "list" ? <SceneList b={localBeat(i)} reg={reg} /> : s.id === "essay" ? <SceneEssay b={localBeat(i)} reg={reg} /> : <SceneSat b={localBeat(i)} reg={reg} clock={clock} />}
                          </div>
                        </SceneLayer>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
              <PlanCard scene={scene} b={b} />
              <CalPanel scene={scene} b={b} />
              <Ripple at={to} run={pressed && to ? beat + 1 : 0} />
              <Cursor to={to} pressed={pressed} />
            </div>
          </motion.div>
        )}
        {chapters}
      </div>
      {scroll ? <div aria-hidden="true" className="h-[260svh]" /> : null}
    </div>
  );
}

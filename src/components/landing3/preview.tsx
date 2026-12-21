"use client";
import * as React from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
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

function CollegeRow({ c, dim, lit, compact }: { c: typeof MICHIGAN; dim?: boolean; lit?: boolean; compact?: boolean }) {
  return (
    <motion.div
      layout
      animate={{ opacity: dim ? 0.35 : 1 }}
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
      <span className="w-[56px] text-right text-[12px] text-ink-muted">{c.band}</span>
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
              <CollegeRow c={c} compact={compact} dim={spot && c !== MICHIGAN} lit={spot && c === MICHIGAN} />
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
    <AnimatePresence mode="wait">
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
        <span className={cn("rounded-full py-1 text-center transition-colors", !sat ? "bg-surface text-ink shadow-xs" : "text-ink-muted")}>Colleges</span>
        <span className={cn("rounded-full py-1 text-center transition-colors", sat ? "bg-surface text-ink shadow-xs" : "text-ink-muted")}>SAT</span>
      </div>
      <div className="mt-4 flex flex-col gap-0.5">
        {(sat ? NAV_SAT : NAV_COLLEGES).map((n) => {
          const on = n.scene === scene;
          return (
            <span key={n.label} className={cn("flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium", on ? "bg-surface-2 text-ink" : "text-ink-2")}>
              <n.icon className={cn("size-4", on ? "text-ink" : "text-ink-muted")} />
              {n.label}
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

const STAGE_W = 1200;
const STAGE_H = 580;
/* phone: the scene alone, laid out for a narrow screen, with Cal's panel under it */
function PhoneDemo({scene, b}: {scene: SceneId; b: number}) {
  const added = b >= 2;
  const tip = scene === "list" ? (added ? "Michigan gives you a target. Compare its cost with Purdue next." : "You have two reaches and a likely school. Try adding a target.") :
    scene === "essay" ? (b >= 4 ? "Which test changed your mind? Give the reader one detail." : "Your first line puts us in the middle of a disagreement.") :
    (b >= 2 ? "Larger parks also had more flowers. Can we separate the effects?" : "Look for the word that limits the claim.");
  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-line bg-surface p-5 text-left">
      <motion.div key={scene} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="min-h-64">
        {scene === "list" ? <>
          <h3 className="mb-3 text-xl font-semibold">My list</h3>
          {[...ROWS, ...(added ? [MICHIGAN] : [])].map(c => <motion.div initial={{opacity:0}} animate={{opacity:1}} key={c.name} className="flex items-center justify-between gap-3 border-t border-line-subtle py-3 text-sm">
            <span className="font-medium">{c.name}</span><span className={c === MICHIGAN ? "text-brand-deep" : "text-ink-muted"}>{c.band}</span>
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
      <div className="flex min-h-24 items-center gap-3 border-t border-line pt-3">
        <Cal size={38} mood={added ? "happy" : "calm"} />
        <motion.p key={tip} initial={{opacity:0}} animate={{opacity:1}} className="flex-1 text-sm leading-5">{tip}</motion.p>
      </div>
    </div>
  );
}

export function LivePreview() {
  const wrap = React.useRef<HTMLDivElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);
  const inView = useInView(wrap, { amount: 0.2 });
  const reduced = useReducedMotion();
  const story = React.useRef<HTMLDivElement>(null);
  const [beat,setBeat] = React.useState(0);
  const [pinned,setPinned] = React.useState(false);
  const [manual,setManual] = React.useState(0);
  React.useEffect(() => {
    const el = story.current;
    const frame = wrap.current;
    if (!el || !frame || reduced) return;
    let raf = 0;
    function update() {
      raf = 0;
      if (!el || !frame) return;
      const height = frame.offsetHeight;
      setPinned(height + 108 <= window.innerHeight);
      const distance = el.offsetHeight - height;
      if (distance > 0) {
        const fraction = (88 - el.getBoundingClientRect().top) / distance;
        setBeat(Math.max(0, Math.min(TOTAL - 1, Math.floor(fraction * TOTAL))));
      }
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(el);
    observer.observe(frame);
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
    };
  }, [reduced]);
  const scroll = pinned && !reduced;
  const shown = scroll ? locate(beat) : { scene: SCENES[manual].id, b: SCENES[manual].beats - 1 };
  const {scene,b} = shown;
  function select(index:number) {
    setManual(index);
    const el = story.current;
    if (!scroll || !el || !wrap.current) return;
    const last = SCENES.slice(0,index + 1).reduce((n,item)=>n+item.beats,0) - .65;
    const top = window.scrollY + el.getBoundingClientRect().top - 88;
    window.scrollTo({top: top + (el.offsetHeight - wrap.current.offsetHeight) * last / TOTAL, behavior:"smooth"});
  }
  const clock = useClock(inView && !reduced && scene === "sat");

  /* scale the fixed stage to the column */
  const [scale, setScale] = React.useState(1);
  const [phone, setPhone] = React.useState<boolean | null>(null);
  React.useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const isPhone = w < 760;
      setPhone(isPhone);
      setScale(Math.min(1, w / STAGE_W));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* cursor targets, measured in stage space */
  const targets = React.useRef(new Map<string, HTMLElement>());
  const reg = React.useCallback<Reg>(
    (key) => (el) => {
      if (el) targets.current.set(key, el);
      else targets.current.delete(key);
    },
    [],
  );
  const cursorKey = scene === "list" ? (b === 1 || b === 2 ? "add" : null) : scene === "essay" ? (b === 2 || b === 3 ? "feedback" : null) : b === 5 || b === 6 ? "choiceB" : null;
  const pressed = (scene === "list" && b === 1) || (scene === "essay" && b === 3) || (scene === "sat" && b === 6);
  const [to, setTo] = React.useState<{ x: number; y: number } | null>(null);
  React.useEffect(() => {
    if (reduced || !cursorKey || phone) {
      setTo(null);
      return;
    }
    const id = window.requestAnimationFrame(() => {
      const el = targets.current.get(cursorKey);
      const st = stage.current;
      if (!el || !st) return setTo(null);
      const a = el.getBoundingClientRect();
      const s = st.getBoundingClientRect();
      const k = s.width / STAGE_W;
      setTo({ x: (a.left - s.left + a.width * 0.6) / k, y: (a.top - s.top + a.height * 0.55) / k });
    });
    return () => window.cancelAnimationFrame(id);
  }, [cursorKey, reduced, beat, phone]);

  return (
    <div ref={story}>
    <div ref={wrap} className={cn("w-full", scroll && "sticky top-[88px]")} role="region" aria-label="Product preview">
      <div className="mx-auto mb-5 flex w-fit max-w-full items-center gap-1 rounded-full bg-surface-2 p-1">
        {SCENES.map(({id},i) => <button key={id} disabled={phone === null} aria-pressed={scene === id} onClick={()=>select(i)}
          className="relative min-h-11 rounded-full px-4 text-sm font-medium transition-colors aria-pressed:bg-ink aria-pressed:text-white">
          {["Colleges","Essays","SAT"][i]}
        </button>)}
      </div>
      {phone !== false ? <PhoneDemo scene={scene} b={b}/> : (
        <div style={{ height: STAGE_H * scale }}>
        <div ref={stage} className="relative origin-top-left" style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}>
          <div className="absolute top-[36px] left-0 h-[540px] w-[1160px] rounded-[24px] border border-brand-tint-line bg-brand-tint p-3">
            <div className="flex h-full overflow-hidden rounded-2xl border border-line bg-surface">
              <Sidebar scene={shown.scene} />
              <div className="relative flex-1 px-8 py-7">
                <div className={shown.scene === "sat" ? "w-[600px]" : "w-[560px]"}>
                  <AnimatePresence mode="wait">
                    <motion.div key={shown.scene} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reduced ? 0 : 0.22, ease: EASE }}>
                      {shown.scene === "list" ? <SceneList b={shown.b} reg={reg} /> : shown.scene === "essay" ? <SceneEssay b={shown.b} reg={reg} /> : <SceneSat b={shown.b} reg={reg} clock={clock} />}
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
          <CalPanel scene={shown.scene} b={shown.b} />
          <Cursor to={to} pressed={pressed} />
        </div>
        </div>
      )}

    </div>
    {scroll && <div aria-hidden="true" className="h-[190svh]" />}
    </div>
  );
}

"use client";
/*
 * Practice tests in the Quiet kit, after Bluebook (design/SAT-SUITE-PLAN.md): a top bar with the
 * module and a timer you can hide, one question at a time with Back and Next, a navigator grid
 * (answered, unanswered, marked), and a check page before submitting. When done: the estimate,
 * right out of total as a bar, then each question as a row with its explanation under a disclosure.
 */
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Big, Grow, Tile } from "@/components/ui/bento";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, ResultMark, Segmented } from "@/components/ui/controls";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  ChevronDown,
  Clipboard,
  Exam,
  Flag,
  Formula,
  ListChecks,
  Lock,
  Play,
  Strikethrough,
  Highlighter,
} from "@/components/ui/icons";
import { HighlightText, type Mark } from "./highlight-text";
import { cn } from "@/lib/utils";
import { ReferenceSheet } from "./calculator";
import { DesmosWindow } from "./desmos-window";
import { BarDivider, CrossOutKey, TimerReadout, ToolButton, ToolPanel, formatClock } from "./parts";
import { Dialog } from "@/components/ui/overlays";
import { DomainTable } from "./score-report";
import { domainReport, scoreRange } from "@/lib/sat/engine";

type Q = { id: string; skill?: string; passage: string | null; stem: string; choices: string[]; chosen: string | null; answer?: string; explanation?: string };
type T = {
  id: string;
  status: string;
  section: "RW" | "MATH";
  module: number;
  length?: "short" | "full";
  route: string | null;
  scoreEstimate: number | null;
  questions: Q[];
};
const LETTERS = ["A", "B", "C", "D"];
const EASE = [0.16, 1, 0.3, 1] as const;
const SECTION_NAME = { RW: "Reading and Writing", MATH: "Math" } as const;

/* One square in the navigator: number, answered or not, marked, current. */
function NavCell({ n, answered, flagged, current, onClick }: { n: number; answered: boolean; flagged: boolean; current: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={current ? "step" : undefined}
      aria-label={`Question ${n + 1}, ${answered ? "answered" : "unanswered"}${flagged ? ", marked for review" : ""}`}
      className={cn(
        "relative inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold tabular-nums outline-2 outline-offset-2 outline-transparent transition-[background-color,box-shadow,color] duration-150 focus-visible:outline-ring",
        answered ? "bg-ink text-white hover:bg-ink-hover" : "bg-white text-ink-2 shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle hover:text-ink",
        current && "ring-2 ring-ink ring-offset-2",
      )}
    >
      {n + 1}
      {flagged ? <Flag filled className="absolute -top-1.5 -right-1 size-3.5 text-warn-dot" aria-hidden="true" /> : null}
    </button>
  );
}

function NavGrid({ t, flagged, current, onPick }: { t: T; flagged: Record<string, boolean>; current: number; onPick: (n: number) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-2">
        {t.questions.map((q, n) => (
          <NavCell key={q.id} n={n} answered={Boolean(q.chosen)} flagged={Boolean(flagged[q.id])} current={n === current} onClick={() => onPick(n)} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-label text-muted-foreground" aria-label="Key">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-[4px] bg-ink" />
          Answered
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-[4px] bg-white shadow-[inset_0_0_0_1px_var(--input)]" />
          Unanswered
        </li>
        <li className="flex items-center gap-1.5">
          <Flag filled className="size-3.5 text-warn-dot" aria-hidden="true" />
          Marked for review
        </li>
      </ul>
    </div>
  );
}

/* Directions for each section, in our own words. */
const DIRECTIONS = {
  RW: "Each question has a short passage, or a pair of passages, and one question about it. Read the passage, then pick the best answer. Every question is multiple choice, and you can mark any question to come back to it.",
  MATH: "Pick the best answer for each question. The graphing calculator and the reference sheet are in the top bar on every question. You can mark any question to come back to it.",
} as const;

/* Module start times survive a reload, so the timer keeps counting from when you began. */
function useModuleClock(testId: string, module: number, seconds: number, running: boolean) {
  const key = `caliber:test:${testId}:m${module}`;
  const [startedAt, setStartedAt] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    try {
      const v = Number(localStorage.getItem(key));
      setStartedAt(Number.isFinite(v) && v > 0 ? v : null);
    } catch {
      setStartedAt(null);
    }
  }, [key]);
  React.useEffect(() => {
    if (!running || startedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running, startedAt]);
  const start = React.useCallback(() => {
    const at = Date.now();
    try {
      localStorage.setItem(key, String(at));
    } catch {
      /* private mode: the timer still runs, it just restarts after a reload */
    }
    setStartedAt(at);
    setNow(at);
  }, [key]);
  const remaining = startedAt === null ? seconds : Math.max(0, seconds - Math.floor((now - startedAt) / 1000));
  return { started: startedAt !== null, start, remaining };
}

/* The exam takes the whole window, as on test day; the page behind it stops scrolling. */
function useLockScroll() {
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
}

function ExamFrame({ children, label }: { children: React.ReactNode; label: string }) {
  useLockScroll();
  return (
    <div role="region" aria-label={label} className="fixed inset-0 z-[60] flex flex-col bg-white" data-testid="test-run">
      {children}
    </div>
  );
}

/* Full-window screen between parts: directions, a finished module, the break. */
function ExamCard({ kicker, title, children }: { kicker: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center overflow-auto bg-subtle p-4 sm:p-8">
      <div className="w-full max-w-xl rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_var(--border),var(--sh-md)] sm:p-10">
        <div className="text-label font-semibold text-sky-text">{kicker}</div>
        <h2 className="mt-2 text-[28px] leading-9 font-semibold tracking-[-0.025em] text-ink">{title}</h2>
        <div className="mt-4 space-y-5">{children}</div>
      </div>
    </div>
  );
}

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-3 divide-x rounded-[16px] bg-subtle py-3 shadow-[0_0_0_1px_var(--border)]">
      {items.map(([k, v]) => (
        <div key={k} className="flex flex-col items-center gap-0.5 px-2 text-center">
          <dt className="text-caption text-muted-foreground">{k}</dt>
          <dd className="text-lg font-semibold text-ink tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function TestRunner({ initial, exam = false }: { initial: T; exam?: boolean }) {
  const router = useRouter();
  const [t, setT] = React.useState(initial);
  const [busy, setBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [reviewing, setReviewing] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);
  const [dirOpen, setDirOpen] = React.useState(false);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [crossMode, setCrossMode] = React.useState(false);
  const [flagged, setFlagged] = React.useState<Record<string, boolean>>({});
  const [struckByQ, setStruckByQ] = React.useState<Record<string, Record<string, boolean>>>({});
  const [timerHidden, setTimerHidden] = React.useState(false);
  const [split, setSplit] = React.useState(50);
  const [hlMode, setHlMode] = React.useState(false);
  const [marks, setMarks] = React.useState<Record<string, Mark[]>>({});
  const setMarksFor = React.useCallback((key: string) => (m: Mark[]) => setMarks((prev) => ({ ...prev, [key]: m })), []);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const paneRef = React.useRef<HTMLDivElement>(null);

  const isFull = t.length === "full" || t.questions.length > 8;
  const moduleSeconds = isFull ? (t.section === "RW" ? 32 * 60 : 35 * 60) : 10 * 60;
  const inProgress = t.status === "IN_PROGRESS";
  const clock = useModuleClock(t.id, t.module, moduleSeconds, inProgress);
  const anyAnswered = t.questions.some((x) => x.chosen);

  // A module with answers in it has started, even if this browser never saw its start.
  React.useEffect(() => {
    if (inProgress && anyAnswered && !clock.started) clock.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inProgress, anyAnswered, clock.started]);

  React.useEffect(() => {
    setActiveIdx(0);
    setReviewing(false);
    setNavOpen(false);
    setTool(null);
  }, [t.module]);

  function toggleFlag(qid: string) {
    setFlagged((prev) => ({ ...prev, [qid]: !prev[qid] }));
  }

  function toggleStrike(qid: string, letter: string) {
    setStruckByQ((prev) => ({
      ...prev,
      [qid]: { ...(prev[qid] ?? {}), [letter]: !prev[qid]?.[letter] },
    }));
  }

  function go(n: number) {
    setReviewing(false);
    setNavOpen(false);
    setActiveIdx(Math.max(0, Math.min(t.questions.length - 1, n)));
    bodyRef.current?.scrollTo({ top: 0 });
  }

  async function choose(qid: string, letter: string) {
    setT((p) => ({ ...p, questions: p.questions.map((q) => (q.id === qid ? { ...q, chosen: letter } : q)) }));
    const r = await fetch(`/api/sat/tests/${t.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "answer", questionId: qid, chosen: letter }),
    }).catch(() => null);
    if (!r?.ok) setError("Your answer didn't save. Pick it again to retry.");
    else setError(null);
  }
  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/sat/tests/${t.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "submitModule" }),
      });
      if (!r.ok) return setError("The module didn't submit. Your answers are saved, so try again.");
      const g = await fetch(`/api/sat/tests/${t.id}`).then((x) => x.json());
      setT(g.test);
      router.refresh();
    } catch {
      setError("The module didn't submit. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  /* drag the divider between passage and question */
  function startDrag(e: React.PointerEvent<HTMLButtonElement>) {
    const box = paneRef.current?.getBoundingClientRect();
    if (!box) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => setSplit(Math.min(70, Math.max(30, ((ev.clientX - box.left) / box.width) * 100)));
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  if (t.status === "DONE" || t.status === "DIAGNOSTIC") {
    if (exam && t.section === "RW") return <ExamBreak testId={t.id} result={<TestResult t={t} />} />;
    return <TestResult t={t} />;
  }

  const n = t.questions.length;
  const q = t.questions[activeIdx];
  const answeredCount = t.questions.filter((x) => x.chosen).length;
  const unansweredCount = n - answeredCount;
  const flaggedCount = t.questions.filter((x) => flagged[x.id]).length;
  const remainingSec = clock.remaining;
  const lowTime = remainingSec <= 300;
  const timeUp = remainingSec === 0;
  const lastModule = t.module === 2;
  const submitLabel = unansweredCount === 0 ? (lastModule ? "Finish this section" : "Submit module 1") : "Submit with blanks";
  const qStruck = q ? (struckByQ[q.id] ?? {}) : {};
  const sectionNo = exam && t.section === "MATH" ? 2 : 1;
  const sectionTitle = `${exam ? `Section ${sectionNo}: ` : ""}${SECTION_NAME[t.section]}`;
  const minutes = Math.round(moduleSeconds / 60);

  const exitDialog = (
    <Dialog
      open={exitOpen}
      onOpenChange={setExitOpen}
      title="Leave the test?"
      description="Your answers are saved. The timer keeps running, so come back soon to finish this module."
      footer={
        <>
          <Button variant="secondary" onClick={() => setExitOpen(false)}>
            Keep testing
          </Button>
          <Button asChild>
            <Link href="/sat/tests">Leave the test</Link>
          </Button>
        </>
      }
    />
  );

  /* Directions before each module; the timer starts on Start. */
  if (!clock.started) {
    return (
      <ExamFrame label="Practice test">
        <div className="flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6">
          <span className="text-sm font-semibold text-ink">{sectionTitle}</span>
          <Button variant="ghost" size="sm" onClick={() => setExitOpen(true)}>
            Leave
          </Button>
        </div>
        <ExamCard kicker={t.module === 1 ? (exam && t.section === "MATH" ? "Break is over" : "Directions") : "Module 1 is done"} title={`${SECTION_NAME[t.section]}, module ${t.module} of 2`}>
          <Facts items={[["Questions", String(n)], ["Time", `${minutes} min`], ["Calculator", t.section === "MATH" ? "Yes" : "No"]]} />
          <p className="text-body text-ink-2">
            {t.module === 2
              ? `${t.route === "HARD" ? "How you did in module 1 decided this module: it's the harder one." : t.route ? "How you did in module 1 decided this module." : ""} ${DIRECTIONS[t.section]}`.trim()
              : DIRECTIONS[t.section]}
          </p>
          <p className="text-label text-muted-foreground">The timer starts when you press Start and keeps running if you leave.</p>
          <Button size="lg" className="w-full" onClick={clock.start}>
            Start module {t.module}
            <ArrowRight aria-hidden="true" />
          </Button>
        </ExamCard>
        {exitDialog}
      </ExamFrame>
    );
  }

  const closeCalc = () => setTool(null);
  const toolPanel =
    tool === "ref" ? (
      <ToolPanel title="Reference sheet" onClose={() => setTool(null)} className="mb-6">
        <ReferenceSheet />
      </ToolPanel>
    ) : null;

  const question = q ? (
    <div className="min-w-0 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-border pb-2">
        <div className="flex items-center gap-2">
          <span className="grid h-7 min-w-7 place-items-center rounded-[6px] bg-ink px-1.5 text-sm font-semibold text-white tabular-nums">{activeIdx + 1}</span>
          <h2 id={`tq-${activeIdx}`} className="sr-only">
            Question {activeIdx + 1}
          </h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => toggleFlag(q.id)}
          aria-pressed={Boolean(flagged[q.id])}
          className={cn(flagged[q.id] && "text-ink")}
        >
          <Flag className={cn("size-4", flagged[q.id] && "text-warn-dot")} filled={Boolean(flagged[q.id])} aria-hidden="true" />
          {flagged[q.id] ? "Marked" : "Mark for review"}
        </Button>
      </div>
      <HighlightText text={q.stem} marks={marks[`${q.id}:s`] ?? []} active={hlMode} onChange={setMarksFor(`${q.id}:s`)} className="whitespace-pre-line text-lead font-medium text-ink" />
      <AnswerGroup
        value={q.chosen ?? ""}
        onValueChange={(v) => {
          if (!qStruck[v]) void choose(q.id, v);
        }}
        aria-label={`Question ${activeIdx + 1} choices`}
      >
        {q.choices.map((c, k) => {
          const letter = LETTERS[k];
          const isStruck = Boolean(qStruck[letter]);
          return (
            <div key={letter} className="flex items-stretch gap-1.5">
              <div className="min-w-0 flex-1">
                <AnswerChoice value={letter} letter={letter} className={cn(isStruck && "text-muted-foreground opacity-60")}>
                  <span className={cn(isStruck && "line-through decoration-ink/50 decoration-[1.5px]")}>{c}</span>
                </AnswerChoice>
              </div>
              {crossMode ? (
                <CrossOutKey
                  letter={letter}
                  struck={isStruck}
                  onToggle={() => toggleStrike(q.id, letter)}
                  label={isStruck ? `Restore choice ${letter} on question ${activeIdx + 1}` : `Cross out choice ${letter} on question ${activeIdx + 1}`}
                />
              ) : null}
            </div>
          );
        })}
      </AnswerGroup>
      {error ? (
        <p role="alert" className="text-sm text-bad-dark">
          {error}
        </p>
      ) : null}
    </div>
  ) : null;

  return (
    <ExamFrame label="Practice test">
      {/* Top bar: section and directions, the timer, the tools */}
      <div className="grid h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b px-3 sm:px-6">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">
            {sectionTitle}
            <span className="font-normal text-muted-foreground max-sm:hidden"> · Module {t.module} of 2</span>
          </p>
          <button
            type="button"
            onClick={() => setDirOpen((o) => !o)}
            aria-expanded={dirOpen}
            className="inline-flex min-h-6 cursor-pointer items-center gap-1 text-label font-medium text-ink-2 hover:text-ink"
          >
            Directions
            <ChevronDown aria-hidden="true" className={cn("size-3.5 transition-transform", dirOpen && "rotate-180")} />
          </button>
        </div>
        <div className="flex flex-col items-center">
          {!timerHidden ? <TimerReadout sec={remainingSec} low={lowTime} label="Time left in this module" /> : <span className="text-label text-muted-foreground">Timer hidden</span>}
          <button type="button" onClick={() => setTimerHidden((h) => !h)} className="cursor-pointer rounded-full px-2 text-caption font-medium text-muted-foreground hover:text-ink">
            {timerHidden ? "Show" : "Hide"}
          </button>
        </div>
        <div className="flex items-center justify-end" role="toolbar" aria-label="Test tools">
          {t.section === "MATH" ? (
            <>
              <ToolButton icon={Calculator} label="Calculator" pressed={tool === "calc"} onClick={() => setTool(tool === "calc" ? null : "calc")} />
              <ToolButton icon={Formula} label="Reference" pressed={tool === "ref"} onClick={() => setTool(tool === "ref" ? null : "ref")} />
            </>
          ) : null}
          {t.section === "RW" ? <ToolButton icon={Highlighter} label="Highlight" pressed={hlMode} onClick={() => setHlMode((m) => !m)} /> : null}
          <ToolButton icon={Strikethrough} label="Cross out answers" pressed={crossMode} onClick={() => setCrossMode((m) => !m)} />
          <BarDivider />
          <Button variant="ghost" size="sm" onClick={() => setExitOpen(true)}>
            Leave
          </Button>
        </div>
      </div>

      {dirOpen ? (
        <div className="shrink-0 border-b bg-subtle px-4 py-3 sm:px-6">
          <p className="mx-auto max-w-3xl text-sm text-ink-2">{DIRECTIONS[t.section]}</p>
        </div>
      ) : null}

      {timeUp ? (
        <p role="status" className="flex shrink-0 items-center justify-center gap-2 bg-bad-bg py-2 text-sm font-medium text-bad-dark">
          Time is up. Review your answers and submit this module.
        </p>
      ) : null}

      {/* Body */}
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-auto">
        {reviewing ? (
          /* Check your work, as on test day */
          <section aria-labelledby="check-title" className="mx-auto max-w-2xl space-y-5 px-4 py-8 sm:py-12" data-testid="test-review">
            <div className="space-y-1 text-center">
              <h2 id="check-title" className="text-[28px] leading-9 font-semibold tracking-[-.02em] text-ink">
                Check your work
              </h2>
              <p className="text-sm text-ink-2">Pick a question to go back to it, or submit when you&apos;re ready.</p>
            </div>
            <dl className="grid grid-cols-3 divide-x rounded-[20px] bg-white py-4 shadow-[0_0_0_1px_var(--border)]">
              {[
                ["Answered", answeredCount],
                ["Unanswered", unansweredCount],
                ["Marked", flaggedCount],
              ].map(([label, v]) => (
                <div key={label} className="flex flex-col items-center gap-0.5 px-2">
                  <dt className="text-label text-muted-foreground">{label}</dt>
                  <dd className="text-[22px] font-medium tracking-[-.02em] text-ink tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_var(--border)]">
              <p className="mb-3 text-sm font-semibold text-ink">
                {SECTION_NAME[t.section]}, module {t.module}
              </p>
              <NavGrid t={t} flagged={flagged} current={-1} onPick={go} />
            </div>
            {error ? (
              <p role="alert" className="text-sm text-bad-dark">
                {error}
              </p>
            ) : null}
            <div className="flex flex-col items-center gap-3">
              <Button size="lg" onClick={submit} disabled={busy} aria-busy={busy} className="w-full sm:w-auto">
                {submitLabel}
              </Button>
              {unansweredCount > 0 ? (
                <p className="text-label text-muted-foreground tabular-nums">{unansweredCount} unanswered. Blank answers count as wrong.</p>
              ) : null}
            </div>
          </section>
        ) : q ? (
          /* Questions switch instantly, as in Bluebook (motion spec: no motion inside timed questions). */
          <article key={q.id} aria-labelledby={`tq-${activeIdx}`} className="h-full">
              {q.passage ? (
                <div ref={paneRef} className="flex h-full flex-col lg:flex-row">
                  <div className="min-w-0 overflow-auto px-4 py-6 sm:px-8 lg:h-full lg:py-10" style={{ flexBasis: `${split}%` }}>
                    <HighlightText testId="test-passage" text={q.passage} marks={marks[`${q.id}:p`] ?? []} active={hlMode} onChange={setMarksFor(`${q.id}:p`)} className="mx-auto max-w-[62ch] whitespace-pre-line text-body leading-[28px] text-ink" />
                  </div>
                  <button
                    type="button"
                    aria-label="Resize the passage and question"
                    onPointerDown={startDrag}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowLeft") setSplit((s) => Math.max(30, s - 5));
                      if (e.key === "ArrowRight") setSplit((s) => Math.min(70, s + 5));
                    }}
                    className="group relative hidden w-3 shrink-0 cursor-col-resize items-center justify-center bg-subtle outline-none focus-visible:bg-sky-bg lg:flex"
                  >
                    <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border" />
                    <span aria-hidden="true" className="relative h-10 w-1.5 rounded-full bg-input group-hover:bg-ink-2" />
                  </button>
                  <div className="min-w-0 flex-1 overflow-auto border-t px-4 py-6 sm:px-8 lg:h-full lg:border-t-0 lg:py-10">
                    <div className="mx-auto max-w-[62ch]">{question}</div>
                  </div>
                </div>
              ) : (
                <div className="mx-auto max-w-3xl px-4 py-6 sm:px-8 lg:py-10">
                  {toolPanel}
                  {question}
                </div>
              )}
          </article>
        ) : null}
      </div>

      {/* Bottom bar: who, the navigator, Back and Next */}
      <div className="relative shrink-0 border-t bg-white">
        <AnimatePresence initial={false}>
          {navOpen && !reviewing ? (
            <motion.div
              id="test-navigator"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2, ease: EASE }}
              className="absolute bottom-full left-1/2 mb-3 w-[min(520px,calc(100vw-24px))] -translate-x-1/2 rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-lg)]"
            >
              <nav aria-label="Question navigator">
                <p className="mb-3 text-sm font-semibold text-ink">
                  {SECTION_NAME[t.section]}, module {t.module}
                </p>
                <NavGrid t={t} flagged={flagged} current={activeIdx} onPick={go} />
              </nav>
              <div className="mt-4 border-t pt-3 text-center">
                <Button variant="secondary" size="sm" onClick={() => setReviewing(true)}>
                  <ListChecks aria-hidden="true" />
                  Check your work
                </Button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="grid h-16 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 sm:px-6">
          <span className="truncate text-label font-medium text-muted-foreground max-sm:hidden">Caliber practice test</span>
          <span className="sm:hidden" />
          <Button
            variant="secondary"
            onClick={() => (reviewing ? go(activeIdx) : setNavOpen((o) => !o))}
            aria-expanded={reviewing ? undefined : navOpen}
            aria-controls={reviewing ? undefined : "test-navigator"}
            className="tabular-nums"
          >
            {reviewing ? (
              <>
                <ArrowLeft aria-hidden="true" />
                Back to questions
              </>
            ) : (
              <>
                Question {activeIdx + 1} of {n}
                <ChevronDown aria-hidden="true" className={cn("transition-transform duration-200", !navOpen && "rotate-180")} />
              </>
            )}
          </Button>
          <div className="flex items-center justify-end gap-2">
            {!reviewing ? (
              <>
                <Button variant="secondary" onClick={() => go(activeIdx - 1)} disabled={activeIdx === 0}>
                  <span className="max-sm:sr-only">Back</span>
                  <ArrowLeft aria-hidden="true" className="sm:hidden" />
                </Button>
                {activeIdx < n - 1 ? (
                  <Button onClick={() => go(activeIdx + 1)}>
                    <span className="max-sm:sr-only">Next</span>
                    <ArrowRight aria-hidden="true" className="sm:hidden" />
                  </Button>
                ) : (
                  <Button onClick={() => setReviewing(true)}>Review</Button>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Math tools float over the question on a passage layout too */}
      {toolPanel && q?.passage ? <div className="fixed top-20 right-4 z-[61] w-[min(420px,calc(100vw-32px))]">{toolPanel}</div> : null}
      {exitDialog}
      {tool === "calc" ? <DesmosWindow onClose={closeCalc} /> : null}
    </ExamFrame>
  );
}

/* The 10-minute break between Reading and Writing and Math, in a full test. */
function ExamBreak({ testId, result }: { testId: string; result: React.ReactNode }) {
  const router = useRouter();
  const clock = useModuleClock(testId, 99, 10 * 60, true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showResult, setShowResult] = React.useState(false);
  React.useEffect(() => {
    if (!clock.started) clock.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock.started]);

  async function resume() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/sat/tests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ section: "MATH", length: "full" }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 402) return setError("plan");
      if (!r.ok) return setError("Math didn't start. Try again.");
      router.push(`/sat/tests/${d.id}?exam=1`);
    } catch {
      setError("Math didn't start. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (showResult) return <>{result}</>;
  return (
    <ExamFrame label="Break">
      <div className="flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6">
        <span className="text-sm font-semibold text-ink">Break</span>
        <Button variant="ghost" size="sm" onClick={() => setShowResult(true)}>
          See Reading and Writing result
        </Button>
      </div>
      <ExamCard kicker="Reading and Writing is done" title="Take a 10-minute break">
        <div className="text-center">
          <div className="text-[56px] leading-[60px] font-semibold tracking-[-0.03em] text-ink tabular-nums" role="timer" aria-label="Break time left">
            {formatClock(clock.remaining)}
          </div>
          <p className="mt-2 text-body text-ink-2">Stand up, drink some water, rest your eyes. Math comes next: 2 modules, 35 minutes each.</p>
        </div>
        {error === "plan" ? (
          <div className="space-y-3 rounded-[16px] bg-warn-bg p-4">
            <p className="text-sm text-warn">Your plan includes one practice test, so the Math section isn&apos;t part of it.</p>
            <Button asChild variant="secondary" size="sm">
              <Link href="/settings/plan">See plans</Link>
            </Button>
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-bad-dark">
            {error}
          </p>
        ) : null}
        <Button size="lg" className="w-full" onClick={() => void resume()} disabled={busy || error === "plan"} aria-busy={busy}>
          {clock.remaining === 0 ? "Start Math" : "Resume testing now"}
          <ArrowRight aria-hidden="true" />
        </Button>
      </ExamCard>
    </ExamFrame>
  );
}

/* The finished test: estimate first, then every question with its answer and explanation. */
function TestResult({ t }: { t: T }) {
  const right = t.questions.filter((q) => q.chosen === q.answer).length;
  const total = t.questions.length;
  const missed = total - right;
  // A range, not one number (issue 63): fewer questions, wider range.
  const range = t.scoreEstimate != null ? scoreRange(t.scoreEstimate, total) : null;
  const domains = domainReport(t.questions.filter((q) => q.skill).map((q) => ({ skill: q.skill!, correct: q.chosen === q.answer })));
  return (
    <div className="space-y-4" data-testid="test-done">
      <div className="grid gap-3 md:grid-cols-3">
        <Tile title={`${SECTION_NAME[t.section]} estimate`} icon={Exam} className="md:col-span-2">
          <Big unit="of 800">{range ? `${range.low}\u2013${range.high}` : "—"}</Big>
          <div className="space-y-2">
            <div role="img" aria-label={`${right} of ${total} correct`} className="relative h-1.5 overflow-hidden rounded-full bg-track">
              <Grow to={total ? (right / total) * 100 : 0} className="bg-ink" />
            </div>
            <p className="text-label text-muted-foreground tabular-nums">
              {right} of {total} correct. A range, because {total} questions can only narrow your score so far. An estimate from practice, not an official score.
            </p>
          </div>
        </Tile>
        <Tile title="Next" icon={Clipboard}>
          <p className="text-sm text-ink-2">
            {missed > 0 ? `${missed} missed ${missed === 1 ? "question is" : "questions are"} in your review queue.` : "Nothing missed. Nice work."}
          </p>
          <div className="mt-auto flex flex-wrap gap-2">
            {missed > 0 ? (
              <Button asChild size="sm">
                <Link href="/sat/review">Review missed</Link>
              </Button>
            ) : null}
            <Button asChild variant="secondary" size="sm">
              <Link href="/sat/tests">All tests</Link>
            </Button>
          </div>
        </Tile>
      </div>
      {domains.length > 0 ? (
        <Tile title="By domain" icon={ListChecks}>
          <DomainTable rows={domains} practiceLinks />
        </Tile>
      ) : null}
      <Tile title="Questions" icon={ListChecks}>
        <ol className="-mt-1 flex flex-col divide-y">
          {t.questions.map((q, n) => {
            const ok = q.chosen === q.answer;
            return (
              <li key={q.id} className="py-3 last:pb-0">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start gap-3 rounded-lg outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                    <span className="w-6 shrink-0 pt-px text-sm font-medium text-muted-foreground tabular-nums">{n + 1}</span>
                    <ResultMark result={ok ? "right" : "wrong"} className="mt-px" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm text-ink">{q.stem}</span>
                      <span className="mt-0.5 block text-label text-muted-foreground tabular-nums">
                        {ok ? `You answered ${q.chosen}` : `You answered ${q.chosen ?? "nothing"} · Answer ${q.answer}`}
                      </span>
                    </span>
                    <ChevronDown aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                    <span className="sr-only">{ok ? "Correct" : "Incorrect"}. Show the explanation</span>
                  </summary>
                  <p className="mt-2 ml-[60px] text-sm leading-[22px] text-ink-2 max-sm:ml-9">{q.explanation}</p>
                </details>
              </li>
            );
          })}
        </ol>
      </Tile>
    </div>
  );
}

export function StartTest({ disabledReason }: { disabledReason: string | null }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [length, setLength] = React.useState<"short" | "full" | "exam">("short");
  const [section, setSection] = React.useState<"RW" | "MATH">("RW");
  async function start() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/sat/tests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(length === "exam" ? { section: "RW", length: "full" } : { section, length }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 402) return setError("plan");
      if (!r.ok) return setError("The test didn't start. Try again.");
      router.push(`/sat/tests/${d.id}${length === "exam" ? "?exam=1" : ""}`);
    } catch {
      setError("The test didn't start. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  const lengthLine =
    length === "exam"
      ? "Reading and Writing, a 10-minute break, then Math: 4 timed modules, about 2 hours 14 minutes, as on test day."
      : length === "short"
      ? "2 short modules of 4 questions, 10 minutes each."
      : section === "RW"
        ? "2 timed modules of up to 27 questions, 32 minutes each, as on test day."
        : "2 timed modules of up to 22 questions, 35 minutes each, as on test day.";

  if (disabledReason || error === "plan") {
    return (
      <Tile title="Start a practice test" icon={Lock}>
        <p className="text-sm text-ink-2" data-testid="test-locked">
          {disabledReason ?? "The free plan includes one practice test, and you have used it."}
        </p>
        <div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/settings/plan">See plans</Link>
          </Button>
        </div>
      </Tile>
    );
  }
  return (
    <Tile title="Start a practice test" icon={Play}>
      <div className="grid gap-4 sm:grid-cols-2">
        {length !== "exam" ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label font-medium text-muted-foreground">Section</span>
          <Segmented
            label="Section"
            value={section}
            onChange={setSection}
            className="w-full [&>*]:flex-1 [&>*]:justify-center"
            options={[
              { value: "RW", label: "Reading and Writing" },
              { value: "MATH", label: "Math" },
            ]}
          />
        </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-label font-medium text-muted-foreground">Sections</span>
            <p className="flex min-h-10 items-center text-sm font-medium text-ink">Reading and Writing, then Math</p>
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label font-medium text-muted-foreground">Length</span>
          <Segmented
            label="Test length"
            value={length}
            onChange={setLength}
            className="w-full [&>*]:flex-1 [&>*]:justify-center"
            options={[
              { value: "short", label: "Quick" },
              { value: "full", label: "One section" },
              { value: "exam", label: "Full test" },
            ]}
          />
        </div>
      </div>
      <p className="text-sm text-ink-2" aria-live="polite">
        {lengthLine} The first module decides how hard the second one is.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void start()} disabled={busy} aria-busy={busy} className="max-sm:w-full">
          <Play aria-hidden="true" />
          Start test
        </Button>
        {error ? (
          <p role="alert" className="text-sm text-bad-dark">
            {error}
          </p>
        ) : null}
      </div>
    </Tile>
  );
}

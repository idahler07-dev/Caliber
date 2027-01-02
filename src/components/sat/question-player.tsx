"use client";
/*
 * The practice and review question player, rebuilt for Caliber's Graphite + Tangerine palette:
 * - Clean non-circular toolbar controls (unified timer pill, rounded-square cross-out toggle)
 * - Official-layout draggable/sheet Reference Sheet with all 10 shape illustrations
 * - Interactive expandable/collapsible Question Navigator sheet ("1 of 5 ▾") with grid + scrollable list
 * - Full per-question state preservation across the set
 * - Safe rich HTML/SVG/table/MathML rendering via MathText + plain-text Ask Cal links
 */
import * as React from "react";
import Link from "next/link";
import { MathText } from "./math-text";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Chip, Input, ResultMark, Textarea } from "@/components/ui/controls";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import {
  Bookmark,
  Calculator,
  Chat,
  ChevronDown,
  Close,
  Eye,
  EyeSlash,
  Flag,
  Formula,
  Lightbulb,
  Pause,
  Pencil,
  Play,
  Strikethrough,
} from "@/components/ui/icons";
import type { Icon as IconType } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { satHtmlToPlainText } from "@/lib/sat/rich-html";
import { ReferenceSheet } from "./calculator";
import { ReferenceSheetWindow } from "./reference-sheet";
import { DesmosWindow } from "./desmos-window";
import { BarDivider, CrossOutKey, QuestionSkeleton, TimerReadout, ToolButton, ToolPanel, formatClock } from "./parts";
import { useDialogFocus, useEscapeLayer } from "./escape-stack";
import { sectionOf, skillBySlug } from "@/lib/sat/skills";

export type PlayerQuestion = {
  id: string;
  skill: string;
  difficulty: number;
  passage: string | null;
  stem: string;
  choices: string[];
};
type Result = { correct: boolean; answer: string; explanation: string; attemptId: string };

const LETTERS = ["A", "B", "C", "D"];
const LEVEL = ["", "Easy", "Medium", "Hard"];
const CAUSES: { id: string; label: string }[] = [
  { id: "concept", label: "I did not know the idea" },
  { id: "careless", label: "Careless mistake" },
  { id: "time", label: "Ran out of time" },
  { id: "guess", label: "I guessed" },
];

export const flagKey = (userId: string) => "caliber:sat:flags:" + userId;
const notesKey = (userId: string) => "caliber:sat:notes:" + userId;

function readStorageMap<T>(key: string): Record<string, T> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, T>) : {};
  } catch {
    return {};
  }
}

function writeStorageMap<T>(key: string, map: Record<string, T>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
}

/* Difficulty as three small bars, filled to the level. */
function LevelBars({ level }: { level: number }) {
  return (
    <span role="img" aria-label={`${LEVEL[level] ?? "Unrated"} difficulty`} className="inline-flex items-end gap-[2px]">
      {[1, 2, 3].map((n) => (
        <span key={n} className={cn("w-[3px] rounded-full", n <= level ? "bg-ink-2" : "bg-line")} style={{ height: 4 + n * 3 }} />
      ))}
    </span>
  );
}

export function readFlags(userId: string) {
  return readStorageMap<boolean>(flagKey(userId));
}

export function QuestionPlayer({
  userId,
  onReturnToReview,
  source,
  mode,
  onEmpty,
  layout = "inline",
  onExit,
}: {
  userId: string;
  onReturnToReview?: () => void;
  /** Fetches the next batch. Returns questions, or a 402 flag when the plan limit is hit. */
  source: () => Promise<{ questions: PlayerQuestion[]; limited?: boolean; left?: number }>;
  mode: "PRACTICE" | "REVIEW";
  onEmpty: React.ReactNode;
  /** "focus" is the full-window player: its own top bar, timer, navigator sheet, and bottom bar. */
  layout?: "inline" | "focus";
  /** Focus layout: leaves the player and goes back to the setup. */
  onExit?: () => void;
}) {
  const [queue, setQueue] = React.useState<PlayerQuestion[] | null>(null);
  const [limited, setLimited] = React.useState(false);
  const [loadFailed, setLoadFailed] = React.useState(false);
  const [i, setI] = React.useState(0);

  // Per-question state preserved when jumping around via the navigator sheet.
  const [answersById, setAnswersById] = React.useState<Record<string, string>>({});
  const [resultsById, setResultsById] = React.useState<Record<string, Result>>({});
  const [hintsById, setHintsById] = React.useState<Record<string, string>>({});
  const [causesById, setCausesById] = React.useState<Record<string, string>>({});
  const [reportedById, setReportedById] = React.useState<Record<string, boolean>>({});
  const [struckById, setStruckById] = React.useState<Record<string, Record<string, boolean>>>({});
  const [elapsedById, setElapsedById] = React.useState<Record<string, number>>({});

  const [checking, setChecking] = React.useState(false);
  const [hintBusy, setHintBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [explainOpen, setExplainOpen] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);
  const [finished, setFinished] = React.useState(false);
  const focus = layout === "focus";

  // Persistent flags & passage notes across sessions
  const [timerPaused, setTimerPaused] = React.useState(false);
  const [timerHidden, setTimerHidden] = React.useState(false);
  const [flaggedIds, setFlaggedIds] = React.useState<Record<string, boolean>>({});
  const [notesById, setNotesById] = React.useState<Record<string, string>>({});
  const [notesOpen, setNotesOpen] = React.useState(false);
  const [crossMode, setCrossMode] = React.useState(false);

  const started = React.useRef(Date.now());
  const activeMsRef = React.useRef(0);
  const activeSinceRef = React.useRef<number | null>(Date.now());
  const resultRef = React.useRef<HTMLDivElement>(null);
  const loadSeqRef = React.useRef(0);
  const hintBusyRef = React.useRef(false);

  React.useEffect(() => {
    setFlaggedIds(readFlags(userId));
    setNotesById(readStorageMap<string>(notesKey(userId)));
  }, [userId]);

  const load = React.useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setFinished(false);
    setLoadFailed(false);
    setQueue(null);
    setNavOpen(false);
    setExplainOpen(false);
    setCrossMode(false);
    setTimerPaused(false);
    setTool(null);
    setError(null);
    setAnswersById({});
    setResultsById({});
    setHintsById({});
    setCausesById({});
    setReportedById({});
    setStruckById({});
    setElapsedById({});
    try {
      const r = await source();
      if (loadSeqRef.current !== seq) return;
      setLimited(Boolean(r.limited));
      setQueue(r.questions);
      setI(0);
    } catch {
      if (loadSeqRef.current !== seq) return;
      setLoadFailed(true);
      setQueue([]);
    }
  }, [source]);

  React.useEffect(() => {
    void load();
  }, [load]);

  const q = queue?.[i];
  const isMathQuestion = q ? sectionOf(q.skill) === "MATH" : false;
  const chosen = q ? (answersById[q.id] ?? "") : "";
  const result = q ? (resultsById[q.id] ?? null) : null;
  const hint = q ? (hintsById[q.id] ?? null) : null;
  const cause = q ? (causesById[q.id] ?? null) : null;
  const reported = q ? Boolean(reportedById[q.id]) : false;
  const struck = React.useMemo(() => (q ? (struckById[q.id] ?? {}) : {}), [q, struckById]);
  const elapsedSec = q ? (elapsedById[q.id] ?? 0) : 0;

  useEscapeLayer(focus && navOpen, () => setNavOpen(false), 10);
  useEscapeLayer(focus && explainOpen && Boolean(result), () => setExplainOpen(false), 10);
  useEscapeLayer(focus && !finished && Boolean(onExit), () => onExit?.(), -10);
  useEscapeLayer(!focus && tool === "ref", () => setTool(null), 10);

  React.useEffect(() => {
    started.current = Date.now();
    activeMsRef.current = 0;
    activeSinceRef.current = Date.now();
    setError(null);
    setTimerPaused(false);
    setNotesOpen(false);
    setExplainOpen(false);
  }, [q?.id]);

  // Close math-only tools when moving to a Reading and Writing question.
  React.useEffect(() => {
    if (!isMathQuestion) setTool(null);
  }, [isMathQuestion]);

  // Accumulate active (unpaused) question time accurately.
  React.useEffect(() => {
    if (result || timerPaused) {
      if (activeSinceRef.current !== null) {
        activeMsRef.current += Math.max(0, Date.now() - activeSinceRef.current);
        activeSinceRef.current = null;
      }
    } else if (activeSinceRef.current === null) {
      activeSinceRef.current = Date.now();
    }
  }, [timerPaused, result]);

  /* Keyboard: 1-4 or A-D pick, X cross-out mode, F flag, Enter check / next. */
  const keysRef = React.useRef<(e: KeyboardEvent) => void>(() => {});
  React.useEffect(() => {
    if (!q || limited) return;
    const onKey = (e: KeyboardEvent) => keysRef.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [q, limited]);

  React.useEffect(() => {
    if (!q?.id || timerPaused || result) return;
    const qid = q.id;
    const id = window.setInterval(() => {
      setElapsedById((prev) => ({ ...prev, [qid]: (prev[qid] ?? 0) + 1 }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [q?.id, timerPaused, result]);

  // Move focus to the result so keyboard and screen reader users land on the feedback.
  React.useEffect(() => {
    if (result) resultRef.current?.focus();
  }, [result]);

  const shell = (node: React.ReactNode) =>
    focus ? (
      <FocusShell onExit={onExit}>
        <div className="mx-auto w-full max-w-[760px] px-5 py-10">{node}</div>
      </FocusShell>
    ) : (
      node
    );

  if (queue === null) return shell(<QuestionSkeleton />);
  if (limited) {
    return shell(
      <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]" data-testid="sat-limit">
        <EmptyState
          art="locked"
          title="That's today's free questions"
          line="They come back tomorrow. Plans with unlimited practice are on the plan page."
          action={
            <Button asChild variant="secondary">
              <Link href="/settings/plan">See plans</Link>
            </Button>
          }
        />
      </div>,
    );
  }
  if (loadFailed) {
    return shell(
      <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]">
        <ErrorState line="We couldn't load questions. Your answers so far are saved." onRetry={() => void load()} />
      </div>,
    );
  }
  if (!q) return shell(<>{onEmpty}</>);

  const isMath = isMathQuestion;
  const skillName = skillBySlug(q.skill)?.name ?? "SAT";
  const isFlagged = Boolean(flaggedIds[q.id]);
  const noteValue = notesById[q.id] ?? "";
  const showCross = crossMode && !result && q.choices.length > 0;
  const answeredCount = queue.filter((item) => Boolean(resultsById[item.id])).length;

  function setChosen(val: string) {
    if (!q) return;
    setAnswersById((prev) => ({ ...prev, [q.id]: val }));
  }

  function toggleFlag() {
    if (!q) return;
    const next = { ...flaggedIds, [q.id]: !isFlagged };
    if (!next[q.id]) delete next[q.id];
    setFlaggedIds(next);
    writeStorageMap(flagKey(userId), next);
  }

  function updateNote(text: string) {
    if (!q) return;
    const next = { ...notesById, [q.id]: text };
    if (!text.trim()) delete next[q.id];
    setNotesById(next);
    writeStorageMap(notesKey(userId), next);
  }

  function toggleStrike(letter: string) {
    if (!q) return;
    setStruckById((prev) => {
      const cur = prev[q.id] ?? {};
      return { ...prev, [q.id]: { ...cur, [letter]: !cur[letter] } };
    });
    if (chosen === letter) setChosen("");
  }

  function jumpTo(index: number) {
    if (!queue || index < 0 || index >= queue.length) return;
    setI(index);
    setNavOpen(false);
  }

  function advance() {
    if (!queue) return;
    if (i + 1 < queue.length) setI(i + 1);
    else if (focus) {
      setTool(null);
      setFinished(true);
    } else void load();
  }

  async function check() {
    if (!chosen || !q || checking || result || timerPaused) return;
    const qid = q.id;
    const activeTimeMs =
      activeMsRef.current + (activeSinceRef.current !== null ? Math.max(0, Date.now() - activeSinceRef.current) : 0);
    setError(null);
    setChecking(true);
    try {
      const res = await fetch("/api/sat/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          questionId: qid,
          chosen,
          timeMs: Math.max(elapsedSec * 1000, Math.round(activeTimeMs)),
          usedHint: hint !== null,
          mode,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 402) return setLimited(true);
      if (!res.ok) return setError("We couldn't check that answer. Try again.");
      setResultsById((prev) => ({ ...prev, [qid]: d }));
    } catch {
      setError("We couldn't check that answer. Check your connection and try again.");
    } finally {
      setChecking(false);
    }
  }

  keysRef.current = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") return;
    if (finished || tool === "calc" || document.querySelector('[role="dialog"][aria-modal="true"]')) return;
    const el = e.target as HTMLElement | null;
    if (el?.closest('[data-testid="calculator-window"]')) return;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    const key = e.key.toUpperCase();
    if (key === "ENTER") {
      if (el?.closest("button, a, [role=button]") && !(focus && el.closest('[role="radio"]'))) return;
      if (!result && timerPaused) return;
      e.preventDefault();
      if (result) advance();
      else void check();
      return;
    }
    if (focus && timerPaused) return;
    if (key === "F" || (focus && key === "M")) return toggleFlag();
    if (focus && key === "H" && !result && !checking && hint === null) return void showHint();
    if (result || checking || timerPaused || q.choices.length === 0) return;
    if (key === "X") return setCrossMode((c) => !c);
    const idx = "1234".indexOf(key) >= 0 ? "1234".indexOf(key) : "ABCD".indexOf(key);
    if (idx < 0 || idx >= q.choices.length) return;
    const letter = "ABCD"[idx];
    if (crossMode) return toggleStrike(letter);
    if (!struck[letter]) setChosen(letter);
  };

  async function showHint() {
    if (!q || hintBusyRef.current) return;
    const qid = q.id;
    hintBusyRef.current = true;
    setHintBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/sat/hint?questionId=${encodeURIComponent(qid)}`).catch(() => null);
      if (!r?.ok) {
        setError("Couldn't load the hint. Try again.");
        return;
      }
      const d = await r.json().catch(() => ({}));
      const text = typeof d.hint === "string" && d.hint.trim() ? d.hint : "No hint for this one.";
      setHintsById((prev) => ({ ...prev, [qid]: text }));
    } finally {
      hintBusyRef.current = false;
      setHintBusy(false);
    }
  }

  async function tag(c: string) {
    if (!result || !q) return;
    const qid = q.id;
    const prevCause = causesById[qid];
    setCausesById((prev) => ({ ...prev, [qid]: c }));
    try {
      const r = await fetch("/api/sat/error-cause", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ attemptId: result.attemptId, cause: c }),
      });
      if (!r.ok) throw new Error("tag_failed");
    } catch {
      setCausesById((prev) => {
        const next = { ...prev };
        if (prevCause === undefined) delete next[qid];
        else next[qid] = prevCause;
        return next;
      });
      setError("Couldn't save your tag. Try again.");
    }
  }

  async function report() {
    if (!q) return;
    const qid = q.id;
    const prevReported = reportedById[qid];
    setReportedById((prev) => ({ ...prev, [qid]: true }));
    try {
      const r = await fetch("/api/sat/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ questionId: qid }),
      });
      if (!r.ok) throw new Error("report_failed");
    } catch {
      setReportedById((prev) => {
        const next = { ...prev };
        if (prevReported === undefined) delete next[qid];
        else next[qid] = prevReported;
        return next;
      });
      setError("Couldn't send the report. Try again.");
    }
  }

  const last = i >= (queue?.length ?? 0) - 1;
  const plainStem = satHtmlToPlainText(q.stem, 240);
  const plainPassage = q.passage ? satHtmlToPlainText(q.passage, 350) : "";
  const plainChoices = q.choices.length > 0
    ? q.choices.map((c, idx) => `${LETTERS[idx]}. ${satHtmlToPlainText(c, 80)}`).join(" | ")
    : "";
  const preCheckPrompt = [
    `Help me with this SAT ${skillName} question, without giving the answer:`,
    plainPassage ? `Passage: ${plainPassage}` : "",
    `Question: ${plainStem}`,
    plainChoices ? `Choices: ${plainChoices}` : "",
  ].filter(Boolean).join("\n\n");
  const calHref = result
    ? `/cal?attempt=${encodeURIComponent(result.attemptId)}`
    : `/cal?q=${encodeURIComponent(preCheckPrompt)}`;

  const toolPanel =
    tool === "ref" ? (
      <ToolPanel title="Reference sheet" onClose={() => setTool(null)}>
        <ReferenceSheet />
      </ToolPanel>
    ) : null;

  const question = (
    <div className="min-w-0 space-y-4">
      <MathText as="p" className="max-w-[640px] whitespace-pre-line text-body-lg text-ink" text={q.stem} data-testid="stem" />
      {q.choices.length > 0 ? (
        <AnswerGroup value={chosen} onValueChange={(v) => !result && !checking && !struck[v] && setChosen(v)} aria-label="Answer choices">
          {q.choices.map((c, k) => {
            const letter = LETTERS[k];
            const r = result ? (letter === result.answer ? "right" : letter === chosen ? "wrong" : undefined) : undefined;
            const isStruck = Boolean(struck[letter]) && !result;
            return (
              <div key={letter} className="flex items-stretch gap-1.5">
                <div className="min-w-0 flex-1">
                  <AnswerChoice
                    value={letter}
                    letter={letter}
                    result={r}
                    resultLabel={r === "right" ? "Correct answer" : r === "wrong" ? "Your answer" : undefined}
                    disabled={Boolean(result) || checking}
                    dimmed={Boolean(result) && !r}
                    className={cn(isStruck && "text-muted-foreground opacity-60")}
                  >
                    <MathText className={cn(isStruck && "text-ink-faint line-through decoration-ink-faint")} text={c} />
                  </AnswerChoice>
                </div>
                {showCross ? (
                  <CrossOutKey
                    letter={letter}
                    struck={isStruck}
                    onToggle={() => toggleStrike(letter)}
                    label={isStruck ? `Restore choice ${letter}` : `Cross out choice ${letter}`}
                  />
                ) : null}
              </div>
            );
          })}
        </AnswerGroup>
      ) : (
        <div className="flex max-w-xs flex-col gap-1.5">
          <label htmlFor="grid-in-answer" className="text-sm font-semibold text-ink">
            Your answer
          </label>
          <Input
            id="grid-in-answer"
            type="text"
            inputMode="text"
            value={chosen}
            onChange={(e) => !result && !checking && setChosen(e.target.value)}
            disabled={Boolean(result) || checking}
            placeholder="403 or 3/4"
            aria-describedby="grid-in-hint"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) void check();
            }}
          />
          <p id="grid-in-hint" className="text-label text-muted-foreground">
            A whole number, a decimal or a fraction.
          </p>
        </div>
      )}

      {error ? (
        <p role="alert" className="text-sm text-bad-dark">
          {error}
        </p>
      ) : null}
      {hint && !result ? (
        <div className="flex gap-3 rounded-xl bg-subtle p-3.5" data-testid="hint">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="text-sm leading-[22px] text-ink-2">
            <span className="font-medium text-ink">Hint. </span>
            <MathText text={hint} />
          </div>
        </div>
      ) : null}

      {!result ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button variant="tactile" onClick={check} disabled={!chosen || checking || timerPaused} aria-busy={checking} className="max-sm:flex-1">
            Check answer
          </Button>
          <Button variant="ghost" onClick={() => void showHint()} disabled={hint !== null || hintBusy} aria-busy={hintBusy}>
            <Lightbulb aria-hidden="true" />
            Show hint
          </Button>
          {q.choices.length > 0 ? (
            <p className="ml-auto hidden text-xs text-muted-foreground lg:block" aria-hidden="true">
              <kbd className="font-sans">1–4</kbd> pick · <kbd className="font-sans">X</kbd> cross out · <kbd className="font-sans">F</kbd> flag ·{" "}
              <kbd className="font-sans">Enter</kbd> check
            </p>
          ) : null}
        </div>
      ) : (
        <div
          ref={resultRef}
          tabIndex={-1}
          className="space-y-4 rounded-[12px] bg-white p-5 shadow-[0_0_0_1px_var(--border)] outline-none max-sm:p-4"
          data-testid="result"
        >
          <p className={cn("flex items-center gap-2 text-body font-semibold", result.correct ? "text-ok-dark" : "text-bad-dark")}>
            <ResultMark result={result.correct ? "right" : "wrong"} />
            <span>{result.correct ? "Correct" : `Not quite. The answer is ${result.answer}.`}</span>
          </p>
          <MathText as="div" className="text-body text-ink-2" text={result.explanation} />
          {!result.correct ? (
            <fieldset className="space-y-2 border-t pt-4">
              <legend className="mb-2 text-label font-medium text-muted-foreground">Why did you miss it?</legend>
              <div className="flex flex-wrap gap-2">
                {CAUSES.map((c) => (
                  <Chip key={c.id} pressed={cause === c.id} onPressedChange={() => void tag(c.id)}>
                    {c.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
          ) : null}
          <div className="flex flex-wrap items-center gap-2 border-t pt-4">
            <Button variant="tactile" onClick={advance} className="max-sm:flex-1">
              {!last ? "Next question" : "More questions"}
            </Button>
            <Button asChild variant="secondary">
              <Link href={calHref}>
                <Chat aria-hidden="true" />
                Ask Cal about this question
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={report} disabled={reported} className="sm:ml-auto">
              {reported ? "Thanks, reported" : "Report a mistake"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );

  if (focus) {
    if (finished) {
      return (
        <FocusShell onExit={onExit}>
          <PracticeResults questions={queue} results={resultsById} onRestart={load} onReturnToReview={onReturnToReview}
            onReview={(index) => { setFinished(false); jumpTo(index); }} />
        </FocusShell>
      );
    }

    const choices =
      q.choices.length > 0 ? (
        <AnswerGroup value={chosen} onValueChange={(v) => !result && !checking && !struck[v] && setChosen(v)} aria-label="Answer choices" className="gap-3">
          {q.choices.map((c, k) => {
            const letter = LETTERS[k];
            const r = result ? (letter === result.answer ? "right" : letter === chosen ? "wrong" : undefined) : undefined;
            const isStruck = Boolean(struck[letter]) && !result;
            return (
              <div key={letter} className="flex items-stretch gap-2">
                <div className="min-w-0 flex-1">
                  <AnswerChoice
                    value={letter}
                    letter={letter}
                    result={r}
                    resultLabel={r === "right" ? "Correct answer" : r === "wrong" ? "Your answer" : undefined}
                    disabled={Boolean(result) || checking}
                    className={cn("min-h-[56px] rounded-[12px] font-passage text-[16px] leading-6", isStruck && "opacity-60")}
                  >
                    <MathText className={cn(isStruck && "text-ink-faint line-through decoration-ink-faint")} text={c} />
                  </AnswerChoice>
                </div>
                {showCross ? (
                  <CrossOutKey
                    letter={letter}
                    struck={isStruck}
                    onToggle={() => toggleStrike(letter)}
                    label={isStruck ? `Restore choice ${letter}` : `Cross out choice ${letter}`}
                    className="rounded-[12px] border border-line bg-surface"
                  />
                ) : null}
              </div>
            );
          })}
        </AnswerGroup>
      ) : (
        <div className="flex max-w-xs flex-col gap-1.5">
          <label htmlFor="grid-in-answer" className="text-sm font-medium text-ink">
            Your answer
          </label>
          <Input
            id="grid-in-answer"
            type="text"
            inputMode="text"
            value={chosen}
            onChange={(e) => !result && !checking && setChosen(e.target.value)}
            disabled={Boolean(result) || checking}
            placeholder="403 or 3/4"
            aria-describedby="grid-in-hint"
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) void check();
            }}
            className="h-14 w-40 text-xl tabular-nums"
          />
          <p id="grid-in-hint" className="text-label text-muted-foreground">
            A whole number, a decimal or a fraction.
          </p>
        </div>
      );

    const explanation = result ? satHtmlToPlainText(result.explanation, 300) : "";
    const reason = explanation.match(/^.{12,180}?[.!?](?=\s|$)/)?.[0];
    const work = (
      <div className="min-w-0">
        <div className="flex min-h-12 items-center gap-1.5 border-b border-line-subtle pb-1">
          <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-action text-[14px] font-semibold text-on-action tabular-nums">
            {i + 1}
          </span>
          <button
            type="button"
            onClick={toggleFlag}
            aria-pressed={isFlagged}
            aria-label={isFlagged ? "Marked for review" : "Mark for review"}
            className={cn(
              "inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-sm font-medium transition-colors",
              isFlagged ? "bg-win-tint text-win-ink" : "text-ink-2 hover:bg-surface hover:text-ink",
            )}
          >
            <Bookmark className={cn("size-4", isFlagged && "text-brand-deep")} filled={isFlagged} aria-hidden="true" />
            <span className="max-sm:sr-only">{isFlagged ? "Marked for review" : "Mark for review"}</span>
          </button>
          {q.choices.length > 0 ? (
            <button
              type="button"
              onClick={() => setCrossMode((m) => !m)}
              disabled={Boolean(result) || checking}
              aria-pressed={crossMode}
              aria-label="Cross out answers"
              title="Cross out answers (X)"
              className={cn(
                "ml-auto inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors disabled:cursor-default disabled:opacity-40",
                crossMode
                  ? "bg-action text-on-action hover:bg-action-hover"
                  : "border border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink",
              )}
            >
              <Strikethrough className="size-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <MathText as="p" className="mt-5 font-passage text-[17px] leading-7 whitespace-pre-line text-ink" text={q.stem} data-testid="stem" />
        <div className="mt-5">{choices}</div>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-bad-dark">
            {error}
          </p>
        ) : null}
        {hint && !result ? (
          <div className="mt-5 flex gap-3 rounded-[12px] border border-line-subtle bg-surface-2 p-4" data-testid="hint">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <div className="text-sm leading-[22px] text-ink-2">
              <span className="font-medium text-ink">Hint. </span>
              <MathText text={hint} />
            </div>
          </div>
        ) : null}
        {result ? (
          <div
            ref={resultRef}
            tabIndex={-1}
            data-testid="result"
            className="mt-5 border-t border-line-subtle pt-4 outline-none"
          >
            <p className={cn("flex items-center gap-2 text-lg font-semibold", result.correct ? "text-ok-ink" : "text-bad-ink")}>
              <ResultMark result={result.correct ? "right" : "wrong"} />
              {result.correct ? "Correct." : `Not quite. The answer is ${result.answer}.`}
            </p>
            {reason ? <p className="mt-2 text-sm leading-6 text-ink-2">{reason}</p> : null}
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setExplainOpen(true)} className="h-11 px-2">See why</Button>
              <Link href={calHref} className="hidden h-11 items-center px-2 text-sm font-medium text-ink-2 hover:underline sm:inline-flex">Ask Cal</Link>
            </div>
            {!result.correct ? (
              <fieldset className="mt-2">
                <legend className="mb-2 text-sm font-medium text-ink-2">Why did you miss it?</legend>
                <div className="flex flex-wrap gap-2 [&>button]:h-11 sm:[&>button]:h-9 [&>button]:after:inset-0">
                  {CAUSES.map((c) => (
                    <Chip key={c.id} pressed={cause === c.id} onPressedChange={() => void tag(c.id)}>
                      {c.id === "concept" ? "Didn't know it" : c.id === "careless" ? "Careless" : c.label}
                    </Chip>
                  ))}
                </div>
              </fieldset>
            ) : null}
          </div>
        ) : null}
      </div>
    );

    const pausedOverlay = timerPaused && !result ? (
      <div className="mx-auto flex min-h-[360px] w-full max-w-[460px] flex-col items-center justify-center px-5 py-16 text-center">
        <div className="rounded-[16px] border border-line bg-surface p-8 shadow-[var(--shadow-sm)]">
          <p className="text-[12px] font-medium tracking-[0.02em] text-ink-muted uppercase">Session paused</p>
          <p className="mt-2 text-[32px] leading-10 font-semibold text-ink tabular-nums">{formatClock(elapsedSec)}</p>
          <p className="mt-2 text-sm text-ink-2">Your progress and notes are saved. Resume whenever you&apos;re ready.</p>
          <Button onClick={() => setTimerPaused(false)} className="mt-6 h-12 rounded-[10px] px-6">
            Resume
          </Button>
        </div>
      </div>
    ) : null;

    return (
      <FocusShell
        key={q.id}
        onExit={onExit}
        top={
          timerHidden ? (
            <button
              type="button"
              onClick={() => setTimerHidden(false)}
              aria-label="Show timer"
              className="grid size-10 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-surface-2"
            >
              <Eye className="size-5" aria-hidden="true" />
            </button>
          ) : (
            <div className="inline-flex items-center">
              <span
                role="timer"
                aria-label="Time on this question"
                className="px-1.5 text-base font-semibold text-ink tabular-nums"
              >
                {formatClock(elapsedSec)}
              </span>
              <button
                type="button"
                onClick={() => { setTool(null); setTimerPaused((p) => !p); }}
                disabled={Boolean(result) || checking}
                aria-label={timerPaused ? "Resume timer" : "Pause timer"}
                title={timerPaused ? "Resume timer" : "Pause timer"}
                className="grid size-10 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink disabled:cursor-default disabled:opacity-40"
              >
                {timerPaused ? <Play className="size-3.5" filled aria-hidden="true" /> : <Pause className="size-3.5" filled aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setTimerHidden(true)}
                aria-label="Hide timer"
                title="Hide timer"
                className="grid size-10 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <EyeSlash className="size-5" aria-hidden="true" />
              </button>
            </div>
          )
        }
        tools={!timerPaused && (
          <>
            {q.passage ? <FocusTool icon={Pencil} label="Notes" pressed={notesOpen} onClick={() => setNotesOpen((o) => !o)} /> : null}
            {isMath ? (
              <>
                <FocusTool icon={Formula} label="Reference" pressed={tool === "ref"} onClick={() => setTool(tool === "ref" ? null : "ref")} />
                <FocusTool icon={Calculator} label="Calculator" pressed={tool === "calc"} onClick={() => setTool(tool === "calc" ? null : "calc")} />
              </>
            ) : null}
            <FocusTool icon={Lightbulb} label="Hint" onClick={() => void showHint()} disabled={hint !== null || hintBusy || Boolean(result)} />
          </>
        )}
        bottom={
          <div className="flex h-[72px] w-full items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setNavOpen((open) => !open)}
              aria-expanded={navOpen}
              aria-controls="question-nav-sheet"
              disabled={checking || timerPaused}
              data-testid="question-nav-trigger"
              className="inline-flex h-12 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 text-sm font-medium text-ink tabular-nums hover:bg-surface-2 disabled:opacity-50"
            >
              {i + 1} of {queue.length}
              <ChevronDown className={cn("size-4 motion-safe:transition-transform", navOpen && "rotate-180")} aria-hidden="true" />
            </button>
            <Button onClick={result ? advance : check} disabled={!chosen || checking || timerPaused} aria-busy={checking}
              className="h-12 rounded-xl px-5 max-sm:flex-1">
              {!result ? (onReturnToReview ? "Try again" : "Check") : last ? "See results" : "Next question"}
            </Button>
          </div>
        }
      >
        {pausedOverlay ? (
          pausedOverlay
        ) : q.passage ? (
          <div className="mx-auto grid w-full max-w-[1180px] gap-8 px-5 py-7 lg:grid-cols-2 lg:gap-0 lg:px-10 lg:py-8">
            <div className="min-w-0 space-y-4 lg:border-r lg:border-line-subtle lg:pr-10">
              <MathText as="div" className="font-passage text-[17px] leading-[30px] whitespace-pre-line text-ink" text={q.passage} />
              {notesOpen ? (
                <ToolPanel title="Notes" onClose={() => setNotesOpen(false)} className="bg-surface-2 shadow-none">
                  <Textarea
                    id={`note-${q.id}`}
                    aria-label="Notes on this passage"
                    rows={3}
                    value={noteValue}
                    onChange={(e) => updateNote(e.target.value)}
                    placeholder="The claim, a shift in tone, a key transition"
                  />
                </ToolPanel>
              ) : null}
            </div>
            <div className="min-w-0 lg:pl-10">{work}</div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[680px] px-5 py-7 md:py-10">{work}</div>
        )}

        <ReferenceSheetWindow open={tool === "ref"} onClose={() => setTool(null)} />
        {tool === "calc" ? <DesmosWindow onClose={() => setTool(null)} /> : null}

        <QuestionNavSheet
          open={navOpen}
          onClose={() => setNavOpen(false)}
          questions={queue}
          currentIndex={i}
          answeredCount={answeredCount}
          resultsById={resultsById}
          answersById={answersById}
          flaggedIds={flaggedIds}
          onSelect={jumpTo}
          onResults={() => { setNavOpen(false); setFinished(true); }}
        />

        <ExplanationDrawer open={explainOpen && Boolean(result)} onClose={() => setExplainOpen(false)}>
          {result ? (
            <div className="space-y-5">
              <p className="flex items-center gap-2 text-sm text-ink-2"><LevelBars level={q.difficulty} />{skillName}</p>
              <div className="rounded-[14px] border border-line p-3.5">
                <p className="text-[12px] font-medium text-ink-muted">Correct answer</p>
                <div className="mt-2 flex items-center gap-3 rounded-[10px] bg-ok-bg px-3 py-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok-ink text-[13px] font-semibold text-white">
                    {LETTERS.includes(result.answer) ? result.answer : "✓"}
                  </span>
                  <MathText className="font-passage text-[15px] text-ink" text={q.choices[LETTERS.indexOf(result.answer)] ?? result.answer} />
                </div>
              </div>
              <MathText as="div" className="text-[15px] leading-6 whitespace-pre-line text-ink-2" text={result.explanation} />
              <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-4">
                <Button asChild variant="secondary" size="sm">
                  <Link href={calHref}>
                    Ask Cal about it
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={report} disabled={reported} className="ml-auto">
                  {reported ? "Thanks, reported" : "Report a mistake"}
                </Button>
              </div>
            </div>
          ) : null}
        </ExplanationDrawer>
      </FocusShell>
    );
  }

  return (
    <div className="space-y-5" data-testid="player">
      {/* The tool bar: where you are on the left, the tools on the right */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b pb-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink tabular-nums">
            Question {i + 1} <span className="font-normal text-muted-foreground">of {queue.length}</span>
            {isFlagged ? (
              <span className="ml-2 inline-flex items-center gap-1 text-label font-medium text-win-ink">
                <Flag className="size-3.5 text-brand-deep" filled aria-hidden="true" />
                Marked
              </span>
            ) : null}
          </p>
          <p className="mt-0.5 flex items-center gap-2 text-label text-muted-foreground">
            <span className="truncate">{skillName}</span>
            <span aria-hidden="true">·</span>
            <LevelBars level={q.difficulty} />
            <span>{LEVEL[q.difficulty] ?? ""}</span>
          </p>
        </div>
        <div className="-mr-1 flex items-center" role="toolbar" aria-label="Question tools">
          {!timerHidden ? <TimerReadout sec={elapsedSec} label="Time on this question" /> : null}
          <ToolButton
            icon={timerPaused ? Play : Pause}
            label={timerPaused ? "Resume timer" : "Pause timer"}
            onClick={() => setTimerPaused((p) => !p)}
            disabled={Boolean(result) || checking}
          />
          <ToolButton icon={timerHidden ? Eye : EyeSlash} label={timerHidden ? "Show timer" : "Hide timer"} onClick={() => setTimerHidden((h) => !h)} />
          <BarDivider />
          <ToolButton icon={Flag} filled={isFlagged} label={isFlagged ? "Marked for review" : "Mark for review"} pressed={isFlagged} onClick={toggleFlag} />
          {q.choices.length > 0 ? (
            <ToolButton icon={Strikethrough} label="Cross out answers" pressed={crossMode} onClick={() => setCrossMode((m) => !m)} disabled={Boolean(result) || checking} />
          ) : null}
          {q.passage ? <ToolButton icon={Pencil} label={noteValue ? "Notes, saved" : "Notes"} pressed={notesOpen} onClick={() => setNotesOpen((o) => !o)} /> : null}
          {isMath ? (
            <>
              <ToolButton icon={Calculator} label="Calculator" pressed={tool === "calc"} onClick={() => setTool(tool === "calc" ? null : "calc")} />
              <ToolButton icon={Formula} label="Reference" pressed={tool === "ref"} onClick={() => setTool(tool === "ref" ? null : "ref")} />
            </>
          ) : null}
        </div>
      </div>

      {q.passage ? (
        /* Reading: the passage on the left, the question on the right (stacked on phone) */
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-0">
          <div className="min-w-0 space-y-4 lg:border-r lg:pr-8">
            <MathText as="div" className="whitespace-pre-line text-body leading-[26px] text-ink" text={q.passage} />
            {notesOpen ? (
              <ToolPanel title="Notes" onClose={() => setNotesOpen(false)} className="bg-subtle shadow-none">
                <Textarea
                  id={`note-${q.id}`}
                  aria-label="Notes on this passage"
                  rows={3}
                  value={noteValue}
                  onChange={(e) => updateNote(e.target.value)}
                  placeholder="The claim, a shift in tone, a key transition"
                />
                <p className="text-label text-muted-foreground">Saved on this device.</p>
              </ToolPanel>
            ) : null}
          </div>
          <div className="min-w-0 lg:pl-8">{question}</div>
        </div>
      ) : (
        /* Math and short questions: one column, the tools beside it on laptop */
        <div className={cn("grid gap-6", toolPanel && "lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]")}>
          {toolPanel ? <div className="min-w-0 lg:order-2">{toolPanel}</div> : null}
          <div className="min-w-0 max-w-3xl lg:order-1">{question}</div>
        </div>
      )}
      {q.passage && toolPanel ? toolPanel : null}
      {tool === "calc" ? <DesmosWindow onClose={() => setTool(null)} /> : null}
    </div>
  );
}

/* ---------- Focus player chrome ---------- */

function useLockScroll() {
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
}

/* The whole window, nothing else on screen: a top bar (exit, timer, tools), the question, a bottom bar. */
function PracticeResults({
  questions,
  results,
  onReview,
  onRestart,
  onReturnToReview,
}: {
  onReturnToReview?: () => void;
  questions: PlayerQuestion[];
  results: Record<string, Result>;
  onReview: (index: number) => void;
  onRestart: () => void;
}) {
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    heading.current?.focus();
  }, []);

  const skills = new Map<string, { correct: number; total: number }>();
  let correct = 0;
  let skipped = 0;
  for (const question of questions) {
    const attempt = results[question.id];
    const score = skills.get(question.skill) ?? { correct: 0, total: 0 };
    score.total++;
    if (!attempt) skipped++;
    else if (attempt.correct) {
      score.correct++;
      correct++;
    }
    skills.set(question.skill, score);
  }

  return (
    <section className="mx-auto w-full max-w-[600px] px-5 py-8 sm:py-16" aria-label="Practice results">
      <h2 ref={heading} tabIndex={-1} className="text-base font-medium text-ink-2 outline-none">Practice results</h2>
      <p className="mt-2 text-5xl font-semibold tracking-tight text-ink tabular-nums">
        {correct} of {questions.length}
      </p>
      <p className="mt-3 text-sm text-ink-2">
        {correct} correct · {questions.length - correct - skipped} incorrect · {skipped} skipped
      </p>
      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Review each question">
        {questions.map((question, index) => {
          const attempt = results[question.id];
          const state = !attempt ? "Skipped" : attempt.correct ? "Correct" : "Incorrect";
          return (
            <button
              type="button"
              key={question.id}
              aria-label={`Question ${index + 1}, ${state}`}
              title={state}
              onClick={() => onReview(index)}
              className={cn(
                "grid size-11 cursor-pointer place-items-center rounded-full border text-sm font-semibold tabular-nums",
                !attempt ? "border-dashed border-line-strong text-ink-2" :
                  attempt.correct ? "border-ok-line bg-ok-bg text-ok-ink" : "border-bad-line bg-bad-bg text-bad-ink",
              )}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
      <dl className="my-7 divide-y divide-line-subtle border-y border-line-subtle">
        {Array.from(skills, ([slug, score]) => (
          <div key={slug} className="flex items-center justify-between gap-4 py-4 text-sm">
            <dt>{skillBySlug(slug)?.name ?? slug}</dt>
            <dd className="shrink-0 font-medium tabular-nums">{score.correct} of {score.total}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-3 max-sm:flex-col">
        <Button onClick={onReturnToReview ?? onRestart} className="h-12">{onReturnToReview ? "Back to review" : "Practice another set"}</Button>
        <Button asChild variant="ghost" className="h-12"><Link href="/sat">Back to SAT</Link></Button>
      </div>
    </section>
  );
}

function FocusShell({
  onExit,
  top,
  tools,
  bottom,
  children,
}: {
  onExit?: () => void;
  top?: React.ReactNode;
  tools?: React.ReactNode;
  bottom?: React.ReactNode;
  children: React.ReactNode;
}) {
  useLockScroll();
  return (
    <div role="region" aria-label="Practice" className="fixed inset-0 z-[60] flex flex-col bg-surface" data-testid="player">
      <header className="grid min-h-14 shrink-0 grid-cols-[auto_1fr_auto] items-center border-b border-line-subtle px-2 md:min-h-[72px] md:grid-cols-[1fr_auto_1fr] md:px-5">
        <div className="flex items-center">
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              aria-label="Exit"
              className="grid size-11 cursor-pointer place-items-center rounded-full text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <Close className="size-5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <div className="flex justify-center max-[405px]:col-span-2 max-[405px]:pr-11">{top}</div>
        <div className="flex items-center justify-end empty:hidden max-[405px]:col-span-full max-[405px]:justify-center md:gap-1" role="toolbar" aria-label="Question tools">
          {tools}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {bottom ? (
        <footer className="shrink-0 border-t border-line-subtle bg-surface px-3 pb-[env(safe-area-inset-bottom)] sm:px-6 md:px-8">{bottom}</footer>
      ) : null}
    </div>
  );
}

/* A tool in the top bar: uniform rounded-square icon + label on desktop, crisp icon button on phone. */
function FocusTool({
  icon: I,
  label,
  pressed,
  onClick,
  disabled,
}: {
  icon: IconType;
  label: string;
  pressed?: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      aria-label={label}
      className={cn(
        "flex h-11 min-w-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[10px] px-2 text-ink-2 transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent md:h-12 md:min-w-[64px]",
        pressed && "bg-surface-2 text-ink shadow-[inset_0_0_0_1px_var(--line)]",
      )}
    >
      <I className="size-5" aria-hidden="true" />
      <span className="text-xs font-medium max-md:hidden">{label}</span>
    </button>
  );
}

/* Expandable/collapsible scrollable Question Navigator sheet (desktop popover, phone bottom sheet). */
function QuestionNavSheet({
  open,
  onClose,
  questions,
  currentIndex,
  answeredCount,
  resultsById,
  answersById,
  flaggedIds,
  onSelect,
  onResults,
}: {
  open: boolean;
  onClose: () => void;
  questions: PlayerQuestion[];
  currentIndex: number;
  answeredCount: number;
  resultsById: Record<string, Result>;
  answersById: Record<string, string>;
  flaggedIds: Record<string, boolean>;
  onSelect: (index: number) => void;
  onResults: () => void;
}) {
  const sheetRef = React.useRef<HTMLElement>(null);
  useDialogFocus(open, sheetRef);
  if (!open) return null;
  const allDone = questions.length > 0 && answeredCount === questions.length;
  return (
    <div className="fixed inset-0 z-[67]">
      <div aria-hidden="true" className="absolute inset-0 bg-[rgba(17,17,17,0.28)]" onClick={onClose} />
      <section
        ref={sheetRef}
        tabIndex={-1}
        id="question-nav-sheet"
        role="dialog"
        data-escape-managed="true"
        aria-modal="true"
        aria-label="Question navigator"
        className={cn(
          "absolute flex flex-col overflow-hidden border border-line bg-surface shadow-[var(--shadow-lg)]",
          "md:bottom-[84px] md:left-6 md:max-h-[min(480px,calc(100dvh-160px))] md:w-[380px] md:rounded-[16px]",
          "max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[76dvh] max-md:rounded-t-[20px] max-md:border-x-0 max-md:border-b-0",
        )}
      >
        <div aria-hidden="true" className="flex justify-center pt-2.5 md:hidden">
          <span className="h-1 w-9 rounded-full bg-line-strong/50" />
        </div>
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-line-subtle pr-2.5 pl-4">
          <div className="flex items-baseline gap-2">
            <h2 className="text-[15px] font-semibold text-ink">Questions</h2>
            <span className="text-[12.5px] text-ink-muted tabular-nums">
              {answeredCount} of {questions.length} checked
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close question list"
            className="grid size-8 cursor-pointer place-items-center rounded-[8px] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Close className="size-4" aria-hidden="true" />
          </button>
        </header>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 border-b border-line-subtle bg-surface-2/60 px-4 py-2 text-[12px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-action" aria-hidden="true" />
            Current
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-ok-dot" aria-hidden="true" />
            Correct
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-bad-dot" aria-hidden="true" />
            Missed
          </span>
          <span className="inline-flex items-center gap-1">
            <Bookmark className="size-3 text-brand-deep" filled aria-hidden="true" />
            Marked
          </span>
        </div>

        {/* Scrollable numbered boxes only (no question text previews) */}
        <div
          tabIndex={0}
          className="min-h-0 max-h-[min(360px,56dvh)] flex-1 overflow-y-auto p-4 pb-[calc(16px+env(safe-area-inset-bottom))] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/30"
        >
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
            {questions.map((item, idx) => {
              const res = resultsById[item.id];
              const isCurrent = idx === currentIndex;
              const isMarked = Boolean(flaggedIds[item.id]);
              const hasDraft = Boolean(answersById[item.id]) && !res;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(idx)}
                  aria-current={isCurrent ? "true" : undefined}
                  aria-label={`Question ${idx + 1}${res ? (res.correct ? ", correct" : ", missed") : hasDraft ? ", answered" : ""}${isMarked ? ", marked for review" : ""}`}
                  className={cn(
                    "relative flex h-11 cursor-pointer items-center justify-center rounded-[10px] border text-[14px] font-semibold tabular-nums transition-colors",
                    isCurrent
                      ? "border-action bg-action text-on-action"
                      : res?.correct
                        ? "border-ok-line bg-ok-bg text-ok-ink hover:opacity-90"
                        : res && !res.correct
                          ? "border-bad-line bg-bad-bg text-bad-ink hover:opacity-90"
                          : hasDraft
                            ? "border-action-line bg-action-tint text-ink hover:bg-surface-2"
                            : "border-line bg-surface text-ink hover:bg-surface-2",
                  )}
                >
                  {idx + 1}
                  {isMarked ? (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute top-1 right-1 size-2 rounded-full",
                        isCurrent ? "bg-brand" : "bg-brand-deep",
                      )}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {allDone ? (
          <div className="shrink-0 border-t border-line-subtle bg-surface-2/50 p-3">
            <Button onClick={onResults} className="h-10 w-full rounded-[10px]">
              See results
            </Button>
          </div>
        ) : null}
      </section>
    </div>
  );
}

/* The explanation: a panel that floats in from the right on laptop, a sheet from the bottom on phone. */
function ExplanationDrawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const drawerRef = React.useRef<HTMLElement>(null);
  useDialogFocus(open, drawerRef);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[66]">
      <div aria-hidden="true" className="absolute inset-0 cursor-default bg-[rgba(17,17,17,0.28)]" onClick={onClose} />
      <section
        ref={drawerRef}
        tabIndex={-1}
        role="dialog"
        data-escape-managed="true"
        aria-modal="true"
        aria-label="Explanation"
        className="absolute flex flex-col overflow-hidden bg-surface shadow-[0_0_0_1px_var(--line),var(--sh-lg)] max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[82dvh] max-md:rounded-t-[20px] md:top-3 md:right-3 md:bottom-3 md:w-[440px] md:rounded-[18px]"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line-subtle pr-2 pl-5">
          <h2 className="text-[16px] font-semibold text-ink">Explanation</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 cursor-pointer place-items-center rounded-[8px] text-ink-muted hover:bg-surface-2 hover:text-ink"
          >
            <Close className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 pb-[calc(20px+env(safe-area-inset-bottom))]">{children}</div>
      </section>
    </div>
  );
}

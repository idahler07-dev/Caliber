"use client";
/*
 * The practice and review question player, in the Quiet kit after Bluebook (design/SAT-SUITE-PLAN.md):
 * a thin bar with where you are and grey icon tools (timer, mark for review, cross out, notes,
 * calculator, reference); the passage on the left and the question on the right on laptop;
 * cross-out keys only while Cross out is on; one tactile Check answer; the kit's calm result.
 */
import * as React from "react";
import { MathText } from "./math-text";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Chip, Input, ResultMark, Textarea } from "@/components/ui/controls";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import {
  ArrowLeft,
  Bookmark,
  Calculator,
  Chat,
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
  ListChecks,
} from "@/components/ui/icons";
import type { Icon as IconType } from "@/components/ui/icons";
import { Cal } from "@/components/ui/cal";
import { cn } from "@/lib/utils";
import { ReferenceSheet } from "./calculator";
import { DesmosWindow } from "./desmos-window";
import { BarDivider, CrossOutKey, QuestionSkeleton, TimerReadout, ToolButton, ToolPanel, formatClock } from "./parts";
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

const FLAGS_KEY = "caliber:sat:flags";
const NOTES_KEY = "caliber:sat:notes";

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

/* Difficulty as three small bars, filled to the level (the kit's quiet way to show a level). */
function LevelBars({ level }: { level: number }) {
  return (
    <span role="img" aria-label={`${LEVEL[level] ?? "Unrated"} difficulty`} className="inline-flex items-end gap-[2px]">
      {[1, 2, 3].map((n) => (
        <span key={n} className={cn("w-[3px] rounded-full", n <= level ? "bg-ink-2" : "bg-input")} style={{ height: 4 + n * 3 }} />
      ))}
    </span>
  );
}

export function QuestionPlayer({
  source,
  mode,
  onEmpty,
  layout = "inline",
  onExit,
}: {
  /** Fetches the next batch. Returns questions, or a 402 flag when the plan limit is hit. */
  source: () => Promise<{ questions: PlayerQuestion[]; limited?: boolean; left?: number }>;
  mode: "PRACTICE" | "REVIEW";
  onEmpty: React.ReactNode;
  /** "focus" is the full-window player (OnePrep's quality bar): its own top bar, timer and bottom bar. */
  layout?: "inline" | "focus";
  /** Focus layout: leaves the player and goes back to the setup. */
  onExit?: () => void;
}) {
  const [queue, setQueue] = React.useState<PlayerQuestion[] | null>(null);
  const [limited, setLimited] = React.useState(false);
  const [loadFailed, setLoadFailed] = React.useState(false);
  const [i, setI] = React.useState(0);
  const [chosen, setChosen] = React.useState("");
  const [hint, setHint] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [checking, setChecking] = React.useState(false);
  const [cause, setCause] = React.useState<string | null>(null);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reported, setReported] = React.useState(false);
  const [explainOpen, setExplainOpen] = React.useState(false);
  const focus = layout === "focus";

  // Bluebook tools: elapsed timer, mark for review, notes on the passage, and cross out
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const [timerPaused, setTimerPaused] = React.useState(false);
  const [timerHidden, setTimerHidden] = React.useState(false);
  const [flaggedIds, setFlaggedIds] = React.useState<Record<string, boolean>>({});
  const [notesById, setNotesById] = React.useState<Record<string, string>>({});
  const [notesOpen, setNotesOpen] = React.useState(false);
  const [crossMode, setCrossMode] = React.useState(false);
  const [struck, setStruck] = React.useState<Record<string, boolean>>({});

  const started = React.useRef(Date.now());
  const resultRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setFlaggedIds(readStorageMap<boolean>(FLAGS_KEY));
    setNotesById(readStorageMap<string>(NOTES_KEY));
  }, []);

  const load = React.useCallback(async () => {
    setLoadFailed(false);
    setQueue(null);
    try {
      const r = await source();
      setLimited(Boolean(r.limited));
      setQueue(r.questions);
      setI(0);
    } catch {
      setLoadFailed(true);
      setQueue([]);
    }
  }, [source]);
  React.useEffect(() => {
    void load();
  }, [load]);

  const q = queue?.[i];
  React.useEffect(() => {
    started.current = Date.now();
    setChosen("");
    setHint(null);
    setResult(null);
    setCause(null);
    setReported(false);
    setError(null);
    setElapsedSec(0);
    setTimerPaused(false);
    setStruck({});
    setNotesOpen(false);
    setExplainOpen(false);
  }, [q?.id]);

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
    const id = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [q?.id, timerPaused, result]);

  // Move focus to the result so keyboard and screen reader users land on the explanation.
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

  const isMath = sectionOf(q.skill) === "MATH";
  const skillName = skillBySlug(q.skill)?.name ?? "SAT";
  const isFlagged = Boolean(flaggedIds[q.id]);
  const noteValue = notesById[q.id] ?? "";
  const showCross = crossMode && !result && q.choices.length > 0;

  function toggleFlag() {
    if (!q) return;
    const next = { ...flaggedIds, [q.id]: !isFlagged };
    if (!next[q.id]) delete next[q.id];
    setFlaggedIds(next);
    writeStorageMap(FLAGS_KEY, next);
  }

  function updateNote(text: string) {
    if (!q) return;
    const next = { ...notesById, [q.id]: text };
    if (!text.trim()) delete next[q.id];
    setNotesById(next);
    writeStorageMap(NOTES_KEY, next);
  }

  function toggleStrike(letter: string) {
    setStruck((prev) => ({ ...prev, [letter]: !prev[letter] }));
    if (chosen === letter) setChosen("");
  }

  function advance() {
    if (!queue) return;
    if (i + 1 >= queue.length) void load();
    else setI(i + 1);
  }

  async function check() {
    if (!chosen || !q || checking || result) return;
    setError(null);
    setChecking(true);
    try {
      const res = await fetch("/api/sat/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          questionId: q.id,
          chosen,
          timeMs: Date.now() - started.current,
          usedHint: hint !== null,
          mode,
        }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 402) return setLimited(true);
      if (!res.ok) return setError("We couldn't check that answer. Try again.");
      setResult(d);
    } catch {
      setError("We couldn't check that answer. Check your connection and try again.");
    } finally {
      setChecking(false);
    }
  }
  keysRef.current = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (focus && e.key === "Escape") {
      if (explainOpen) return setExplainOpen(false);
      if (tool) return setTool(null);
      return onExit?.();
    }
    if (document.querySelector('[role="dialog"]')) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
    const key = e.key.toUpperCase();
    if (key === "ENTER") {
      if (el?.closest("button, a, [role=button]")) return;
      e.preventDefault();
      if (result) advance();
      else void check();
      return;
    }
    if (key === "F") return toggleFlag();
    if (result || checking || q.choices.length === 0) return;
    if (key === "X") return setCrossMode((c) => !c);
    const idx = "1234".indexOf(key) >= 0 ? "1234".indexOf(key) : "ABCD".indexOf(key);
    if (idx < 0 || idx >= q.choices.length) return;
    const letter = "ABCD"[idx];
    if (crossMode) return toggleStrike(letter);
    if (!struck[letter]) setChosen(letter);
  };
  async function showHint() {
    if (!q) return;
    const r = await fetch(`/api/sat/hint?questionId=${encodeURIComponent(q.id)}`).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setHint(r?.ok ? d.hint : "No hint for this one.");
  }
  async function tag(c: string) {
    if (!result) return;
    setCause(c);
    await fetch("/api/sat/error-cause", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ attemptId: result.attemptId, cause: c }),
    }).catch(() => null);
  }
  async function report() {
    if (!q) return;
    setReported(true);
    await fetch("/api/sat/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ questionId: q.id }),
    }).catch(() => null);
  }
  const last = i >= (queue?.length ?? 0) - 1;
  const calHref = result
    ? `/cal?attempt=${encodeURIComponent(result.attemptId)}`
    : `/cal?q=${encodeURIComponent(`Help me with this SAT ${skillName} question, without giving the answer: ${q.stem.slice(0, 220)}`)}`;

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
                    className={cn(isStruck && "text-muted-foreground opacity-60")}
                  >
                    <MathText className={cn(isStruck && "text-ink-faint")} text={c} />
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
            inputMode="decimal"
            value={chosen}
            onChange={(e) => !result && !checking && setChosen(e.target.value)}
            disabled={Boolean(result) || checking}
            placeholder="403 or 3/4"
            aria-describedby="grid-in-hint"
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
          <p className="text-sm leading-[22px] text-ink-2">
            <span className="font-medium text-ink">Hint. </span>
            <MathText text={hint} />
          </p>
        </div>
      ) : null}

      {!result ? (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button variant="tactile" onClick={check} disabled={!chosen || checking} aria-busy={checking} className="max-sm:flex-1">
            Check answer
          </Button>
          <Button variant="ghost" onClick={showHint} disabled={hint !== null}>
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
          <MathText as="p" className="text-body text-ink-2" text={result.explanation} />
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
            {!last ? (
              <Button variant="tactile" onClick={advance} className="max-sm:flex-1">
                Next question
              </Button>
            ) : (
              <Button variant="tactile" onClick={advance} className="max-sm:flex-1">
                More questions
              </Button>
            )}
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
                    className={cn("rounded-[12px] font-passage text-[16px] leading-6", isStruck && "opacity-60")}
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
          <label htmlFor="grid-in-answer" className="text-sm font-medium text-ink">
            Your answer
          </label>
          <Input
            id="grid-in-answer"
            type="text"
            inputMode="decimal"
            value={chosen}
            onChange={(e) => !result && !checking && setChosen(e.target.value)}
            disabled={Boolean(result) || checking}
            placeholder="403 or 3/4"
            aria-describedby="grid-in-hint"
          />
          <p id="grid-in-hint" className="text-label text-muted-foreground">
            A whole number, a decimal or a fraction.
          </p>
        </div>
      );

    const work = (
      <div className="min-w-0">
        {/* Number, mark for review, report and cross out, as one quiet strip */}
        <div className="flex h-11 items-center gap-1 rounded-[10px] bg-surface-2 pr-1.5">
          <span className="grid h-11 min-w-11 place-items-center rounded-[10px] bg-action px-2 text-[17px] font-semibold text-on-action tabular-nums">{i + 1}</span>
          <button
            type="button"
            onClick={toggleFlag}
            aria-pressed={isFlagged}
            aria-label={isFlagged ? "Marked for review" : "Mark for review"}
            className="press ml-1 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] px-2 text-[14px] font-medium text-ink-2 hover:bg-surface-3 hover:text-ink"
          >
            <Bookmark className={cn("size-[18px]", isFlagged && "text-brand")} filled={isFlagged} aria-hidden="true" />
            <span className="max-sm:sr-only">{isFlagged ? "Marked for review" : "Mark for review"}</span>
          </button>
          <span className="ml-auto flex items-center gap-1 text-[12px] text-ink-muted max-sm:hidden">
            <LevelBars level={q.difficulty} />
            <span className="ml-1">{LEVEL[q.difficulty] ?? ""}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="max-w-[200px] truncate">{skillName}</span>
          </span>
          {q.choices.length > 0 ? (
            <button
              type="button"
              onClick={() => setCrossMode((m) => !m)}
              disabled={Boolean(result) || checking}
              aria-pressed={crossMode}
              aria-label="Cross out answers"
              title="Cross out answers (X)"
              className={cn(
                "press ml-1 grid size-8 cursor-pointer place-items-center rounded-full transition-colors duration-150 disabled:cursor-default disabled:opacity-40 max-sm:ml-auto",
                crossMode ? "bg-action text-on-action" : "text-ink-2 shadow-[inset_0_0_0_1.5px_var(--line-strong)] hover:text-ink",
              )}
            >
              <Strikethrough className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <MathText as="p" className="mt-5 font-passage text-[18px] leading-[30px] whitespace-pre-line text-ink max-sm:text-[17px] max-sm:leading-7" text={q.stem} data-testid="stem" />
        <div className="mt-5">{choices}</div>

        {error ? (
          <p role="alert" className="mt-4 text-sm text-bad-dark">
            {error}
          </p>
        ) : null}
        {hint && !result ? (
          <div className="mt-5 flex gap-3 rounded-[12px] bg-surface-2 p-4" data-testid="hint">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <p className="text-sm leading-[22px] text-ink-2">
              <span className="font-medium text-ink">Hint. </span>
              <MathText text={hint} />
            </p>
          </div>
        ) : null}
        {result ? (
          <div
            ref={resultRef}
            tabIndex={-1}
            data-testid="result"
            className={cn(
              "mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[12px] border px-4 py-3 outline-none",
              result.correct ? "border-ok-line bg-ok-bg" : "border-bad-line bg-bad-bg",
            )}
          >
            <p className={cn("flex items-center gap-2 text-[15px] font-semibold", result.correct ? "text-ok-ink" : "text-bad-ink")}>
              <ResultMark result={result.correct ? "right" : "wrong"} />
              {result.correct ? "Correct" : `Not quite. The answer is ${result.answer}.`}
            </p>
            <button
              type="button"
              onClick={() => setExplainOpen(true)}
              className="ml-auto cursor-pointer text-[14px] font-medium text-ink underline decoration-line-strong underline-offset-[3px] hover:decoration-ink"
            >
              See the explanation
            </button>
          </div>
        ) : null}
      </div>
    );

    return (
      <FocusShell
        onExit={onExit}
        top={
          <>
            <div className="flex flex-col items-center gap-1">
              <span
                role="timer"
                aria-label="Time on this question"
                className={cn("text-[20px] leading-6 font-semibold text-ink tabular-nums max-sm:text-[17px]", timerHidden && "invisible")}
              >
                {formatClock(elapsedSec)}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  disabled={Boolean(result) || checking}
                  aria-label={timerPaused ? "Resume timer" : "Pause timer"}
                  className="press grid size-9 cursor-pointer place-items-center rounded-full text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink disabled:opacity-40"
                >
                  {timerPaused ? <Play className="size-3" filled aria-hidden="true" /> : <Pause className="size-3" filled aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => setTimerHidden((h) => !h)}
                  aria-label={timerHidden ? "Show timer" : "Hide timer"}
                  className="press h-9 cursor-pointer rounded-full px-3 text-[12px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink"
                >
                  {timerHidden ? "Show" : "Hide"}
                </button>
              </div>
            </div>
          </>
        }
        tools={
          <>
            {q.passage ? <FocusTool icon={Pencil} label="Notes" pressed={notesOpen} onClick={() => setNotesOpen((o) => !o)} /> : null}
            {isMath ? (
              <>
                <FocusTool icon={Formula} label="Reference" pressed={tool === "ref"} onClick={() => setTool(tool === "ref" ? null : "ref")} />
                <FocusTool icon={Calculator} label="Calculator" pressed={tool === "calc"} onClick={() => setTool(tool === "calc" ? null : "calc")} />
              </>
            ) : null}
            <FocusTool icon={Lightbulb} label="Hint" onClick={() => void showHint()} disabled={hint !== null || Boolean(result)} />
          </>
        }
        bottom={
          <>
            <span className="inline-flex h-10 items-center rounded-full max-sm:bg-transparent max-sm:px-0 max-sm:text-ink max-sm:text-xs max-sm:whitespace-nowrap bg-action px-4 text-[14px] font-medium text-on-action tabular-nums">
              {i + 1} of {queue.length}
            </span>
            <div className="ml-auto flex items-center gap-2">
              <Button asChild variant="secondary" className="max-sm:size-11 max-sm:p-0">
                <Link href={calHref}>
                  <Cal size={20} alive={false} shadow={false} />
                  <span className="max-sm:sr-only">Ask Cal</span>
                </Link>
              </Button>
              <Button className="max-sm:size-11 max-sm:p-0" variant="secondary" onClick={() => setExplainOpen(true)} disabled={!result}>
                <ListChecks aria-hidden="true" />
                <span className="max-sm:sr-only">Explanation</span>
              </Button>
              {!result ? (
                <Button className="max-sm:px-2 max-sm:text-[13px]" onClick={check} disabled={!chosen || checking} aria-busy={checking}>
                  Check answer
                </Button>
              ) : !last ? (
                <Button onClick={advance}>Next</Button>
              ) : (
                <Button onClick={advance}>More questions</Button>
              )}
            </div>
          </>
        }
      >
        {q.passage ? (
          <div className="mx-auto grid w-full max-w-[1180px] gap-8 px-5 py-8 lg:grid-cols-2 lg:gap-0 lg:px-10">
            <div className="min-w-0 space-y-4 lg:border-r lg:border-line-subtle lg:pr-10">
              <p className="font-passage text-[17px] leading-[30px] whitespace-pre-line text-ink">{q.passage}</p>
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
          <div className="mx-auto w-full max-w-[760px] px-5 py-8 md:py-10">{work}</div>
        )}

        {tool === "ref" ? (
          <div className="fixed top-[84px] right-4 z-[65] w-[min(360px,calc(100vw-32px))]">
            <ToolPanel title="Reference sheet" onClose={() => setTool(null)} className="shadow-[0_0_0_1px_var(--line),var(--sh-lg)]">
              <ReferenceSheet />
            </ToolPanel>
          </div>
        ) : null}
        {tool === "calc" ? <DesmosWindow onClose={() => setTool(null)} /> : null}

        <ExplanationDrawer open={explainOpen && Boolean(result)} onClose={() => setExplainOpen(false)}>
          {result ? (
            <div className="space-y-5">
              <div className="rounded-[14px] border border-line p-3.5">
                <p className="text-[12px] font-medium text-ink-muted">Correct answer</p>
                <div className="mt-2 flex items-center gap-3 rounded-[10px] bg-ok-bg px-3 py-2.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok-ink text-[13px] font-semibold text-white">{result.answer}</span>
                  <MathText className="font-passage text-[15px] text-ink" text={q.choices[LETTERS.indexOf(result.answer)] ?? result.answer} />
                </div>
              </div>
              <MathText as="p" className="text-[15px] leading-6 whitespace-pre-line text-ink-2" text={result.explanation} />
              {!result.correct ? (
                <fieldset className="space-y-2 border-t border-line-subtle pt-4">
                  <legend className="mb-2 text-[13px] font-medium text-ink-muted">Why did you miss it?</legend>
                  <div className="flex flex-wrap gap-2">
                    {CAUSES.map((c) => (
                      <Chip key={c.id} pressed={cause === c.id} onPressedChange={() => void tag(c.id)}>
                        {c.label}
                      </Chip>
                    ))}
                  </div>
                </fieldset>
              ) : null}
              <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-4">
                <Button asChild variant="secondary" size="sm">
                  <Link href={calHref}>
                    <Chat aria-hidden="true" />
                    Ask Cal about it
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" onClick={report} disabled={reported} className="ml-auto">
                  <Flag aria-hidden="true" />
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
              <span className="ml-2 inline-flex items-center gap-1 text-label font-medium text-warn">
                <Flag className="size-3.5" filled aria-hidden="true" />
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
            <p className="whitespace-pre-line text-body leading-[26px] text-ink">{q.passage}</p>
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
        <div className={cn("grid gap-6", toolPanel && "lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]")}>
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
      <header className="grid min-h-[76px] shrink-0 grid-cols-[1fr_auto_1fr] max-sm:grid-cols-[auto_auto_1fr] max-sm:px-1 max-sm:gap-1 items-center gap-2 border-b border-line-subtle px-3 md:px-5">
        <div className="flex items-center">
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] px-2 text-[15px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
            >
              <ArrowLeft className="size-[18px]" aria-hidden="true" />
              <span className="max-sm:sr-only">Exit</span>
            </button>
          ) : null}
        </div>
        <div>{top}</div>
        <div className="flex items-center justify-end gap-0.5" role="toolbar" aria-label="Question tools">
          {tools}
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      {bottom ? (
        <footer className="flex min-h-[72px] shrink-0 items-center gap-2 max-sm:px-2 border-t border-line-subtle px-4 pb-[env(safe-area-inset-bottom)] md:px-8">{bottom}</footer>
      ) : null}
    </div>
  );
}

/* A tool in the top bar: icon over a small label on laptop, icon alone on phone. */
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
        "press flex h-12 min-w-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[10px] px-2 text-ink-2 transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent md:min-w-[64px]",
        pressed && "bg-surface-2 text-ink",
      )}
    >
      <I className="size-5" aria-hidden="true" />
      <span className="text-[11px] leading-[14px] font-medium max-md:hidden">{label}</span>
    </button>
  );
}

/* The explanation: a panel that floats in from the right on laptop, a sheet from the bottom on phone. */
function ExplanationDrawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[66]">
      <div aria-hidden="true" className="absolute inset-0 cursor-default bg-[rgba(17,17,17,0.28)]" onClick={onClose} />
      <section
        role="dialog"
        aria-label="Explanation"
        className="absolute flex flex-col overflow-hidden bg-surface shadow-[0_0_0_1px_var(--line),var(--sh-lg)] max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[82dvh] max-md:rounded-t-[20px] md:top-3 md:right-3 md:bottom-3 md:w-[440px] md:rounded-[18px]"
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-line-subtle pr-2 pl-5">
          <h2 className="text-[16px] font-semibold text-ink">Explanation</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="press grid size-11 cursor-pointer place-items-center rounded-[10px] text-ink-muted hover:bg-surface-2 hover:text-ink">
            <Close className="size-5" aria-hidden="true" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 pb-[calc(20px+env(safe-area-inset-bottom))]">{children}</div>
      </section>
    </div>
  );
}

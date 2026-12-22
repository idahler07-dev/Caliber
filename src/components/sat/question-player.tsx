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
  ArrowLeft,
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
  ListChecks,
  Pause,
  Pencil,
  Play,
  Strikethrough,
} from "@/components/ui/icons";
import type { Icon as IconType } from "@/components/ui/icons";
import { Cal } from "@/components/ui/cal";
import { cn } from "@/lib/utils";
import { satHtmlToPlainText } from "@/lib/sat/rich-html";
import { ReferenceSheet } from "./calculator";
import { ReferenceSheetWindow } from "./reference-sheet";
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
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [explainOpen, setExplainOpen] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);
  const focus = layout === "focus";

  // Persistent flags & passage notes across sessions
  const [timerPaused, setTimerPaused] = React.useState(false);
  const [timerHidden, setTimerHidden] = React.useState(false);
  const [flaggedIds, setFlaggedIds] = React.useState<Record<string, boolean>>({});
  const [notesById, setNotesById] = React.useState<Record<string, string>>({});
  const [notesOpen, setNotesOpen] = React.useState(false);
  const [crossMode, setCrossMode] = React.useState(false);

  const started = React.useRef(Date.now());
  const resultRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setFlaggedIds(readStorageMap<boolean>(FLAGS_KEY));
    setNotesById(readStorageMap<string>(NOTES_KEY));
  }, []);

  const load = React.useCallback(async () => {
    setLoadFailed(false);
    setQueue(null);
    setNavOpen(false);
    setExplainOpen(false);
    setAnswersById({});
    setResultsById({});
    setHintsById({});
    setCausesById({});
    setReportedById({});
    setStruckById({});
    setElapsedById({});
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
  const chosen = q ? (answersById[q.id] ?? "") : "";
  const result = q ? (resultsById[q.id] ?? null) : null;
  const hint = q ? (hintsById[q.id] ?? null) : null;
  const cause = q ? (causesById[q.id] ?? null) : null;
  const reported = q ? Boolean(reportedById[q.id]) : false;
  const struck = React.useMemo(() => (q ? (struckById[q.id] ?? {}) : {}), [q, struckById]);
  const elapsedSec = q ? (elapsedById[q.id] ?? 0) : 0;

  React.useEffect(() => {
    started.current = Date.now();
    setError(null);
    setTimerPaused(false);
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

  const isMath = sectionOf(q.skill) === "MATH";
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
    if (i + 1 >= queue.length) void load();
    else setI(i + 1);
  }

  async function check() {
    if (!chosen || !q || checking || result) return;
    const qid = q.id;
    setError(null);
    setChecking(true);
    try {
      const res = await fetch("/api/sat/answer", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          questionId: qid,
          chosen,
          timeMs: Math.max(elapsedSec * 1000, Date.now() - started.current),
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
    if (focus && e.key === "Escape") {
      if (navOpen) return setNavOpen(false);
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
    const qid = q.id;
    const r = await fetch(`/api/sat/hint?questionId=${encodeURIComponent(qid)}`).catch(() => null);
    const d = r ? await r.json().catch(() => ({})) : {};
    setHintsById((prev) => ({ ...prev, [qid]: r?.ok ? d.hint : "No hint for this one." }));
  }

  async function tag(c: string) {
    if (!result || !q) return;
    const qid = q.id;
    setCausesById((prev) => ({ ...prev, [qid]: c }));
    await fetch("/api/sat/error-cause", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ attemptId: result.attemptId, cause: c }),
    }).catch(() => null);
  }

  async function report() {
    if (!q) return;
    const qid = q.id;
    setReportedById((prev) => ({ ...prev, [qid]: true }));
    await fetch("/api/sat/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ questionId: qid }),
    }).catch(() => null);
  }

  const last = i >= (queue?.length ?? 0) - 1;
  const plainStem = satHtmlToPlainText(q.stem, 240);
  const calHref = result
    ? `/cal?attempt=${encodeURIComponent(result.attemptId)}`
    : `/cal?q=${encodeURIComponent(`Help me with this SAT ${skillName} question, without giving the answer: ${plainStem}`)}`;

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
            inputMode="decimal"
            value={chosen}
            onChange={(e) => !result && !checking && setChosen(e.target.value)}
            disabled={Boolean(result) || checking}
            placeholder="403 or 3/4"
            aria-describedby="grid-in-hint"
            className="h-12 text-[18px]"
          />
          <p id="grid-in-hint" className="text-label text-muted-foreground">
            A whole number, a decimal or a fraction.
          </p>
        </div>
      );

    const work = (
      <div className="min-w-0">
        {/* Clean question header strip: crisp number tile, mark toggle, skill + difficulty, rounded-square cross-out */}
        <div className="flex h-11 items-center gap-1.5 rounded-[12px] border border-line-subtle bg-surface-2/75 px-1.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-action text-[14px] font-semibold text-on-action tabular-nums">
            {i + 1}
          </span>
          <button
            type="button"
            onClick={toggleFlag}
            aria-pressed={isFlagged}
            aria-label={isFlagged ? "Marked for review" : "Mark for review"}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[13px] font-medium transition-colors",
              isFlagged ? "bg-win-tint text-win-ink" : "text-ink-2 hover:bg-surface hover:text-ink",
            )}
          >
            <Bookmark className={cn("size-4", isFlagged && "text-brand-deep")} filled={isFlagged} aria-hidden="true" />
            <span className="max-sm:sr-only">{isFlagged ? "Marked for review" : "Mark for review"}</span>
          </button>
          <span className="ml-auto flex items-center gap-1.5 text-[12px] text-ink-muted max-sm:hidden">
            <LevelBars level={q.difficulty} />
            <span>{LEVEL[q.difficulty] ?? ""}</span>
            <span aria-hidden="true" className="mx-0.5">·</span>
            <span className="max-w-[180px] truncate">{skillName}</span>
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
                "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors disabled:cursor-default disabled:opacity-40 max-sm:ml-auto",
                crossMode
                  ? "bg-action text-on-action hover:bg-action-hover"
                  : "border border-line bg-surface text-ink-2 hover:border-line-strong hover:text-ink",
              )}
            >
              <Strikethrough className="size-4" aria-hidden="true" />
              <span className="max-sm:sr-only">Cross out</span>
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
          <div className="mt-5 flex gap-3 rounded-[12px] border border-line-subtle bg-surface-2 p-4" data-testid="hint">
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

    const pausedOverlay = timerPaused && !result ? (
      <div className="mx-auto flex min-h-[360px] w-full max-w-[460px] flex-col items-center justify-center px-5 py-16 text-center">
        <div className="rounded-[16px] border border-line bg-surface p-8 shadow-[var(--shadow-sm)]">
          <p className="text-[12px] font-medium tracking-[0.02em] text-ink-muted uppercase">Session paused</p>
          <p className="mt-2 text-[32px] leading-10 font-semibold text-ink tabular-nums">{formatClock(elapsedSec)}</p>
          <p className="mt-2 text-sm text-ink-2">Your progress and notes are saved. Resume whenever you&apos;re ready.</p>
          <Button onClick={() => setTimerPaused(false)} className="mt-6 h-10 rounded-[10px] px-6">
            <Play filled className="size-3.5" aria-hidden="true" />
            Resume
          </Button>
        </div>
      </div>
    ) : null;

    return (
      <FocusShell
        onExit={onExit}
        top={
          timerHidden ? (
            <button
              type="button"
              onClick={() => setTimerHidden(false)}
              aria-label="Show timer"
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] border border-line bg-surface-2/75 px-3 text-[12.5px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <Eye className="size-4" aria-hidden="true" />
              <span>Show timer</span>
            </button>
          ) : (
            <div className="inline-flex h-9 items-center gap-1 rounded-[10px] border border-line bg-surface-2/75 px-1">
              <span
                role="timer"
                aria-label="Time on this question"
                className="px-2 text-[14.5px] font-semibold text-ink tabular-nums"
              >
                {formatClock(elapsedSec)}
              </span>
              <button
                type="button"
                onClick={() => setTimerPaused((p) => !p)}
                disabled={Boolean(result) || checking}
                aria-label={timerPaused ? "Resume timer" : "Pause timer"}
                title={timerPaused ? "Resume timer" : "Pause timer"}
                className="grid size-7 cursor-pointer place-items-center rounded-[7px] text-ink-2 transition-colors hover:bg-surface hover:text-ink disabled:cursor-default disabled:opacity-40"
              >
                {timerPaused ? <Play className="size-3.5" filled aria-hidden="true" /> : <Pause className="size-3.5" filled aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => setTimerHidden(true)}
                aria-label="Hide timer"
                title="Hide timer"
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 text-[12px] font-medium text-ink-2 transition-colors hover:bg-surface hover:text-ink"
              >
                <EyeSlash className="size-3.5 sm:hidden" aria-hidden="true" />
                <span className="max-sm:sr-only">Hide</span>
              </button>
            </div>
          )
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
          <div className="grid w-full grid-cols-2 gap-2 py-2.5 sm:flex sm:h-[72px] sm:items-center sm:justify-between sm:gap-3 sm:py-0">
            {/* Row 2 left on phone / Left on desktop: interactive expandable Question Navigator pill */}
            <button
              type="button"
              onClick={() => setNavOpen((open) => !open)}
              aria-expanded={navOpen}
              aria-controls="question-nav-sheet"
              data-testid="question-nav-trigger"
              className="order-3 inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-action px-3.5 text-[14px] font-medium text-on-action tabular-nums transition-colors hover:bg-action-hover sm:order-1 sm:h-10 sm:px-4"
            >
              <span>
                {i + 1} of {queue.length}
              </span>
              <ChevronDown className={cn("size-4 transition-transform duration-150", navOpen && "rotate-180")} aria-hidden="true" />
            </button>

            {/* Row 1 left on phone / Right-group on desktop */}
            <div className="contents sm:order-2 sm:flex sm:items-center sm:gap-2">
              <Link
                href={calHref}
                className="order-1 inline-flex h-10 items-center justify-center gap-2 rounded-[10px] border border-brand-tint-line bg-win-tint px-3.5 text-[13.5px] font-medium text-win-ink no-underline transition-colors hover:bg-brand-tint"
              >
                <Cal size={18} alive={false} shadow={false} />
                <span>Ask Cal</span>
              </Link>
              <button
                type="button"
                onClick={() => setExplainOpen(true)}
                disabled={!result}
                className="order-2 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 text-[13.5px] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-default disabled:opacity-45"
              >
                <ListChecks className="size-4" aria-hidden="true" />
                <span>Explanation</span>
              </button>
              {!result ? (
                <Button onClick={check} disabled={!chosen || checking} aria-busy={checking} className="order-4 h-11 rounded-[10px] px-5 sm:h-10">
                  Check answer
                </Button>
              ) : (
                <Button onClick={advance} className="order-4 h-11 rounded-[10px] px-5 sm:h-10">
                  {!last ? "Next" : "More questions"}
                </Button>
              )}
            </div>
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
          <div className="mx-auto w-full max-w-[760px] px-5 py-7 md:py-10">{work}</div>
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
          onNewSet={() => void load()}
        />

        <ExplanationDrawer open={explainOpen && Boolean(result)} onClose={() => setExplainOpen(false)}>
          {result ? (
            <div className="space-y-5">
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
      <header className="grid min-h-[64px] shrink-0 grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-line-subtle px-2.5 md:min-h-[72px] md:grid-cols-[1fr_auto_1fr] md:px-5">
        <div className="flex items-center">
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] px-2.5 text-[14px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              <ArrowLeft className="size-[18px]" aria-hidden="true" />
              <span className="max-sm:sr-only">Exit</span>
            </button>
          ) : null}
        </div>
        <div className="flex justify-center">{top}</div>
        <div className="flex items-center justify-end gap-0.5 md:gap-1" role="toolbar" aria-label="Question tools">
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
        "flex h-10 min-w-10 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[10px] px-2 text-ink-2 transition-colors duration-150 hover:bg-surface-2 hover:text-ink disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent md:h-12 md:min-w-[64px]",
        pressed && "bg-surface-2 text-ink shadow-[inset_0_0_0_1px_var(--line)]",
      )}
    >
      <I className="size-[19px]" aria-hidden="true" />
      <span className="text-[11px] leading-[14px] font-medium max-md:hidden">{label}</span>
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
  onNewSet,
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
  onNewSet: () => void;
}) {
  if (!open) return null;
  const allDone = questions.length > 0 && answeredCount === questions.length;
  return (
    <div className="fixed inset-0 z-[67]">
      <div aria-hidden="true" className="absolute inset-0 bg-[rgba(17,17,17,0.28)]" onClick={onClose} />
      <section
        id="question-nav-sheet"
        role="dialog"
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

        {/* Scrollable body: quick number grid + full question list with previews */}
        <div
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto p-4 pb-[calc(16px+env(safe-area-inset-bottom))] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/30"
        >
          <div className="grid grid-cols-5 gap-2">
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

          <ul className="mt-4 space-y-1 border-t border-line-subtle pt-3">
            {questions.map((item, idx) => {
              const res = resultsById[item.id];
              const isCurrent = idx === currentIndex;
              const isMarked = Boolean(flaggedIds[item.id]);
              const sk = skillBySlug(item.skill)?.name ?? "SAT";
              const preview = satHtmlToPlainText(item.stem, 78, { omitFigures: true }) || satHtmlToPlainText(item.stem, 78) || "Question";
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(idx)}
                    className={cn(
                      "flex w-full cursor-pointer items-start gap-3 rounded-[10px] px-2.5 py-2.5 text-left transition-colors hover:bg-surface-2/70",
                      isCurrent && "bg-surface-2",
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-7 shrink-0 place-items-center rounded-[8px] text-[12.5px] font-semibold tabular-nums",
                        isCurrent
                          ? "bg-action text-on-action"
                          : res?.correct
                            ? "bg-ok-bg text-ok-ink"
                            : res && !res.correct
                              ? "bg-bad-bg text-bad-ink"
                              : "bg-surface-2 text-ink-2",
                      )}
                    >
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
                        <span className="truncate">{sk}</span>
                        <span aria-hidden="true">·</span>
                        <span>{LEVEL[item.difficulty] ?? ""}</span>
                        {isMarked ? <Bookmark className="ml-auto size-3.5 shrink-0 text-brand-deep" filled aria-hidden="true" /> : null}
                      </span>
                      <span className="mt-0.5 block truncate text-[13.5px] text-ink">{preview}</span>
                    </span>
                    {res ? (
                      <ResultMark result={res.correct ? "right" : "wrong"} className="mt-1 shrink-0" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {allDone ? (
          <div className="shrink-0 border-t border-line-subtle bg-surface-2/50 p-3">
            <Button onClick={onNewSet} className="h-10 w-full rounded-[10px]">
              Load new set
            </Button>
          </div>
        ) : null}
      </section>
    </div>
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

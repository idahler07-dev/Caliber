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
  Calculator,
  Chat,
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
import { cn } from "@/lib/utils";
import { ReferenceSheet } from "./calculator";
import { DesmosWindow } from "./desmos-window";
import { BarDivider, CrossOutKey, QuestionSkeleton, TimerReadout, ToolButton, ToolPanel } from "./parts";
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
}: {
  /** Fetches the next batch. Returns questions, or a 402 flag when the plan limit is hit. */
  source: () => Promise<{ questions: PlayerQuestion[]; limited?: boolean; left?: number }>;
  mode: "PRACTICE" | "REVIEW";
  onEmpty: React.ReactNode;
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
  const questionRef = React.useRef<HTMLDivElement>(null);
  const focusNext = React.useRef(false);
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
    if (q && focusNext.current) {
      focusNext.current = false;
      questionRef.current?.focus({ preventScroll: true });
      questionRef.current?.scrollIntoView({ block: "start" });
    }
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
  }, [q]);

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

  if (queue === null) return <QuestionSkeleton />;
  if (limited) {
    return (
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
      </div>
    );
  }
  if (loadFailed) {
    return (
      <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]">
        <ErrorState line="We couldn't load questions. Your answers so far are saved." onRetry={() => void load()} />
      </div>
    );
  }
  if (!q) return <>{onEmpty}</>;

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
    focusNext.current = true;
    if (i + 1 >= (queue?.length ?? 0)) void load();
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
    if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('[role="dialog"]')) return;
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
  const toolPanel =
    tool === "ref" ? (
      <ToolPanel title="Reference sheet" onClose={() => setTool(null)}>
        <ReferenceSheet />
      </ToolPanel>
    ) : null;

  const question = (
    <div className="min-w-0 space-y-4">
      <MathText as="p" className="max-w-[64ch] whitespace-pre-line text-body-lg text-ink [overflow-wrap:anywhere]" text={q.stem} data-testid="stem" />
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
                    className={cn("border-ink-muted data-[state=checked]:bg-surface-2", isStruck && "line-through opacity-60")}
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
            onChange={(e) => !result && setChosen(e.target.value)}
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
          className="space-y-4 rounded-2xl border border-line bg-surface p-5 outline-none max-sm:p-4"
          data-testid="result"
        >
          <p className={cn("flex items-center gap-2 text-body font-semibold", result.correct ? "text-ok-dark" : "text-bad-dark")}>
            <ResultMark result={result.correct ? "right" : "wrong"} />
            <span>{result.correct ? "Correct" : `Not quite. The answer is ${result.answer}.`}</span>
          </p>
          <MathText as="p" className="max-w-[64ch] whitespace-pre-line text-body text-ink-2" text={result.explanation} />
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
              {last ? "More questions" : "Next question"}
            </Button>
            <Button asChild variant="secondary">
              <Link href={`/cal?attempt=${encodeURIComponent(result.attemptId)}`}>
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

  return (
    <div
      ref={questionRef}
      tabIndex={-1}
      role="group"
      aria-label={`Question ${i + 1} of ${queue.length}`}
      className="scroll-mt-20 space-y-5 rounded-2xl outline-none"
      data-testid="player"
    >
      {/* The tool bar: where you are on the left, the tools on the right */}
      <div className="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl bg-surface-2 px-3 py-2 sm:px-4 sm:py-3">
        <div className="min-w-0 max-sm:w-full max-sm:pr-14">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink tabular-nums">
            <span aria-hidden="true" className="flex min-w-0 max-w-24 gap-1 overflow-hidden max-[370px]:hidden">
              {queue.map((item, index) => (
                <span key={item.id} className={cn("h-1.5 w-3 rounded-full", index === i ? "bg-brand" : index < i ? "bg-ink" : "bg-line-strong")} />
              ))}
            </span>
            Question {i + 1} <span className="font-normal text-muted-foreground">of {queue.length}</span>
            {isFlagged ? (
              <span className="ml-2 hidden sm:inline-flex items-center gap-1 text-label font-medium text-warn">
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
        <div className="-mx-1 flex max-w-full flex-wrap items-center max-sm:w-full max-sm:justify-between [&_button]:size-11 sm:[&_button]:size-10" role="group" aria-label="Question tools">
          {!timerHidden ? <span className="max-sm:absolute max-sm:right-2 max-sm:top-3"><TimerReadout sec={elapsedSec} label="Time on this question" /></span> : null}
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
        <div className="focus-split grid gap-6 lg:grid-cols-2 lg:gap-0">
          <div className="min-w-0 space-y-4 lg:border-r lg:pr-8">
            <p className="whitespace-pre-line text-[17px] leading-7 text-ink [font-family:var(--font-serif-passage)]">{q.passage}</p>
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
          <div className="min-w-0 max-w-[770px] lg:order-1">{question}</div>
        </div>
      )}
      {q.passage && toolPanel ? toolPanel : null}
      {tool === "calc" ? <DesmosWindow onClose={() => setTool(null)} /> : null}
    </div>
  );
}

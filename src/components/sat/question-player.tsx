"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Card, ResultMark } from "@/components/ui/controls";
import { Clock, Flag, Pencil, X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { CalculatorPanel, ReferenceSheet } from "./calculator";
import { sectionOf } from "@/lib/sat/skills";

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

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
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
  const [i, setI] = React.useState(0);
  const [chosen, setChosen] = React.useState("");
  const [hint, setHint] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [cause, setCause] = React.useState<string | null>(null);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [reported, setReported] = React.useState(false);

  // OnePrep-style tools: elapsed timer, flag for review, scratchpad notes, and answer strikethrough
  const [elapsedSec, setElapsedSec] = React.useState(0);
  const [timerPaused, setTimerPaused] = React.useState(false);
  const [timerHidden, setTimerHidden] = React.useState(false);
  const [flaggedIds, setFlaggedIds] = React.useState<Record<string, boolean>>({});
  const [notesById, setNotesById] = React.useState<Record<string, string>>({});
  const [notesOpen, setNotesOpen] = React.useState(false);
  const [struck, setStruck] = React.useState<Record<string, boolean>>({});

  const started = React.useRef(Date.now());

  React.useEffect(() => {
    setFlaggedIds(readStorageMap<boolean>(FLAGS_KEY));
    setNotesById(readStorageMap<string>(NOTES_KEY));
  }, []);

  const load = React.useCallback(async () => {
    try {
      const r = await source();
      setLimited(Boolean(r.limited));
      setQueue(r.questions);
      setI(0);
    } catch {
      setError("Could not load questions.");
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
    setTool(null);
    setReported(false);
    setError(null);
    setElapsedSec(0);
    setTimerPaused(false);
    setStruck({});
    setNotesOpen(false);
  }, [q?.id]);

  React.useEffect(() => {
    if (!q?.id || timerPaused || result) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [q?.id, timerPaused, result]);

  if (queue === null) return <p role="status" className="text-sm text-muted-foreground">Loading questions…</p>;
  if (limited) {
    return (
      <p className="rounded-xl bg-subtle p-4 text-sm" data-testid="sat-limit">
        You have used today&apos;s free questions. They come back tomorrow, or{" "}
        <Link href="/settings/plan" className="font-medium underline">see plans</Link> for unlimited practice.
      </p>
    );
  }
  if (!q) return <>{error ? <p role="alert" className="text-sm text-bad">{error}</p> : onEmpty}</>;

  const isMath = sectionOf(q.skill) === "MATH";
  const isFlagged = Boolean(flaggedIds[q.id]);
  const noteValue = notesById[q.id] ?? "";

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
  }

  async function check() {
    if (!chosen || !q) return;
    setError(null);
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
    if (!res.ok) return setError("Could not check that answer. Try again.");
    setResult(d);
  }
  async function showHint() {
    if (!q) return;
    const r = await fetch(`/api/sat/hint?questionId=${encodeURIComponent(q.id)}`);
    const d = await r.json().catch(() => ({}));
    setHint(r.ok ? d.hint : "No hint for this one.");
  }
  async function tag(c: string) {
    if (!result) return;
    setCause(c);
    await fetch("/api/sat/error-cause", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ attemptId: result.attemptId, cause: c }),
    });
  }
  async function report() {
    if (!q) return;
    setReported(true);
    await fetch("/api/sat/report", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ questionId: q.id }),
    });
  }
  const last = i >= (queue?.length ?? 0) - 1;
  const calPrompt = result
    ? `Walk me through this SAT ${q.skill} question (${result.correct ? "I got it right" : `I picked ${chosen}, answer is ${result.answer}`}): ${q.stem.slice(0, 220)}`
    : "";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]" data-testid="player">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-label font-medium text-muted-foreground tabular-nums">
            Question {i + 1} of {queue.length}
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {!timerHidden ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1 text-xs font-medium text-ink-2 tabular-nums">
                <Clock className="size-3.5" aria-hidden="true" />
                {formatClock(elapsedSec)}
              </span>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setTimerPaused((p) => !p)}
              disabled={Boolean(result)}
            >
              {timerPaused ? "Resume" : "Pause"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setTimerHidden((h) => !h)}
            >
              {timerHidden ? "Show timer" : "Hide timer"}
            </Button>
            <Button
              type="button"
              variant={isFlagged ? "default" : "secondary"}
              size="sm"
              onClick={toggleFlag}
              aria-pressed={isFlagged}
            >
              <Flag className="size-3.5" filled={isFlagged} aria-hidden="true" />
              {isFlagged ? "Flagged" : "Flag"}
            </Button>
            {q.passage ? (
              <Button
                type="button"
                variant={notesOpen || noteValue.length > 0 ? "default" : "secondary"}
                size="sm"
                onClick={() => setNotesOpen((o) => !o)}
                aria-pressed={notesOpen}
              >
                <Pencil className="size-3.5" aria-hidden="true" />
                {noteValue.length > 0 ? "Notes (saved)" : "Notes"}
              </Button>
            ) : null}
          </div>
        </div>

        {q.passage ? (
          <Card className="whitespace-pre-line text-base leading-relaxed">{q.passage}</Card>
        ) : null}

        {notesOpen ? (
          <Card className="gap-2 bg-subtle p-4 shadow-none">
            <label htmlFor={`note-${q.id}`} className="text-xs font-semibold text-ink">
              Passage notes &amp; key phrases (saved in this browser)
            </label>
            <textarea
              id={`note-${q.id}`}
              rows={3}
              value={noteValue}
              onChange={(e) => updateNote(e.target.value)}
              placeholder="Summarize the claim, tone shift, or transition…"
              className="w-full rounded-[10px] bg-white p-2.5 text-sm text-ink shadow-[0_0_0_1px_var(--input)] outline-none focus-visible:shadow-[0_0_0_2px_var(--ink)]"
            />
          </Card>
        ) : null}

        <p className="whitespace-pre-line text-base font-medium text-ink" data-testid="stem">{q.stem}</p>
        {q.choices.length > 0 ? (
          <AnswerGroup value={chosen} onValueChange={(v) => !result && setChosen(v)} aria-label="Answer choices">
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
                      disabled={Boolean(result)}
                      className={cn(isStruck && "opacity-55 line-through")}
                    >
                      {c}
                    </AnswerChoice>
                  </div>
                  {!result ? (
                    <button
                      type="button"
                      onClick={() => toggleStrike(letter)}
                      aria-pressed={isStruck}
                      aria-label={isStruck ? `Restore choice ${letter}` : `Cross out choice ${letter}`}
                      className={cn(
                        "flex w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-xs font-medium outline-2 outline-offset-2 outline-transparent transition-colors focus-visible:outline-ring",
                        isStruck
                          ? "bg-ink text-white"
                          : "bg-white text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-subtle hover:text-ink",
                      )}
                    >
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </AnswerGroup>
        ) : (
          <div className="space-y-2">
            <label htmlFor="grid-in-answer" className="block text-sm font-medium text-ink">Your answer (number or fraction)</label>
            <input
              id="grid-in-answer"
              type="text"
              value={chosen}
              onChange={(e) => !result && setChosen(e.target.value)}
              disabled={Boolean(result)}
              placeholder="e.g. 403 or 3/4"
              className="h-11 w-full max-w-xs rounded-[10px] bg-white px-3 text-base text-ink tabular-nums shadow-[0_0_0_1px_var(--input)] outline-none focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)] disabled:bg-muted disabled:text-dis"
            />
          </div>
        )}
        {error ? <p role="alert" className="text-sm text-bad-dark">{error}</p> : null}
        {hint ? <p className="rounded-xl bg-subtle p-3.5 text-sm text-ink-2" data-testid="hint">Hint: {hint}</p> : null}
        {!result ? (
          <div className="flex flex-wrap gap-2">
            <Button onClick={check} disabled={!chosen}>Check answer</Button>
            <Button variant="secondary" onClick={showHint} disabled={hint !== null}>Show hint</Button>
          </div>
        ) : (
          <div className="space-y-3 rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--border)]" data-testid="result">
            <p className={result.correct ? "flex items-center gap-2 font-semibold text-ok-dark" : "flex items-center gap-2 font-semibold text-bad-dark"}>
              <ResultMark result={result.correct ? "right" : "wrong"} />
              <span>{result.correct ? "Correct" : `Not quite. The answer is ${result.answer}.`}</span>
            </p>
            <p className="text-sm leading-relaxed text-ink-2">{result.explanation}</p>
            {!result.correct ? (
              <fieldset className="space-y-1">
                <legend className="text-sm font-medium">Why did you miss it?</legend>
                <div className="flex flex-wrap gap-2">
                  {CAUSES.map((c) => (
                    <Button key={c.id} variant={cause === c.id ? "default" : "secondary"} onClick={() => void tag(c.id)} aria-pressed={cause === c.id}>
                      {c.label}
                    </Button>
                  ))}
                </div>
              </fieldset>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {!last ? (
                <Button onClick={() => setI(i + 1)}>Next question</Button>
              ) : (
                <Button onClick={() => void load()}>More questions</Button>
              )}
              <Button asChild variant="secondary">
                <Link href={`/cal?q=${encodeURIComponent(calPrompt)}`}>Ask Cal about this question</Link>
              </Button>
              <Button variant="ghost" onClick={report} disabled={reported}>
                {reported ? "Thanks, reported" : "Report a mistake"}
              </Button>
            </div>
          </div>
        )}
      </div>
      <aside className="space-y-3" aria-label="Tools">
        {isMath ? (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setTool(tool === "calc" ? null : "calc")} aria-pressed={tool === "calc"}>Calculator</Button>
            <Button variant="secondary" onClick={() => setTool(tool === "ref" ? null : "ref")} aria-pressed={tool === "ref"}>Reference</Button>
          </div>
        ) : null}
        {tool === "calc" ? <Card><CalculatorPanel /></Card> : null}
        {tool === "ref" ? <Card><ReferenceSheet /></Card> : null}
      </aside>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Card, ResultMark } from "@/components/ui/controls";
import { CalculatorPanel, ReferenceSheet } from "./calculator";
import { sectionOf } from "@/lib/sat/skills";

export type PlayerQuestion = {
  id: string; skill: string; difficulty: number; passage: string | null; stem: string; choices: string[];
};
type Result = { correct: boolean; answer: string; explanation: string; attemptId: string };

const LETTERS = ["A", "B", "C", "D"];
const CAUSES: { id: string; label: string }[] = [
  { id: "concept", label: "I did not know the idea" },
  { id: "careless", label: "Careless mistake" },
  { id: "time", label: "Ran out of time" },
  { id: "guess", label: "I guessed" },
];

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
  const started = React.useRef(Date.now());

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
  React.useEffect(() => { void load(); }, [load]);

  const q = queue?.[i];
  React.useEffect(() => {
    started.current = Date.now();
    setChosen(""); setHint(null); setResult(null); setCause(null); setTool(null); setReported(false); setError(null);
  }, [q?.id]);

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

  async function check() {
    if (!chosen || !q) return;
    setError(null);
    const res = await fetch("/api/sat/answer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ questionId: q.id, chosen, timeMs: Date.now() - started.current, usedHint: hint !== null, mode }),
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
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ attemptId: result.attemptId, cause: c }),
    });
  }
  async function report() {
    if (!q) return;
    setReported(true);
    await fetch("/api/sat/report", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ questionId: q.id }),
    });
  }
  const last = i >= (queue?.length ?? 0) - 1;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]" data-testid="player">
      <div className="space-y-4">
        <p className="text-label font-medium text-muted-foreground tabular-nums">
          Question {i + 1} of {queue.length}
        </p>
        {q.passage ? <Card className="whitespace-pre-line text-base leading-relaxed">{q.passage}</Card> : null}
        <p className="whitespace-pre-line text-base font-medium text-ink" data-testid="stem">{q.stem}</p>
        {q.choices.length > 0 ? (
          <AnswerGroup value={chosen} onValueChange={(v) => !result && setChosen(v)} aria-label="Answer choices">
            {q.choices.map((c, k) => {
              const letter = LETTERS[k];
              const r = result ? (letter === result.answer ? "right" : letter === chosen ? "wrong" : undefined) : undefined;
              return (
                <AnswerChoice
                  key={letter}
                  value={letter}
                  letter={letter}
                  result={r}
                  resultLabel={r === "right" ? "Correct answer" : r === "wrong" ? "Your answer" : undefined}
                  disabled={Boolean(result)}
                >
                  {c}
                </AnswerChoice>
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

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Card, Segmented } from "@/components/ui/controls";
import { Clock, Flag, X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { CalculatorPanel, ReferenceSheet } from "./calculator";
import { DomainTable, SectionRanges } from "./score-report";
import { domainReport, formatRange, scoreRange } from "@/lib/sat/engine";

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

function formatCountdown(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TestRunner({ initial }: { initial: T }) {
  const router = useRouter();
  const [t, setT] = React.useState(initial);
  const [busy, setBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [flagged, setFlagged] = React.useState<Record<string, boolean>>({});
  const [struckByQ, setStruckByQ] = React.useState<Record<string, Record<string, boolean>>>({});
  const [timerHidden, setTimerHidden] = React.useState(false);

  const isFull = t.length === "full" || t.questions.length > 8;
  const moduleSeconds = isFull ? (t.section === "RW" ? 32 * 60 : 35 * 60) : 10 * 60;
  const [remainingSec, setRemainingSec] = React.useState(moduleSeconds);

  React.useEffect(() => {
    setRemainingSec(moduleSeconds);
    setActiveIdx(0);
  }, [t.module, moduleSeconds]);

  React.useEffect(() => {
    if (t.status !== "IN_PROGRESS") return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [t.status, t.module]);

  function toggleFlag(qid: string) {
    setFlagged((prev) => ({ ...prev, [qid]: !prev[qid] }));
  }

  function toggleStrike(qid: string, letter: string) {
    setStruckByQ((prev) => ({
      ...prev,
      [qid]: { ...(prev[qid] ?? {}), [letter]: !prev[qid]?.[letter] },
    }));
  }

  function jumpTo(n: number) {
    setActiveIdx(n);
    const el = document.getElementById(`test-q-${n}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function choose(qid: string, letter: string) {
    setT((p) => ({ ...p, questions: p.questions.map((q) => (q.id === qid ? { ...q, chosen: letter } : q)) }));
    const r = await fetch(`/api/sat/tests/${t.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "answer", questionId: qid, chosen: letter }),
    });
    if (!r.ok) setError("Could not save that answer.");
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
      if (!r.ok) return setError("Could not submit. Try again.");
      const g = await fetch(`/api/sat/tests/${t.id}`).then((x) => x.json());
      setT(g.test);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (t.status === "DONE" || t.status === "DIAGNOSTIC") {
    const right = t.questions.filter((q) => q.chosen === q.answer).length;
    const range = t.scoreEstimate != null ? scoreRange(t.scoreEstimate, t.questions.length) : null;
    const domains = domainReport(t.questions.filter((q) => q.skill).map((q) => ({ skill: q.skill!, correct: q.chosen === q.answer })));
    const sectionName = t.section === "MATH" ? "Math" : "Reading and Writing";
    return (
      <div className="space-y-4" data-testid="test-done">
        <Card>
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
            {range ? `${sectionName} estimate: ${formatRange(range)}` : `${sectionName} test finished`}
          </h2>
          {range ? <SectionRanges sections={[{ section: t.section, low: range.low, high: range.high }]} /> : null}
          <p className="text-sm text-muted-foreground tabular-nums">
            {right} of {t.questions.length} correct. A range, because {t.questions.length} questions can only narrow your score so far. This is an estimate from practice, not an official score.
          </p>
        </Card>
        {domains.length > 0 ? (
          <Card className="gap-3">
            <h2 className="text-body font-semibold tracking-[-.01em] text-ink">By domain</h2>
            <DomainTable rows={domains} practiceLinks />
          </Card>
        ) : null}
        <ul className="space-y-3">
          {t.questions.map((q, n) => (
            <li key={q.id}>
              <Card className="gap-1">
                <p className="text-sm font-medium">{n + 1}. {q.stem}</p>
                <p className="text-sm">Your answer: {q.chosen ?? "none"} · Correct: {q.answer}</p>
                <p className="text-sm text-muted-foreground">{q.explanation}</p>
              </Card>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">Questions you missed were added to your review queue.</p>
      </div>
    );
  }
  const all = t.questions.every((q) => q.chosen);
  const unansweredCount = t.questions.filter((q) => !q.chosen).length;
  const lowTime = remainingSec <= 120;

  return (
    <div className="space-y-4" data-testid="test-run">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">
          Module {t.module} of 2{t.route ? ` · ${t.route === "HARD" ? "harder" : "easier"} set` : ""} ·{" "}
          <span className="text-muted-foreground tabular-nums">{t.questions.length} questions</span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {!timerHidden ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1 text-xs font-medium tabular-nums",
                lowTime ? "text-bad-dark" : "text-ink-2",
              )}
            >
              <Clock className="size-3.5" aria-hidden="true" />
              {formatCountdown(remainingSec)}
            </span>
          ) : null}
          <Button type="button" variant="ghost" size="sm" onClick={() => setTimerHidden((h) => !h)}>
            {timerHidden ? "Show timer" : "Hide timer"}
          </Button>
        </div>
      </div>

      <nav aria-label="Question navigator" className="flex flex-wrap gap-1.5 rounded-[16px] bg-white p-3 shadow-[0_0_0_1px_var(--border)]">
        {t.questions.map((q, n) => {
          const isFlagged = Boolean(flagged[q.id]);
          const isCurrent = n === activeIdx;
          const isAnswered = Boolean(q.chosen);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => jumpTo(n)}
              aria-label={`Question ${n + 1}, ${isAnswered ? "answered" : "unanswered"}${isFlagged ? ", flagged" : ""}`}
              className={cn(
                "relative inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition-colors outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring",
                isCurrent
                  ? "bg-ink text-white"
                  : isAnswered
                    ? "bg-subtle text-ink shadow-[inset_0_0_0_1px_var(--input)]"
                    : "bg-white text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-subtle hover:text-ink",
              )}
            >
              {n + 1}
              {isFlagged ? (
                <span aria-hidden="true" className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-warn-dot" />
              ) : null}
            </button>
          );
        })}
      </nav>

      {t.section === "MATH" ? (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setTool(tool === "calc" ? null : "calc")} aria-pressed={tool === "calc"}>Calculator</Button>
          <Button variant="secondary" onClick={() => setTool(tool === "ref" ? null : "ref")} aria-pressed={tool === "ref"}>Reference</Button>
        </div>
      ) : null}
      {tool === "calc" ? <Card><CalculatorPanel /></Card> : null}
      {tool === "ref" ? <Card><ReferenceSheet /></Card> : null}

      <ol className="space-y-4">
        {t.questions.map((q, n) => {
          const isFlagged = Boolean(flagged[q.id]);
          const qStruck = struckByQ[q.id] ?? {};
          return (
            <li key={q.id} id={`test-q-${n}`}>
              <Card className="gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-muted-foreground tabular-nums">
                    Question {n + 1} of {t.questions.length}
                  </span>
                  <Button
                    type="button"
                    variant={isFlagged ? "default" : "ghost"}
                    size="sm"
                    onClick={() => toggleFlag(q.id)}
                    aria-pressed={isFlagged}
                  >
                    <Flag className="size-3.5" filled={isFlagged} aria-hidden="true" />
                    {isFlagged ? "Flagged" : "Flag"}
                  </Button>
                </div>
                {q.passage ? <p className="whitespace-pre-line text-base leading-relaxed">{q.passage}</p> : null}
                <p className="font-medium">{n + 1}. {q.stem}</p>
                <AnswerGroup
                  value={q.chosen ?? ""}
                  onValueChange={(v) => {
                    setActiveIdx(n);
                    void choose(q.id, v);
                  }}
                  aria-label={`Question ${n + 1} choices`}
                >
                  {q.choices.map((c, k) => {
                    const letter = LETTERS[k];
                    const isStruck = Boolean(qStruck[letter]);
                    return (
                      <div key={letter} className="flex items-stretch gap-2">
                        <div className="min-w-0 flex-1">
                          <AnswerChoice
                            value={letter}
                            letter={letter}
                            className={cn(isStruck && "opacity-55 line-through")}
                          >
                            {c}
                          </AnswerChoice>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleStrike(q.id, letter)}
                          aria-pressed={isStruck}
                          aria-label={isStruck ? `Restore choice ${letter} on question ${n + 1}` : `Cross out choice ${letter} on question ${n + 1}`}
                          className={cn(
                            "flex w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-xs font-medium outline-2 outline-offset-2 outline-transparent transition-colors focus-visible:outline-ring",
                            isStruck
                              ? "bg-ink text-white"
                              : "bg-white text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-subtle hover:text-ink",
                          )}
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </AnswerGroup>
              </Card>
            </li>
          );
        })}
      </ol>
      {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={submit} disabled={busy}>
          {all ? (t.module === 1 ? "Submit module 1" : "Finish test") : "Submit with blanks"}
        </Button>
        {!all ? (
          <p className="text-xs text-muted-foreground tabular-nums">
            {unansweredCount} unanswered — you can still submit with blanks
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function StartTest({ disabledReason }: { disabledReason: string | null }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [length, setLength] = React.useState<"short" | "full">("short");
  async function start(section: "RW" | "MATH") {
    const r = await fetch("/api/sat/tests", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ section, length }),
    });
    const d = await r.json().catch(() => ({}));
    if (r.status === 402) return setError("plan");
    if (!r.ok) return setError("Could not start the test.");
    router.push(`/sat/tests/${d.id}`);
  }
  if (disabledReason) return <p className="rounded-xl bg-subtle p-3 text-sm" data-testid="test-locked">{disabledReason}</p>;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground">Test length</span>
        <Segmented
          label="Test length"
          value={length}
          onChange={setLength}
          options={[
            { value: "short", label: "Quick (8 q)" },
            { value: "full", label: "Full section (timed)" },
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void start("RW")}>Start Reading and Writing test</Button>
        <Button variant="secondary" onClick={() => void start("MATH")}>Start Math test</Button>
      </div>
      {error === "plan" ? (
        <p className="text-sm" data-testid="test-locked">The free plan includes one practice test. See plans for more.</p>
      ) : error ? (
        <p role="alert" className="text-sm text-bad">{error}</p>
      ) : null}
    </div>
  );
}

"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Card } from "@/components/ui/controls";
import { CalculatorPanel, ReferenceSheet } from "./calculator";

type Q = { id: string; passage: string | null; stem: string; choices: string[]; chosen: string | null; answer?: string; explanation?: string };
type T = { id: string; status: string; section: "RW" | "MATH"; module: number; route: string | null; scoreEstimate: number | null; questions: Q[] };
const LETTERS = ["A", "B", "C", "D"];

export function TestRunner({ initial }: { initial: T }) {
  const router = useRouter();
  const [t, setT] = React.useState(initial);
  const [busy, setBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function choose(qid: string, letter: string) {
    setT((p) => ({ ...p, questions: p.questions.map((q) => (q.id === qid ? { ...q, chosen: letter } : q)) }));
    const r = await fetch(`/api/sat/tests/${t.id}`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "answer", questionId: qid, chosen: letter }),
    });
    if (!r.ok) setError("Could not save that answer.");
  }
  async function submit() {
    setBusy(true); setError(null);
    try {
      const r = await fetch(`/api/sat/tests/${t.id}`, {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "submitModule" }),
      });
      if (!r.ok) return setError("Could not submit. Try again.");
      const g = await fetch(`/api/sat/tests/${t.id}`).then((x) => x.json());
      setT(g.test);
      router.refresh();
    } finally { setBusy(false); }
  }

  if (t.status === "DONE") {
    const right = t.questions.filter((q) => q.chosen === q.answer).length;
    return (
      <div className="space-y-4" data-testid="test-done">
        <Card>
          <h2 className="text-lg font-semibold">Estimated {t.section === "MATH" ? "Math" : "Reading and Writing"} score: {t.scoreEstimate}</h2>
          <p className="text-sm text-muted-foreground">{right} of {t.questions.length} correct. This is a rough estimate from a short practice test, not an official score.</p>
        </Card>
        <ul className="space-y-3">
          {t.questions.map((q, n) => (
            <li key={q.id}><Card className="gap-1">
              <p className="text-sm font-medium">{n + 1}. {q.stem}</p>
              <p className="text-sm">Your answer: {q.chosen ?? "none"} · Correct: {q.answer}</p>
              <p className="text-sm text-muted-foreground">{q.explanation}</p>
            </Card></li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">Questions you missed were added to your review queue.</p>
      </div>
    );
  }
  const all = t.questions.every((q) => q.chosen);
  return (
    <div className="space-y-4" data-testid="test-run">
      <p className="text-sm font-medium">Module {t.module} of 2{t.route ? ` · ${t.route === "HARD" ? "harder" : "easier"} set` : ""}</p>
      {t.section === "MATH" ? (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setTool(tool === "calc" ? null : "calc")} aria-pressed={tool === "calc"}>Calculator</Button>
          <Button variant="secondary" onClick={() => setTool(tool === "ref" ? null : "ref")} aria-pressed={tool === "ref"}>Reference</Button>
        </div>
      ) : null}
      {tool === "calc" ? <Card><CalculatorPanel /></Card> : null}
      {tool === "ref" ? <Card><ReferenceSheet /></Card> : null}
      <ol className="space-y-4">
        {t.questions.map((q, n) => (
          <li key={q.id}><Card className="gap-3">
            {q.passage ? <p className="text-base leading-relaxed">{q.passage}</p> : null}
            <p className="font-medium">{n + 1}. {q.stem}</p>
            <AnswerGroup value={q.chosen ?? ""} onValueChange={(v) => void choose(q.id, v)} aria-label={`Question ${n + 1} choices`}>
              {q.choices.map((c, k) => (
                <AnswerChoice key={k} value={LETTERS[k]} letter={LETTERS[k]}><span className="mr-2 font-semibold">{LETTERS[k]}</span>{c}</AnswerChoice>
              ))}
            </AnswerGroup>
          </Card></li>
        ))}
      </ol>
      {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
      <Button onClick={submit} disabled={busy}>{all ? (t.module === 1 ? "Submit module 1" : "Finish test") : "Submit with blanks"}</Button>
    </div>
  );
}

export function StartTest({ disabledReason }: { disabledReason: string | null }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  async function start(section: "RW" | "MATH") {
    const r = await fetch("/api/sat/tests", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ section }) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 402) return setError("plan");
    if (!r.ok) return setError("Could not start the test.");
    router.push(`/sat/tests/${d.id}`);
  }
  if (disabledReason) return <p className="rounded-xl bg-subtle p-3 text-sm" data-testid="test-locked">{disabledReason}</p>;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void start("RW")}>Start Reading and Writing test</Button>
        <Button variant="secondary" onClick={() => void start("MATH")}>Start Math test</Button>
      </div>
      {error === "plan" ? <p className="text-sm" data-testid="test-locked">The free plan includes one practice test. See plans for more.</p> : error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
    </div>
  );
}

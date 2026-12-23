"use client";

import * as React from "react";
import { MathText } from "./math-text";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Card } from "@/components/ui/controls";
import { ArrowLeft, ArrowRight, Calculator, Check } from "@/components/ui/icons";
import { ToolHero } from "@/components/tools/tool-hero";
import { ScorePreview, SkillsPreview } from "@/components/landing/previews";
import { PageHeader } from "@/components/ui/layout";
import { ErrorState } from "@/components/ui/states";
import { Spinner } from "@/components/ui/c-ring";
import type { DomainRow, ScoreRange } from "@/lib/sat/engine";
import { sectionOf, type Section } from "@/lib/sat/skills";
import { DomainTable, SectionRanges } from "./score-report";
import { FREE_CHECK_RESULT_KEY } from "./claim-free-check";
import { DesmosWindow } from "./desmos-window";

/** Free SAT check before sign-in (issue 62). Answers stay in this browser until the student saves them. */

type Q = { id: string; skill: string; passage: string | null; stem: string; choices: string[] };
type Result = {
  sections: { section: Section; range: ScoreRange; label: string; correct: number; total: number }[];
  total: { range: ScoreRange; label: string } | null;
  domains: DomainRow[];
  answered: number;
  questions: number;
};
type Saved = { token: string; count: number; answers: Record<string, string>; ids?: Record<number, string>; at: number };

const PROGRESS_KEY = "caliber:free-check";
const LETTERS = ["A", "B", "C", "D"];

const errorText: Record<string, string> = {
  rate_limited: "Too many checks from this connection in the last hour. Try again later.",
  expired: "This check closed after two hours. Start a new one.",
  not_enough_questions: "The questions aren't ready yet. Try again in a few minutes.",
};

export function FreeCheck({ signedIn, count, minutes }: { signedIn: boolean; count: number; minutes: number }) {
  const router = useRouter();
  const [stage, setStage] = React.useState<"intro" | "run" | "grading" | "done">("intro");
  const [saved, setSaved] = React.useState<Saved | null>(null);
  const [index, setIndex] = React.useState(0);
  const [questions, setQuestions] = React.useState<Record<number, Q>>({});
  const [calcOpen, setCalcOpen] = React.useState(false);
  const [loadingQ, setLoadingQ] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [resultToken, setResultToken] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  // Pick up a check in progress after a reload.
  React.useEffect(() => {
    try {
      const raw = sessionStorage.getItem(PROGRESS_KEY);
      if (!raw) return;
      const s = JSON.parse(raw) as Saved;
      if (s.token && Date.now() - s.at < 2 * 3_600_000) setSaved(s);
    } catch {
      /* ignore */
    }
  }, []);

  function persist(next: Saved) {
    setSaved(next);
    try {
      sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      /* private mode: progress just isn't kept across reloads */
    }
  }

  const fetchQuestion = React.useCallback(async (token: string, i: number): Promise<Q | null> => {
    try {
      const r = await fetch(`/api/sat/diagnostic?t=${encodeURIComponent(token)}&i=${i}`);
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(d.error ?? "load");
        return null;
      }
      setQuestions((prev) => ({ ...prev, [i]: d.question }));
      return d.question as Q;
    } catch {
      setError("load");
      return null;
    }
  }, []);

  React.useEffect(() => {
    if (stage !== "run" || !saved) return;
    let live = true;
    (async () => {
      if (!questions[index]) {
        setLoadingQ(true);
        await fetchQuestion(saved.token, index);
        if (live) setLoadingQ(false);
      }
      // Fetch the next one quietly so Next feels instant.
      if (index + 1 < saved.count && !questions[index + 1]) void fetchQuestion(saved.token, index + 1);
    })();
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, index, saved?.token]);

  const currentQ = questions[index];
  const currentIsMath = currentQ ? sectionOf(currentQ.skill) === "MATH" : false;
  // Reading and Writing has no calculator, as on test day: close it when the question changes section.
  React.useEffect(() => {
    if (currentQ && !currentIsMath && calcOpen) setCalcOpen(false);
  }, [currentQ, currentIsMath, calcOpen]);

  function firstUnansweredIndex(s: Saved): number {
    if (Object.keys(s.answers).length >= s.count) return 0;
    for (let idx = 0; idx < s.count; idx++) {
      const qid = s.ids?.[idx] ?? questions[idx]?.id;
      if (!qid || !s.answers[qid]) return idx;
    }
    return 0;
  }

  async function start() {
    setError(null);
    if (saved) {
      setStage("run");
      setIndex(firstUnansweredIndex(saved));
      return;
    }
    try {
      const r = await fetch("/api/sat/diagnostic", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return setError(d.error ?? "start");
      persist({ token: d.token, count: d.count, answers: {}, ids: {}, at: Date.now() });
      setQuestions({});
      setIndex(0);
      setStage("run");
    } catch {
      setError("start");
    }
  }

  function restart() {
    try {
      sessionStorage.removeItem(PROGRESS_KEY);
    } catch {
      /* ignore */
    }
    setSaved(null);
    setQuestions({});
    setResult(null);
    setResultToken(null);
    setCalcOpen(false);
    setStage("intro");
    setError(null);
  }

  async function finish() {
    if (!saved) return;
    setStage("grading");
    setError(null);
    try {
      const r = await fetch("/api/sat/diagnostic/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: saved.token, answers: saved.answers }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setError(d.error ?? "grade");
        setStage("run");
        return;
      }
      setResult(d.result);
      setResultToken(d.resultToken);
      try {
        localStorage.setItem(FREE_CHECK_RESULT_KEY, JSON.stringify({ resultToken: d.resultToken, at: Date.now() }));
        sessionStorage.removeItem(PROGRESS_KEY);
      } catch {
        /* ignore */
      }
      setStage("done");
      window.scrollTo({ top: 0 });
    } catch {
      setError("grade");
      setStage("run");
    }
  }

  async function saveResult() {
    if (!resultToken) return;
    if (!signedIn) {
      router.push(`/sign-in?next=${encodeURIComponent("/sat")}`);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const r = await fetch("/api/sat/diagnostic/claim", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resultToken }),
      });
      if (!r.ok) {
        setError("save");
        return;
      }
      try {
        localStorage.removeItem(FREE_CHECK_RESULT_KEY);
      } catch {
        /* ignore */
      }
      router.push("/sat");
    } catch {
      setError("save");
    } finally {
      setSaving(false);
    }
  }

  if (stage === "intro") {
    return (
      <div className="space-y-8 pb-6" data-testid="free-check">
        <ToolHero
          signedIn={signedIn}
          title="Free SAT check"
          lede="A score range and your weakest skills."
          facts={[`${count} questions`, `~${minutes} min`, "All 8 skill areas"]}
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
          <Card className="gap-5 p-6 sm:p-8">
            <h2 className="text-title font-semibold tracking-[-.01em] text-ink">What you get</h2>
            <ul className="space-y-3 text-body text-ink-2">
              {[
                "A score range for Reading and Writing and for Math",
                "Priority skills to target first",
                "3 questions per skill area, easy to hard",
                "No timer. Skip any question.",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-tile text-ink">
                    <Check className="size-3" bold aria-hidden="true" />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
            {error ? <p role="alert" className="text-sm text-bad-dark">{errorText[error] ?? "The check didn't start. Check your connection and try again."}</p> : null}
            <div className="flex flex-wrap gap-3 border-t pt-5">
              <Button size="lg" onClick={start}>
                {saved ? "Continue your check" : "Start the free check"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              {saved ? <Button size="lg" variant="ghost" onClick={restart}>Start over</Button> : null}
            </div>
            <p className="text-caption text-muted-foreground">Answers stay in this browser until you save.</p>
          </Card>
          <div className="dots space-y-4 rounded-[16px] p-4 shadow-[0_0_0_1px_var(--border)] sm:p-8" role="group" aria-label="Example result">
            <ScorePreview />
            <SkillsPreview />
            <p className="text-center text-caption text-muted-foreground">A short check gives a range, not an official score.</p>
          </div>
        </div>
      </div>
    );
  }

  if (stage === "done" && result) {
    return (
      <div className="space-y-8" data-testid="free-check-result">
        <PageHeader
          kicker="Free SAT check"
          title={result.total ? `Your estimate: ${result.total.label}` : "Your result"}
          lede={`${result.answered} of ${result.questions} answered. An estimate, not an official score.`}
        />
        <Card className="gap-5 p-6">
          <SectionRanges
            total={result.total ? { low: result.total.range.low, high: result.total.range.high } : null}
            sections={result.sections.map((s) => ({ section: s.section, low: s.range.low, high: s.range.high }))}
          />
        </Card>
        <Card className="gap-3 p-6">
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">By domain</h2>
          <DomainTable rows={result.domains} />
          <p className="text-caption text-muted-foreground">Start with the areas where you got the fewest right.</p>
        </Card>
        <Card className="gap-4 p-6 md:max-w-2xl">
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">Keep this result</h2>
          <p className="text-sm text-ink-2">
            Save it to a free account and your practice starts from it: weak domains first, and the questions you missed come back for review.
          </p>
          {error === "save" ? <p role="alert" className="text-sm text-bad-dark">Couldn&apos;t save it just now. Try again.</p> : null}
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={saveResult} disabled={saving}>
              {saving ? <Spinner className="size-4" /> : null}
              {signedIn ? "Save to my SAT progress" : "Save your result"}
            </Button>
            <Button size="lg" variant="ghost" onClick={restart}>Take it again</Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!saved) return <ErrorState onRetry={restart} />;
  const q = questions[index];
  const chosen = q ? saved.answers[q.id] ?? "" : "";
  const answered = Object.keys(saved.answers).length;
  const last = index === saved.count - 1;
  const isMath = q ? sectionOf(q.skill) === "MATH" : false;

  return (
    <div className="space-y-6" data-testid="free-check-run">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-8 max-md:pt-4">
        <p className="text-sm font-medium tabular-nums text-ink">
          Question {index + 1} of {saved.count}
          <span className="text-muted-foreground"> · {answered} answered</span>
        </p>
        <div className="flex items-center gap-2">
          {isMath ? (
            <Button variant="secondary" size="sm" aria-pressed={calcOpen} onClick={() => setCalcOpen((o) => !o)}>
              <Calculator className="size-4" aria-hidden="true" />Calculator
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" onClick={restart}>Leave the check</Button>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Check progress"
        aria-valuenow={index + 1}
        aria-valuemin={1}
        aria-valuemax={saved.count}
        className="h-1.5 w-full overflow-hidden rounded-full bg-track"
      >
        <div className="h-full rounded-full bg-cal-strong transition-[width] duration-300" style={{ width: `${((index + 1) / saved.count) * 100}%` }} />
      </div>
      {error && error !== "save" ? (
        <ErrorState
          title={error === "expired" ? "This check timed out" : "Couldn't load the question"}
          description={errorText[error] ?? "Check your connection and try again."}
          onRetry={error === "expired" ? restart : () => { setError(null); void fetchQuestion(saved.token, index); }}
        />
      ) : !q || loadingQ ? (
        <Card aria-busy="true"><span className="skeleton h-4 w-1/3" /><span className="skeleton mt-4 h-5 w-full" /><span className="skeleton mt-2 h-5 w-4/5" /><div className="mt-6 space-y-2">{[0, 1, 2, 3].map((i) => <span key={i} className="skeleton h-12 w-full rounded-[8px]" />)}</div><span className="sr-only">Loading question</span></Card>
      ) : (
        <Card className="gap-4 p-6">
          {q.passage ? <MathText as="div" className="whitespace-pre-line text-base leading-relaxed text-ink" text={q.passage} /> : null}
          <MathText as="p" className="text-body-lg text-ink" text={q.stem} />
          <AnswerGroup
            value={chosen}
            onValueChange={(v) =>
              persist({
                ...saved,
                answers: { ...saved.answers, [q.id]: v },
                ids: { ...saved.ids, [index]: q.id },
                at: saved.at,
              })
            }
            aria-label={`Question ${index + 1} choices`}
          >
            {q.choices.map((c, k) => (
              <AnswerChoice key={LETTERS[k]} value={LETTERS[k]} letter={LETTERS[k]}><MathText text={c} /></AnswerChoice>
            ))}
          </AnswerGroup>
        </Card>
      )}
      <div className="flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
          <ArrowLeft className="size-4" aria-hidden="true" />Back
        </Button>
        {last ? (
          <Button onClick={finish} disabled={stage === "grading"}>
            {stage === "grading" ? <Spinner className="size-4" /> : null}
            See my result
          </Button>
        ) : (
          <Button onClick={() => setIndex((i) => Math.min(saved.count - 1, i + 1))}>
            {chosen ? "Next" : "Skip"}<ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>
      {last && answered < saved.count ? (
        <p className="text-right text-caption text-muted-foreground">{saved.count - answered} unanswered. They count as wrong.</p>
      ) : null}
      <p className="text-caption text-muted-foreground">
        <Link className="underline" href="/sat-prep">About Caliber&apos;s SAT prep</Link>
      </p>
      {calcOpen && isMath ? <DesmosWindow exam onClose={() => setCalcOpen(false)} /> : null}
    </div>
  );
}

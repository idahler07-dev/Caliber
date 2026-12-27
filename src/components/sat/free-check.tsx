"use client";

import * as React from "react";
import { MathText } from "./math-text";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, Card } from "@/components/ui/controls";
import { AnswerArt } from "./answer-art";
import { ErrorState } from "@/components/ui/states";
import type { DomainRow, ScoreRange } from "@/lib/sat/engine";
import { sectionOf, type Section } from "@/lib/sat/skills";
import { DomainTable, SectionRanges } from "./score-report";
import { FREE_CHECK_RESULT_KEY } from "./claim-free-check";
import { DesmosWindow } from "./desmos-window";

/** Free SAT check before sign-in (issue 62). Progress stays in this tab. Finishing sends the answers for grading. */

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
  save_expired: "This check result expired or is no longer available. Start a new one to save your score.",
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
  const [errorKind, setErrorKind] = React.useState<"load" | "grade" | null>(null);
  const [result, setResult] = React.useState<Result | null>(null);
  const [resultToken, setResultToken] = React.useState<string | null>(null);
  const [starting, setStarting] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);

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

  const fetchQuestion = React.useCallback(
    async (token: string, i: number, opts?: { silent?: boolean; signal?: AbortSignal }): Promise<Q | null> => {
      const silent = opts?.silent ?? false;
      const signal = opts?.signal;
      try {
        const r = await fetch(`/api/sat/diagnostic?t=${encodeURIComponent(token)}&i=${i}`, { signal });
        if (signal?.aborted) return null;
        const d = await r.json().catch(() => ({}));
        if (signal?.aborted) return null;
        if (!r.ok) {
          if (!silent) {
            setErrorKind("load");
            setError(d.error ?? "load");
          }
          return null;
        }
        setQuestions((prev) => ({ ...prev, [i]: d.question }));
        return d.question as Q;
      } catch {
        if (signal?.aborted) return null;
        if (!silent) {
          setErrorKind("load");
          setError("load");
        }
        return null;
      }
    },
    [],
  );

  React.useEffect(() => {
    if (stage !== "run" || !saved) return;
    const controller = new AbortController();
    abortRef.current = controller;
    (async () => {
      if (!questions[index]) {
        setLoadingQ(true);
        await fetchQuestion(saved.token, index, { signal: controller.signal });
        if (!controller.signal.aborted) setLoadingQ(false);
      }
      // Fetch the next one quietly so Next feels instant.
      if (!controller.signal.aborted && index + 1 < saved.count && !questions[index + 1]) {
        void fetchQuestion(saved.token, index + 1, { silent: true, signal: controller.signal });
      }
    })();
    return () => {
      controller.abort();
      if (abortRef.current === controller) abortRef.current = null;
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
    setErrorKind(null);
    if (saved) {
      setStage("run");
      setIndex(firstUnansweredIndex(saved));
      return;
    }
    setStarting(true);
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
    } finally {
      setStarting(false);
    }
  }

  function restart() {
    abortRef.current?.abort();
    abortRef.current = null;
    try {
      sessionStorage.removeItem(PROGRESS_KEY);
      localStorage.removeItem(FREE_CHECK_RESULT_KEY);
    } catch {
      /* ignore */
    }
    setLoadingQ(false);
    setSaved(null);
    setQuestions({});
    setResult(null);
    setResultToken(null);
    setCalcOpen(false);
    setStage("intro");
    setError(null);
    setErrorKind(null);
  }

  async function finish() {
    if (!saved) return;
    setStage("grading");
    setError(null);
    setErrorKind(null);
    try {
      const r = await fetch("/api/sat/diagnostic/grade", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: saved.token, answers: saved.answers }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        setErrorKind("grade");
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
      setErrorKind("grade");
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
    setErrorKind(null);
    try {
      const r = await fetch("/api/sat/diagnostic/claim", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ resultToken }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (r.status === 400 || r.status === 404) {
          try {
            localStorage.removeItem(FREE_CHECK_RESULT_KEY);
          } catch {
            /* ignore */
          }
          setResultToken(null);
          setError(d.error === "expired" || r.status === 400 || r.status === 404 ? "save_expired" : "save");
          return;
        }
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
      <div className="mx-auto max-w-[1040px] pt-8 pb-6 md:pt-12" data-testid="free-check">
        <h1 className="mb-6 text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em] text-ink">
          Free SAT check
        </h1>
        <div className="group grid overflow-clip rounded-[20px] border border-line bg-surface md:grid-cols-2">
          <div className="min-w-0 space-y-5 p-5 lg:p-8">
            <h2 className="text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
              {saved ? `${Object.keys(saved.answers).length} of ${saved.count} answered` : `${count} questions · about ${minutes} min`}
            </h2>
            <ul className="space-y-2 text-body-sm text-ink-2 sm:text-base">
              <li>Get score ranges for Reading and Writing and Math.</li>
              <li>See which skills to practice first.</li>
              <li>Take your time. Skipped questions count as wrong.</li>
            </ul>
            {error && <p role="alert" className="text-sm text-bad-ink">{errorText[error] ?? "The check didn’t start. Check your connection and try again."}</p>}
            <div className="flex flex-wrap gap-2">
              <Button size="lg" className="max-sm:w-full" onClick={start} disabled={starting}>
                {saved ? "Resume" : starting ? "Starting…" : "Start the free check"}
              </Button>
              {saved && (
                <Button size="lg" variant="ghost" className="max-sm:w-full" onClick={() => {
                  if (window.confirm("Discard your answers and start over?")) restart();
                }}>Start over</Button>
              )}
            </div>
          </div>
          <div aria-hidden="true" className="relative min-h-32 overflow-hidden bg-surface-2">
            <AnswerArt className="absolute bottom-0 left-1/2 w-[230px] max-w-full -translate-x-1/2 md:w-[95%] md:max-w-[440px] motion-safe:[&>g:last-child]:transition-transform motion-safe:[&>g:last-child]:duration-300 motion-safe:group-hover:[&>g:last-child]:-translate-x-1 motion-safe:group-hover:[&>g:last-child]:translate-y-1" />
          </div>
        </div>
      </div>
    );
  }

  if (stage === "done" && result) {
    return (
      <div className="mx-auto max-w-[1040px] space-y-5 pt-8 pb-6 md:pt-12" data-testid="free-check-result">
        <div>
          <h1 className="text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em]">Your SAT estimate</h1>
          <p className="mt-2 text-body-sm text-ink-2">{result.answered} of {result.questions} answered</p>
        </div>
        <Card className="gap-5 p-4 sm:p-6">
          <SectionRanges
            total={result.total ? { low: result.total.range.low, high: result.total.range.high } : null}
            sections={result.sections.map((s) => ({ section: s.section, low: s.range.low, high: s.range.high }))}
          />
          <div className="space-y-3 border-t border-line pt-5">
            <p className="text-body-sm text-ink-2">
              {signedIn ? "Save this result" : "Sign in to save this result"} and review the questions you missed.
            </p>
            {(error === "save" || error === "save_expired") && (
              <p role="alert" className="text-sm text-bad-ink">
                {error === "save_expired" ? errorText.save_expired : "Couldn’t save it just now. Try again."}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button size="lg" className="max-sm:w-full" onClick={saveResult} disabled={saving || error === "save_expired"}>
                {saving ? "Saving…" : "Save my result"}
              </Button>
              <Button size="lg" className="max-sm:w-full" variant="ghost" onClick={restart} disabled={saving}>Take it again</Button>
            </div>
          </div>
        </Card>
        <Card className="gap-3 p-4 sm:p-6">
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">By domain</h2>
          <DomainTable rows={result.domains} />
          <p className="text-caption text-muted-foreground">Start with the areas where you got the fewest right.</p>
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
    <div className="mx-auto max-w-[770px] space-y-4 pb-6 sm:space-y-6" data-testid="free-check-run">
      <div className="flex flex-wrap items-center justify-between gap-3 pt-8 max-md:pt-4">
        <p className="text-sm font-medium tabular-nums text-ink">
          Question {index + 1} of {saved.count}
          <span className="text-muted-foreground"> · {answered} answered</span>
        </p>
        <div className="flex items-center gap-2">
          {isMath ? (
            <Button variant="secondary" size="sm" aria-pressed={calcOpen} onClick={() => setCalcOpen((o) => !o)}>
              Calculator
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" disabled={stage === "grading"} onClick={() => {
            abortRef.current?.abort();
            abortRef.current = null;
            setCalcOpen(false);
            setLoadingQ(false);
            setError(null);
            setErrorKind(null);
            setStage("intro");
          }}>Leave the check</Button>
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
        <div className="h-full rounded-full bg-cal-strong motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${((index + 1) / saved.count) * 100}%` }} />
      </div>
      {error && error !== "save" && error !== "save_expired" ? (
        <ErrorState
          title={
            error === "expired"
              ? "This check timed out"
              : errorKind === "grade" || error === "grade"
                ? "Couldn't grade your check"
                : "Couldn't load the question"
          }
          description={
            errorText[error] ??
            (errorKind === "grade" || error === "grade"
              ? "Your answers are still saved here. Check your connection and try again."
              : "Check your connection and try again.")
          }
          onRetry={
            error === "expired"
              ? restart
              : errorKind === "grade" || error === "grade"
                ? () => void finish()
                : () => {
                    setError(null);
                    setErrorKind(null);
                    void fetchQuestion(saved.token, index);
                  }
          }
        />
      ) : !q || loadingQ ? (
        <Card aria-busy="true"><span className="skeleton h-4 w-1/3" /><span className="skeleton mt-4 h-5 w-full" /><span className="skeleton mt-2 h-5 w-4/5" /><div className="mt-6 space-y-2">{[0, 1, 2, 3].map((i) => <span key={i} className="skeleton h-12 w-full rounded-[8px]" />)}</div><span className="sr-only">Loading question</span></Card>
      ) : (
        <Card className="gap-4 p-4 sm:p-6">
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
        <Button variant="secondary" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0 || stage === "grading"}>
          Back
        </Button>
        {last ? (
          <Button onClick={finish} disabled={stage === "grading"}>
            {stage === "grading" ? "Grading…" : "See my result"}
          </Button>
        ) : (
          <Button onClick={() => setIndex((i) => Math.min(saved.count - 1, i + 1))}>
            {chosen ? "Next" : "Skip"}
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

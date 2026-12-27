"use client";
/*
 * Practice tests in the Quiet kit, after Bluebook (design/SAT-SUITE-PLAN.md): a top bar with the
 * module and a timer you can hide, one question at a time with Back and Next, a navigator grid
 * (answered, unanswered, marked), and a check page before submitting. When done: the estimate,
 * right out of total as a bar, then each question as a row with its explanation under a disclosure.
 */
import * as React from "react";
import { rememberFullTest } from "./test-mode";
import { MathText } from "./math-text";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Big, Grow, Tile } from "@/components/ui/bento";
import { Button } from "@/components/ui/button";
import { ResultMark } from "@/components/ui/controls";
import { ChevronDown } from "@/components/ui/icons";
import { DesmosWindow } from "./desmos-window";
import { formatClock } from "./parts";
import { BluebookExamShell } from "@/components/bluebook/BluebookExamShell";
import { BluebookIntro } from "@/components/bluebook/BluebookIntro";
import type { BluebookModule, OptionKey } from "@/components/bluebook/types";
import { Dialog } from "@/components/ui/overlays";
import { DomainTable } from "./score-report";
import { domainReport, isGridInCorrect, scoreRange } from "@/lib/sat/engine";
import { satHtmlToPlainText } from "@/lib/sat/rich-html";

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
const SECTION_NAME = { RW: "Reading and Writing", MATH: "Math" } as const;

const DIRECTIONS = {
  RW: "Each question has a short passage, or a pair of passages, and one question about it. Read the passage, then pick the best answer. Every question is multiple choice, and you can mark any question to come back to it.",
  MATH: "Most questions are multiple choice. Some ask you to type the answer in a box: a whole number, a decimal, or a fraction like 7/2. The graphing calculator and the reference sheet are in the top bar on every question. You can mark any question to come back to it.",
} as const;

/* Module start times survive a reload, so the timer keeps counting from when you began. */
function useModuleClock(testId: string, module: number, seconds: number, running: boolean) {
  const key = `caliber:test:${testId}:m${module}`;
  const [startedAt, setStartedAt] = React.useState<number | null>(null);
  const [now, setNow] = React.useState(() => Date.now());
  React.useEffect(() => {
    try {
      const v = Number(localStorage.getItem(key));
      setStartedAt(Number.isFinite(v) && v > 0 ? v : null);
    } catch {
      setStartedAt(null);
    }
  }, [key]);
  React.useEffect(() => {
    if (!running || startedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [running, startedAt]);
  const start = React.useCallback(() => {
    const at = Date.now();
    try {
      localStorage.setItem(key, String(at));
    } catch {
      /* private mode: the timer still runs, it just restarts after a reload */
    }
    setStartedAt(at);
    setNow(at);
  }, [key]);
  const remaining = startedAt === null ? seconds : Math.max(0, seconds - Math.floor((now - startedAt) / 1000));
  return { started: startedAt !== null, start, remaining };
}

/* The exam takes the whole window, as on test day; the page behind it stops scrolling. */
function useLockScroll() {
  React.useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
}

function ExamFrame({ children, label }: { children: React.ReactNode; label: string }) {
  useLockScroll();
  return (
    <div role="region" aria-label={label} className="fixed inset-0 z-[60] flex flex-col bg-white" data-testid="test-run">
      {children}
    </div>
  );
}

export function TestRunner({ initial, studentName, exam = false }: { initial: T; studentName: string; exam?: boolean }) {
  const router = useRouter();
  const [t, setT] = React.useState(initial);
  const [busy, setBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [untimed, setUntimed] = React.useState(false);
  /* Answers wait a moment before saving, so typing a response doesn't send every key. */
  const [saveFailed, setSaveFailed] = React.useState(false);
  const pending = React.useRef(new Map<string, string | null>());
  const timers = React.useRef(new Map<string, number>());
  const inFlight = React.useRef(new Map<string, Promise<boolean>>());
  const submittedModuleRef = React.useRef<number | null>(null);
  const [submittedModule, setSubmittedModule] = React.useState<number | null>(null);

  React.useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      for (const id of activeTimers.values()) window.clearTimeout(id);
      activeTimers.clear();
    };
  }, []);

  const isFull = t.length === "full" || t.questions.length > 8;
  const moduleSeconds = isFull ? (t.section === "RW" ? 32 * 60 : 35 * 60) : 10 * 60;
  const inProgress = t.status === "IN_PROGRESS";
  const clock = useModuleClock(t.id, t.module, moduleSeconds, inProgress);
  const anyAnswered = t.questions.some((x) => x.chosen);

  // A module with answers in it has started, even if this browser never saw its start.
  React.useEffect(() => {
    if (inProgress && anyAnswered && !clock.started) clock.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inProgress, anyAnswered, clock.started]);

  React.useEffect(() => {
    setTool(null);
  }, [t.module]);

  /* Practice without a timer is remembered for this test. */
  React.useEffect(() => {
    try {
      setUntimed(localStorage.getItem(`caliber:test:${t.id}:untimed`) === "1");
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
  }, [t.id]);
  function changeUntimed(v: boolean) {
    setUntimed(v);
    try {
      localStorage.setItem(`caliber:test:${t.id}:untimed`, v ? "1" : "0");
    } catch {
      /* private mode */
    }
  }

  const save = React.useCallback(function save(qid: string, value: string | null): Promise<boolean> {
    const prev = inFlight.current.get(qid) ?? Promise.resolve(true);
    const next: Promise<boolean> = prev.catch(() => true).then(async () => {
      const r = await fetch(`/api/sat/tests/${t.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "answer", questionId: qid, chosen: value ?? "" }),
      }).catch(() => null);
      if (!r?.ok) {
        // Never replace a newer edit with an older failed request.
        if (inFlight.current.get(qid) === next && !pending.current.has(qid)) {
          pending.current.set(qid, value);
          setSaveFailed(true);
        }
        return false;
      }
      return true;
    });
    inFlight.current.set(qid, next);
    void next.finally(() => {
      if (inFlight.current.get(qid) === next) inFlight.current.delete(qid);
      if (!inFlight.current.size && !pending.current.size) setSaveFailed(false);
    });
    return next;
  }, [t.id]);
  function choose(qid: string, value: string | null) {
    setT((p) => ({ ...p, questions: p.questions.map((q) => (q.id === qid ? { ...q, chosen: value } : q)) }));
    pending.current.set(qid, value);
    window.clearTimeout(timers.current.get(qid));
    timers.current.set(
      qid,
      window.setTimeout(() => {
        timers.current.delete(qid);
        const v = pending.current.get(qid);
        pending.current.delete(qid);
        if (v !== undefined) void save(qid, v);
      }, 350),
    );
  }
  // A failed write stays queued in this tab until it is acknowledged.
  const flush = React.useCallback(async () => {
    for (const id of timers.current.values()) window.clearTimeout(id);
    timers.current.clear();
    const todo = [...pending.current.entries()];
    pending.current.clear();
    for (const [qid, value] of todo) void save(qid, value);
    await Promise.all(inFlight.current.values());
    return !pending.current.size && !inFlight.current.size;
  }, [save]);

  React.useEffect(() => {
    const retry = () => { if (pending.current.size) void flush(); };
    const warn = (event: BeforeUnloadEvent) => {
      if (pending.current.size || inFlight.current.size) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener("online", retry);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("online", retry);
      window.removeEventListener("beforeunload", warn);
    };
  }, [flush]);

  async function leave() {
    setBusy(true);
    if (await flush()) {
      router.push("/sat/tests");
    } else {
      setBusy(false);
      setSaveFailed(true);
    }
  }

  async function submit(): Promise<boolean> {
    if (submittedModuleRef.current === t.module) return false;
    setBusy(true);
    setError(null);
    try {
      const savedOk = await flush();
      if (!savedOk) {
        setError("Some answers didn't save. Check your connection and try submitting again.");
        return false;
      }
      const r = await fetch(`/api/sat/tests/${t.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "submitModule", expectedModule: t.module }),
      });
      if (!r.ok) {
        setError("The module didn't submit. Your answers are saved, so try again.");
        return false;
      }
      // Lock this module once the server acknowledges submission so a failed follow-up GET cannot double-submit Module 2.
      submittedModuleRef.current = t.module;
      setSubmittedModule(t.module);
      const res = await fetch(`/api/sat/tests/${t.id}`);
      const g = await res.json().catch(() => null);
      if (!res.ok || !g?.test) {
        setError("The module submitted, but we couldn't load the next step. Reload the page to continue.");
        return false;
      }
      try {
        localStorage.removeItem(`caliber:test:${t.id}:m${t.module}`);
      } catch {
        /* ignore */
      }
      submittedModuleRef.current = null;
      setSubmittedModule(null);
      setT(g.test);
      router.refresh();
      return true;
    } catch {
      setError("The module didn't submit. Check your connection and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  const bbModule = React.useMemo<BluebookModule>(
    () => ({
      id: `${t.id}:m${t.module}`,
      sectionTitle: `Section ${t.section === "MATH" ? 2 : 1}, Module ${t.module}: ${SECTION_NAME[t.section]}`,
      directions: DIRECTIONS[t.section],
      durationSeconds: moduleSeconds,
      isMath: t.section === "MATH",
      questions: t.questions.map((x, i) => ({
        id: x.id,
        number: i + 1,
        type: x.choices.length === 0 ? "spr" : "mcq",
        passage: x.passage ?? "",
        stem: x.stem,
        options: x.choices.map((text, k) => ({ key: LETTERS[k] as OptionKey, text })),
      })),
    }),
    // The questions are fixed for a module; answers live in the shell.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t.id, t.module, t.section, moduleSeconds, t.questions.length],
  );
  const firstAnswers = React.useMemo(
    () => Object.fromEntries(t.questions.filter((x) => x.chosen).map((x) => [x.id, x.chosen as string])),
    // Read once per module; the shell keeps its own copy after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t.id, t.module],
  );

  if (t.status === "DONE" || t.status === "DIAGNOSTIC") {
    if (exam && t.section === "RW") return <ExamBreak testId={t.id} result={<TestResult t={t} />} />;
    return <TestResult t={t} />;
  }

  const n = t.questions.length;
  const answeredCount = t.questions.filter((x) => x.chosen).length;
  const unansweredCount = n - answeredCount;
  const lastModule = t.module === 2;
  const submitLabel = unansweredCount === 0 ? (lastModule ? "Finish section" : "Submit module 1") : "Submit with blanks";
  const minutes = Math.round(moduleSeconds / 60);

  const exitDialog = (
    <Dialog
      open={exitOpen}
      onOpenChange={(open) => { if (!busy) setExitOpen(open); }}
      title="Leave the test?"
      description={saveFailed
        ? "Some answers are still in this tab. Reconnect and try leaving again to save them."
        : clock.started && !untimed ? "Your answers will be saved. The timer keeps running while you’re away." : "You can resume this test from Practice tests."}
      footer={
        <>
          <Button disabled={busy} onClick={() => setExitOpen(false)}>Stay</Button>
          <Button variant="secondary" disabled={busy} onClick={() => void leave()}>{busy ? "Saving…" : "Leave"}</Button>
        </>
      }
    />
  );

  /* Directions before each module; the timer starts on Start. */
  if (!clock.started) {
    const kicker = t.module === 1 ? (exam && t.section === "MATH" ? "Break is over" : "Directions") : "Module 1 is done";
    const lead =
      t.module === 2 && t.route
        ? `${t.route === "HARD" ? "How you did in module 1 decided this module: it's the harder one." : "How you did in module 1 decided this module."}\n\n`
        : "";
    return (
      <ExamFrame label="Practice test">
        <BluebookIntro
          kicker={kicker}
          title={bbModule.sectionTitle}
          directions={`${lead}${DIRECTIONS[t.section]}`}
          facts={[["Questions", String(n)], ["Time", `${minutes} min`], ["Calculator", t.section === "MATH" ? "Yes" : "No"]]}
          untimed={untimed}
          onUntimedChange={changeUntimed}
          onStart={clock.start}
          onLeave={() => setExitOpen(true)}
        />
        {exitDialog}
      </ExamFrame>
    );
  }

  return (
    <ExamFrame label="Practice test">
      <BluebookExamShell
        key={`${t.id}:${t.module}`}
        module={bbModule}
        studentName={studentName}
        initialAnswers={firstAnswers}
        onAnswer={(qid, v) => choose(qid, v)}
        secondsLeft={clock.remaining}
        untimed={untimed}
        calculatorOpen={tool === "calc"}
        onOpenCalculator={() => setTool((c) => (c === "calc" ? null : "calc"))}
        onSubmit={() => submit()}
        submitting={busy || submittedModule === t.module}
        submitLabel={submittedModule === t.module ? "Reload to continue" : submitLabel}
        error={saveFailed ? "Answers are waiting in this tab. Keep it open. We’ll retry when you reconnect." : error}
        onLeave={() => setExitOpen(true)}
      />
      {exitDialog}
      {tool === "calc" ? <DesmosWindow exam onClose={() => setTool(null)} /> : null}
    </ExamFrame>
  );
}

/* The 10-minute break between Reading and Writing and Math, in a full test. */
function ExamBreak({ testId, result }: { testId: string; result: React.ReactNode }) {
  const router = useRouter();
  const clock = useModuleClock(testId, 99, 10 * 60, true);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showResult, setShowResult] = React.useState(false);
  React.useEffect(() => {
    if (!clock.started) clock.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clock.started]);

  async function resume() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/sat/tests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ section: "MATH", length: "full" }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 402) return setError("plan");
      if (!r.ok) return setError("Math didn't start. Try again.");
      rememberFullTest(d.id);
      router.push(`/sat/tests/${d.id}?exam=1`);
    } catch {
      setError("Math didn't start. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (showResult) return <>{result}</>;
  return (
    <ExamFrame label="Break">
      <div className="bb-root bb-break-root">
        <main className="bb-break-layout">
          <section className="bb-break-left">
            <div className="bb-break-box" role="timer" aria-label="Break time left">
              <div className="bb-break-box-label">Remaining Break Time</div>
              <div className="bb-break-box-clock">{formatClock(clock.remaining)}</div>
            </div>
            <button type="button" className="bb-yellow-btn" onClick={() => void resume()} disabled={busy || error === "plan"} aria-busy={busy}>
              {busy ? "Starting…" : clock.remaining === 0 ? "Start Math" : "Resume Testing"}
            </button>
            {error === "plan" ? (
              <p role="alert">Math isn’t available on your plan. <Link className="underline" href="/settings/plan">See plans</Link></p>
            ) : error ? <p role="alert">{error}</p> : null}
          </section>
          <section className="bb-break-right">
            <h1>Practice Test Break</h1>
            <hr />
            <h2>Take a 10-minute break</h2>
            <p>You finished Reading and Writing. Math comes next, with two 35-minute modules.</p>
            <ol>
              <li>Keep this page open during your break.</li>
              <li>Put away your notes and clear your desk.</li>
              <li>Resume when you’re ready to begin Math.</li>
            </ol>
            <button type="button" className="mt-6 min-h-11 underline" onClick={() => setShowResult(true)}>See Reading and Writing result</button>
          </section>
        </main>
      </div>
    </ExamFrame>
  );
}

/* The finished test: estimate first, then every question with its answer and explanation. */
function TestResult({ t }: { t: T }) {
  const isRight = (q: Q) => {
    if (!q.chosen || !q.answer) return false;
    return q.choices.length === 0 ? isGridInCorrect(q.chosen, q.answer) : q.chosen === q.answer;
  };
  const right = t.questions.filter(isRight).length;
  const total = t.questions.length;
  const missed = total - right;
  // A range, not one number (issue 63): fewer questions, wider range.
  const range = t.scoreEstimate != null ? scoreRange(t.scoreEstimate, total) : null;
  const domains = domainReport(t.questions.filter((q) => q.skill).map((q) => ({ skill: q.skill!, correct: isRight(q) })));
  return (
    <div className="space-y-4" data-testid="test-done">
      <div className="grid gap-3 md:grid-cols-3">
        <Tile title={`${SECTION_NAME[t.section]} estimate`} art="target" className="md:col-span-2">
          <Big unit="of 800">{range ? `${range.low}\u2013${range.high}` : "—"}</Big>
          <div className="space-y-2">
            <div role="img" aria-label={`${right} of ${total} correct`} className="relative h-1.5 overflow-hidden rounded-full bg-track">
              <Grow to={total ? (right / total) * 100 : 0} className="bg-ink" />
            </div>
            <p className="text-label text-muted-foreground tabular-nums">
              {right} of {total} correct. A range, because {total} questions can only narrow your score so far. An estimate from practice, not an official score.
            </p>
          </div>
        </Tile>
        <Tile title="Next" art="review">
          <p className="text-sm text-ink-2">
            {missed > 0 ? `${missed} missed ${missed === 1 ? "question is" : "questions are"} in your review queue.` : "Nothing missed. Nice work."}
          </p>
          <div className="mt-auto flex flex-wrap gap-2">
            {missed > 0 ? (
              <Button asChild size="sm">
                <Link href="/sat/review">Review missed</Link>
              </Button>
            ) : null}
            <Button asChild variant="secondary" size="sm">
              <Link href="/sat/tests">All tests</Link>
            </Button>
          </div>
        </Tile>
      </div>
      {domains.length > 0 ? (
        <Tile title="By domain" art="chart">
          <DomainTable rows={domains} practiceLinks />
        </Tile>
      ) : null}
      <Tile title="Questions" art="sat">
        <ol className="-mt-1 flex flex-col divide-y">
          {t.questions.map((q, n) => {
            const ok = isRight(q);
            return (
              <li key={q.id} className="py-3 last:pb-0">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start gap-3 rounded-lg outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                    <span className="w-6 shrink-0 pt-px text-sm font-medium text-muted-foreground tabular-nums">{n + 1}</span>
                    <ResultMark result={ok ? "right" : "wrong"} className="mt-px" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-body-sm text-ink">{satHtmlToPlainText(q.stem, 180)}</span>
                      <span className="mt-0.5 block text-label text-muted-foreground tabular-nums">
                        {ok ? `You answered ${q.chosen}` : `You answered ${q.chosen || "nothing"} · Answer ${q.answer}`}
                      </span>
                    </span>
                    <ChevronDown aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                    <span className="sr-only">{ok ? "Correct" : "Incorrect"}. Show the explanation</span>
                  </summary>
                  <MathText as="div" className="mt-2 ml-[60px] text-body-sm text-ink-2 max-sm:ml-9" text={q.explanation} />
                </details>
              </li>
            );
          })}
        </ol>
      </Tile>
    </div>
  );
}

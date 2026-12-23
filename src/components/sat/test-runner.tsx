"use client";
/*
 * Practice tests in the Quiet kit, after Bluebook (design/SAT-SUITE-PLAN.md): a top bar with the
 * module and a timer you can hide, one question at a time with Back and Next, a navigator grid
 * (answered, unanswered, marked), and a check page before submitting. When done: the estimate,
 * right out of total as a bar, then each question as a row with its explanation under a disclosure.
 */
import * as React from "react";
import { MathText } from "./math-text";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Big, Grow, Tile } from "@/components/ui/bento";
import { Button } from "@/components/ui/button";
import { ResultMark, Segmented } from "@/components/ui/controls";
import {
  ArrowRight,
  ChevronDown,
  Play,
} from "@/components/ui/icons";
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

/* Full-window screen between parts: directions, a finished module, the break. */
function ExamCard({ kicker, title, children }: { kicker: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 items-center justify-center overflow-auto bg-subtle p-4 sm:p-8">
      <div className="w-full max-w-xl rounded-[16px] bg-white p-6 shadow-[0_0_0_1px_var(--border),var(--sh-md)] sm:p-10">
        <div className="text-label font-semibold text-sky-text">{kicker}</div>
        <h2 className="mt-2 text-[28px] leading-9 font-semibold tracking-[-0.025em] text-ink">{title}</h2>
        <div className="mt-4 space-y-5">{children}</div>
      </div>
    </div>
  );
}

export function TestRunner({ initial, exam = false }: { initial: T; exam?: boolean }) {
  const router = useRouter();
  const [t, setT] = React.useState(initial);
  const [busy, setBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [exitOpen, setExitOpen] = React.useState(false);
  const [untimed, setUntimed] = React.useState(false);
  /* Answers wait a moment before saving, so typing a response doesn't send every key. */
  const pending = React.useRef(new Map<string, string | null>());
  const timers = React.useRef(new Map<string, number>());
  const inFlight = React.useRef(new Map<string, Promise<boolean>>());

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

  function save(qid: string, value: string | null): Promise<boolean> {
    const prev = inFlight.current.get(qid) ?? Promise.resolve(true);
    const next = prev.catch(() => true).then(async () => {
      const r = await fetch(`/api/sat/tests/${t.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "answer", questionId: qid, chosen: value ?? "" }),
      }).catch(() => null);
      if (!r?.ok) {
        setError("Your answer didn't save. Pick it again to retry.");
        return false;
      }
      setError(null);
      return true;
    });
    inFlight.current.set(qid, next);
    void next.finally(() => {
      if (inFlight.current.get(qid) === next) inFlight.current.delete(qid);
    });
    return next;
  }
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
  /* Before a module is submitted, send whatever is still waiting and wait for in-flight saves. */
  async function flush(): Promise<boolean> {
    for (const id of timers.current.values()) window.clearTimeout(id);
    timers.current.clear();
    const todo = [...pending.current.entries()];
    pending.current.clear();
    let allOk = true;
    for (const [qid, v] of todo) {
      if (!(await save(qid, v))) allOk = false;
    }
    const ongoing = [...inFlight.current.values()];
    for (const p of ongoing) {
      if (!(await p)) allOk = false;
    }
    return allOk;
  }
  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const savedOk = await flush();
      if (!savedOk) {
        setError("Some answers didn't save. Check your connection and try submitting again.");
        return;
      }
      const r = await fetch(`/api/sat/tests/${t.id}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "submitModule" }),
      });
      if (!r.ok) return setError("The module didn't submit. Your answers are saved, so try again.");
      const res = await fetch(`/api/sat/tests/${t.id}`);
      const g = await res.json().catch(() => null);
      if (!res.ok || !g?.test) {
        setError("The module submitted, but we couldn't load the next step. Reload the page to continue.");
        return;
      }
      try {
        localStorage.removeItem(`caliber:test:${t.id}:m${t.module}`);
      } catch {
        /* ignore */
      }
      setT(g.test);
      router.refresh();
    } catch {
      setError("The module didn't submit. Check your connection and try again.");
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
      onOpenChange={setExitOpen}
      title="Leave the test?"
      description="Your answers are saved. The timer keeps running, so come back soon to finish this module."
      footer={
        <>
          <Button variant="secondary" onClick={() => setExitOpen(false)}>
            Keep testing
          </Button>
          <Button asChild>
            <Link href="/sat/tests">Leave the test</Link>
          </Button>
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
        studentName="Caliber practice test"
        initialAnswers={firstAnswers}
        onAnswer={(qid, v) => choose(qid, v)}
        secondsLeft={clock.remaining}
        untimed={untimed}
        calculatorOpen={tool === "calc"}
        onOpenCalculator={() => setTool((c) => (c === "calc" ? null : "calc"))}
        onSubmit={() => void submit()}
        submitting={busy}
        submitLabel={submitLabel}
        error={error}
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
      <div className="flex h-14 items-center justify-between gap-3 border-b px-4 sm:px-6">
        <span className="text-sm font-semibold text-ink">Break</span>
        <Button variant="ghost" size="sm" onClick={() => setShowResult(true)}>
          See Reading and Writing result
        </Button>
      </div>
      <ExamCard kicker="Reading and Writing is done" title="Take a 10-minute break">
        <div className="text-center">
          <div className="text-[56px] leading-[60px] font-semibold tracking-[-0.03em] text-ink tabular-nums" role="timer" aria-label="Break time left">
            {formatClock(clock.remaining)}
          </div>
          <p className="mt-2 text-body text-ink-2">Stand up, drink some water, rest your eyes. Math comes next: 2 modules, 35 minutes each.</p>
        </div>
        {error === "plan" ? (
          <div className="space-y-3 rounded-[16px] bg-warn-bg p-4">
            <p className="text-sm text-warn">Your plan includes one practice test, so the Math section isn&apos;t part of it.</p>
            <Button asChild variant="secondary" size="sm">
              <Link href="/settings/plan">See plans</Link>
            </Button>
          </div>
        ) : error ? (
          <p role="alert" className="text-sm text-bad-dark">
            {error}
          </p>
        ) : null}
        <Button size="lg" className="w-full" onClick={() => void resume()} disabled={busy || error === "plan"} aria-busy={busy}>
          {clock.remaining === 0 ? "Start Math" : "Resume testing now"}
          <ArrowRight aria-hidden="true" />
        </Button>
      </ExamCard>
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
                        {ok ? `You answered ${q.chosen}` : `You answered ${q.chosen ?? "nothing"} · Answer ${q.answer}`}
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

export function StartTest({ disabledReason }: { disabledReason: string | null }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [length, setLength] = React.useState<"short" | "full" | "exam">("short");
  const [section, setSection] = React.useState<"RW" | "MATH">("RW");
  async function start() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/sat/tests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(length === "exam" ? { section: "RW", length: "full" } : { section, length }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 402) return setError("plan");
      if (!r.ok) return setError("The test didn't start. Try again.");
      router.push(`/sat/tests/${d.id}${length === "exam" ? "?exam=1" : ""}`);
    } catch {
      setError("The test didn't start. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  const lengthLine =
    length === "exam"
      ? "Reading and Writing, a 10-minute break, then Math: 4 timed modules, about 2 hours 14 minutes, as on test day."
      : length === "short"
      ? "2 short modules of 4 questions, 10 minutes each."
      : section === "RW"
        ? "2 timed modules of up to 27 questions, 32 minutes each, as on test day."
        : "2 timed modules of up to 22 questions, 35 minutes each, as on test day.";

  if (disabledReason || error === "plan") {
    return (
      <Tile title="Start a practice test" art="lock">
        <p className="text-sm text-ink-2" data-testid="test-locked">
          {disabledReason ?? "The free plan includes one practice test, and you have used it."}
        </p>
        <div>
          <Button asChild variant="secondary" size="sm">
            <Link href="/settings/plan">See plans</Link>
          </Button>
        </div>
      </Tile>
    );
  }
  return (
    <Tile title="Start a practice test" art="timer">
      <div className="grid gap-4 sm:grid-cols-2">
        {length !== "exam" ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label font-medium text-muted-foreground">Section</span>
          <Segmented
            label="Section"
            value={section}
            onChange={setSection}
            className="w-full [&>*]:flex-1 [&>*]:justify-center"
            options={[
              { value: "RW", label: "Reading and Writing" },
              { value: "MATH", label: "Math" },
            ]}
          />
        </div>
        ) : (
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-label font-medium text-muted-foreground">Sections</span>
            <p className="flex min-h-10 items-center text-sm font-medium text-ink">Reading and Writing, then Math</p>
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label font-medium text-muted-foreground">Length</span>
          <Segmented
            label="Test length"
            value={length}
            onChange={setLength}
            className="w-full [&>*]:flex-1 [&>*]:justify-center"
            options={[
              { value: "short", label: "Quick" },
              { value: "full", label: "One section" },
              { value: "exam", label: "Full test" },
            ]}
          />
        </div>
      </div>
      <p className="text-sm text-ink-2" aria-live="polite">
        {lengthLine} The first module decides how hard the second one is.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => void start()} disabled={busy} aria-busy={busy} className="max-sm:w-full">
          <Play aria-hidden="true" />
          Start test
        </Button>
        {error ? (
          <p role="alert" className="text-sm text-bad-dark">
            {error}
          </p>
        ) : null}
      </div>
    </Tile>
  );
}

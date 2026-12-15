"use client";
/*
 * Practice tests in the Quiet kit, after Bluebook (design/SAT-SUITE-PLAN.md): a top bar with the
 * module and a timer you can hide, one question at a time with Back and Next, a navigator grid
 * (answered, unanswered, marked), and a check page before submitting. When done: the estimate,
 * right out of total as a bar, then each question as a row with its explanation under a disclosure.
 */
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Big, Grow, Tile } from "@/components/ui/bento";
import { Button } from "@/components/ui/button";
import { AnswerChoice, AnswerGroup, ResultMark, Segmented } from "@/components/ui/controls";
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  ChevronDown,
  Clipboard,
  Exam,
  Eye,
  EyeSlash,
  Flag,
  Formula,
  ListChecks,
  Lock,
  Play,
  Strikethrough,
} from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { CalculatorPanel, ReferenceSheet } from "./calculator";
import { BarDivider, CrossOutKey, TimerReadout, ToolButton, ToolPanel } from "./parts";
import { DomainTable } from "./score-report";
import { domainReport, scoreRange } from "@/lib/sat/engine";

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
const EASE = [0.16, 1, 0.3, 1] as const;
const SECTION_NAME = { RW: "Reading and Writing", MATH: "Math" } as const;

/* One square in the navigator: number, answered or not, marked, current. */
function NavCell({ n, answered, flagged, current, onClick }: { n: number; answered: boolean; flagged: boolean; current: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={current ? "step" : undefined}
      aria-label={`Question ${n + 1}, ${answered ? "answered" : "unanswered"}${flagged ? ", marked for review" : ""}`}
      className={cn(
        "relative inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-[10px] text-[13px] font-semibold tabular-nums outline-2 outline-offset-2 outline-transparent transition-[background-color,box-shadow,color] duration-150 focus-visible:outline-ring",
        answered ? "bg-ink text-white hover:bg-ink-hover" : "bg-white text-ink-2 shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle hover:text-ink",
        current && "ring-2 ring-ink ring-offset-2",
      )}
    >
      {n + 1}
      {flagged ? <Flag filled className="absolute -top-1.5 -right-1 size-3.5 text-warn-dot" aria-hidden="true" /> : null}
    </button>
  );
}

function NavGrid({ t, flagged, current, onPick }: { t: T; flagged: Record<string, boolean>; current: number; onPick: (n: number) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(40px,1fr))] gap-2">
        {t.questions.map((q, n) => (
          <NavCell key={q.id} n={n} answered={Boolean(q.chosen)} flagged={Boolean(flagged[q.id])} current={n === current} onClick={() => onPick(n)} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-label text-muted-foreground" aria-label="Key">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-[4px] bg-ink" />
          Answered
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="size-3 rounded-[4px] bg-white shadow-[inset_0_0_0_1px_var(--input)]" />
          Unanswered
        </li>
        <li className="flex items-center gap-1.5">
          <Flag filled className="size-3.5 text-warn-dot" aria-hidden="true" />
          Marked for review
        </li>
      </ul>
    </div>
  );
}

export function TestRunner({ initial }: { initial: T }) {
  const router = useRouter();
  const [t, setT] = React.useState(initial);
  const [busy, setBusy] = React.useState(false);
  const [tool, setTool] = React.useState<"calc" | "ref" | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [reviewing, setReviewing] = React.useState(false);
  const [navOpen, setNavOpen] = React.useState(false);
  const [crossMode, setCrossMode] = React.useState(false);
  const [flagged, setFlagged] = React.useState<Record<string, boolean>>({});
  const [struckByQ, setStruckByQ] = React.useState<Record<string, Record<string, boolean>>>({});
  const [timerHidden, setTimerHidden] = React.useState(false);
  const topRef = React.useRef<HTMLDivElement>(null);

  const isFull = t.length === "full" || t.questions.length > 8;
  const moduleSeconds = isFull ? (t.section === "RW" ? 32 * 60 : 35 * 60) : 10 * 60;
  const [remainingSec, setRemainingSec] = React.useState(moduleSeconds);

  React.useEffect(() => {
    setRemainingSec(moduleSeconds);
    setActiveIdx(0);
    setReviewing(false);
    setNavOpen(false);
  }, [t.module, moduleSeconds]);

  React.useEffect(() => {
    if (t.status !== "IN_PROGRESS") return;
    const id = window.setInterval(() => setRemainingSec((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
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

  function go(n: number) {
    setReviewing(false);
    setNavOpen(false);
    setActiveIdx(Math.max(0, Math.min(t.questions.length - 1, n)));
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  async function choose(qid: string, letter: string) {
    setT((p) => ({ ...p, questions: p.questions.map((q) => (q.id === qid ? { ...q, chosen: letter } : q)) }));
    const r = await fetch(`/api/sat/tests/${t.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "answer", questionId: qid, chosen: letter }),
    }).catch(() => null);
    if (!r?.ok) setError("We couldn't save that answer. Pick it again to retry.");
    else setError(null);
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
      if (!r.ok) return setError("We couldn't submit. Your answers are saved, so try again.");
      const g = await fetch(`/api/sat/tests/${t.id}`).then((x) => x.json());
      setT(g.test);
      router.refresh();
      topRef.current?.scrollIntoView({ block: "start" });
    } catch {
      setError("We couldn't submit. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (t.status === "DONE" || t.status === "DIAGNOSTIC") return <TestResult t={t} />;

  const n = t.questions.length;
  const q = t.questions[activeIdx];
  const answeredCount = t.questions.filter((x) => x.chosen).length;
  const unansweredCount = n - answeredCount;
  const flaggedCount = t.questions.filter((x) => flagged[x.id]).length;
  const lowTime = remainingSec <= 120;
  const timeUp = remainingSec === 0;
  const submitLabel = unansweredCount === 0 ? (t.module === 1 ? "Submit module 1" : "Finish test") : "Submit with blanks";
  const qStruck = q ? (struckByQ[q.id] ?? {}) : {};

  const toolPanel =
    tool === "calc" ? (
      <ToolPanel title="Calculator" onClose={() => setTool(null)}>
        <CalculatorPanel />
      </ToolPanel>
    ) : tool === "ref" ? (
      <ToolPanel title="Reference sheet" onClose={() => setTool(null)}>
        <ReferenceSheet />
      </ToolPanel>
    ) : null;

  return (
    <div className="space-y-5" data-testid="test-run" ref={topRef}>
      {/* Top bar: the module on the left, the timer in the middle on laptop, tools on the right */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b pb-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="min-w-0">
          <p className="text-sm font-medium text-ink">
            {SECTION_NAME[t.section]} <span className="font-normal text-muted-foreground">· Module {t.module} of 2</span>
          </p>
          <p className="mt-0.5 text-label text-muted-foreground tabular-nums">
            {n} questions{t.route ? ` · ${t.route === "HARD" ? "Harder" : "Easier"} second module` : ""}
          </p>
        </div>
        <div className="flex items-center justify-self-end lg:justify-self-center">
          {!timerHidden ? <TimerReadout sec={remainingSec} low={lowTime} label="Time left in this module" /> : null}
          <ToolButton icon={timerHidden ? Eye : EyeSlash} label={timerHidden ? "Show timer" : "Hide timer"} onClick={() => setTimerHidden((h) => !h)} />
        </div>
        <div className="col-span-2 -mr-1 flex items-center justify-end lg:col-span-1" role="toolbar" aria-label="Test tools">
          {t.section === "MATH" ? (
            <>
              <ToolButton icon={Calculator} label="Calculator" pressed={tool === "calc"} onClick={() => setTool(tool === "calc" ? null : "calc")} />
              <ToolButton icon={Formula} label="Reference" pressed={tool === "ref"} onClick={() => setTool(tool === "ref" ? null : "ref")} />
              <BarDivider />
            </>
          ) : null}
          <ToolButton icon={Strikethrough} label="Cross out answers" pressed={crossMode} onClick={() => setCrossMode((m) => !m)} />
        </div>
      </div>

      {timeUp ? (
        <p role="status" className="flex items-center gap-2 text-sm font-medium text-bad-dark">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-bad-dot" />
          Time is up. Submit this module when you are ready.
        </p>
      ) : null}

      {reviewing ? (
        /* Check your work, as Bluebook's review page */
        <section aria-labelledby="check-title" className="mx-auto max-w-2xl space-y-5" data-testid="test-review">
          <div className="space-y-1">
            <h2 id="check-title" className="text-title font-semibold tracking-[-.015em] text-ink">
              Check your work
            </h2>
            <p className="text-sm text-ink-2">Pick a question to go back to it, or submit when you are ready.</p>
          </div>
          <dl className="grid grid-cols-3 divide-x rounded-[20px] bg-white py-4 shadow-[0_0_0_1px_var(--border)]">
            {[
              ["Answered", answeredCount],
              ["Unanswered", unansweredCount],
              ["Marked", flaggedCount],
            ].map(([label, v]) => (
              <div key={label} className="flex flex-col items-center gap-0.5 px-2">
                <dt className="text-label text-muted-foreground">{label}</dt>
                <dd className="text-[22px] font-medium tracking-[-.02em] text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <NavGrid t={t} flagged={flagged} current={-1} onPick={go} />
          {error ? (
            <p role="alert" className="text-sm text-bad-dark">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3 border-t pt-5">
            <Button onClick={submit} disabled={busy} aria-busy={busy} className="max-sm:flex-1">
              {submitLabel}
            </Button>
            <Button variant="ghost" onClick={() => go(activeIdx)}>
              <ArrowLeft aria-hidden="true" />
              Back to questions
            </Button>
            {unansweredCount > 0 ? (
              <p className="w-full text-label text-muted-foreground tabular-nums">
                {unansweredCount} unanswered. You can still submit; blanks count as wrong.
              </p>
            ) : null}
          </div>
        </section>
      ) : q ? (
        <>
          {toolPanel}
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={q.id}
              aria-labelledby={`tq-${activeIdx}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: EASE }}
              className={cn("grid gap-6", q.passage ? "lg:grid-cols-2 lg:gap-0" : "max-w-3xl")}
            >
              {q.passage ? (
                <div className="min-w-0 lg:border-r lg:pr-8">
                  <p className="whitespace-pre-line text-body leading-[26px] text-ink">{q.passage}</p>
                </div>
              ) : null}
              <div className={cn("min-w-0 space-y-4", q.passage && "lg:pl-8")}>
                <div className="flex items-center justify-between gap-3 rounded-xl bg-subtle py-1.5 pr-1.5 pl-3">
                  <h2 id={`tq-${activeIdx}`} className="text-sm font-semibold text-ink tabular-nums">
                    Question {activeIdx + 1}
                  </h2>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleFlag(q.id)}
                    aria-pressed={Boolean(flagged[q.id])}
                    className={cn(flagged[q.id] && "text-ink")}
                  >
                    <Flag className={cn("size-4", flagged[q.id] && "text-warn-dot")} filled={Boolean(flagged[q.id])} aria-hidden="true" />
                    {flagged[q.id] ? "Marked" : "Mark for review"}
                  </Button>
                </div>
                <p className="whitespace-pre-line text-lead font-medium text-ink">{q.stem}</p>
                <AnswerGroup
                  value={q.chosen ?? ""}
                  onValueChange={(v) => {
                    if (!qStruck[v]) void choose(q.id, v);
                  }}
                  aria-label={`Question ${activeIdx + 1} choices`}
                >
                  {q.choices.map((c, k) => {
                    const letter = LETTERS[k];
                    const isStruck = Boolean(qStruck[letter]);
                    return (
                      <div key={letter} className="flex items-stretch gap-1.5">
                        <div className="min-w-0 flex-1">
                          <AnswerChoice value={letter} letter={letter} className={cn(isStruck && "text-muted-foreground opacity-60")}>
                            <span className={cn(isStruck && "line-through decoration-ink/50 decoration-[1.5px]")}>{c}</span>
                          </AnswerChoice>
                        </div>
                        {crossMode ? (
                          <CrossOutKey
                            letter={letter}
                            struck={isStruck}
                            onToggle={() => toggleStrike(q.id, letter)}
                            label={isStruck ? `Restore choice ${letter} on question ${activeIdx + 1}` : `Cross out choice ${letter} on question ${activeIdx + 1}`}
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </AnswerGroup>
                {error ? (
                  <p role="alert" className="text-sm text-bad-dark">
                    {error}
                  </p>
                ) : null}
              </div>
            </motion.article>
          </AnimatePresence>

          {/* Bottom bar: Back, the navigator, Next */}
          <div className="space-y-3 border-t pt-4">
            <AnimatePresence initial={false}>
              {navOpen ? (
                <motion.div
                  id="test-navigator"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_var(--border),var(--sh-md)]"
                >
                  <nav aria-label="Question navigator">
                    <NavGrid t={t} flagged={flagged} current={activeIdx} onPick={go} />
                  </nav>
                  <div className="mt-4 border-t pt-3">
                    <Button variant="secondary" size="sm" onClick={() => setReviewing(true)}>
                      <ListChecks aria-hidden="true" />
                      Check your work
                    </Button>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <div className="flex items-center justify-between gap-2">
              <Button variant="secondary" onClick={() => go(activeIdx - 1)} disabled={activeIdx === 0}>
                <ArrowLeft aria-hidden="true" />
                <span className="max-sm:sr-only">Back</span>
              </Button>
              <Button
                variant="ghost"
                onClick={() => setNavOpen((o) => !o)}
                aria-expanded={navOpen}
                aria-controls="test-navigator"
                className="tabular-nums"
              >
                Question {activeIdx + 1} of {n}
                <ChevronDown aria-hidden="true" className={cn("transition-transform duration-200", navOpen && "rotate-180")} />
              </Button>
              {activeIdx < n - 1 ? (
                <Button onClick={() => go(activeIdx + 1)}>
                  <span className="max-sm:sr-only">Next</span>
                  <ArrowRight aria-hidden="true" />
                </Button>
              ) : (
                <Button onClick={() => setReviewing(true)}>
                  <span>Review</span>
                  <ArrowRight aria-hidden="true" className="max-sm:hidden" />
                </Button>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}

/* The finished test: estimate first, then every question with its answer and explanation. */
function TestResult({ t }: { t: T }) {
  const right = t.questions.filter((q) => q.chosen === q.answer).length;
  const total = t.questions.length;
  const missed = total - right;
  // A range, not one number (issue 63): fewer questions, wider range.
  const range = t.scoreEstimate != null ? scoreRange(t.scoreEstimate, total) : null;
  const domains = domainReport(t.questions.filter((q) => q.skill).map((q) => ({ skill: q.skill!, correct: q.chosen === q.answer })));
  return (
    <div className="space-y-4" data-testid="test-done">
      <div className="grid gap-3 md:grid-cols-3">
        <Tile title={`${SECTION_NAME[t.section]} estimate`} icon={Exam} className="md:col-span-2">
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
        <Tile title="Next" icon={Clipboard}>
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
        <Tile title="By domain" icon={ListChecks}>
          <DomainTable rows={domains} practiceLinks />
        </Tile>
      ) : null}
      <Tile title="Questions" icon={ListChecks}>
        <ol className="-mt-1 flex flex-col divide-y">
          {t.questions.map((q, n) => {
            const ok = q.chosen === q.answer;
            return (
              <li key={q.id} className="py-3 last:pb-0">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start gap-3 rounded-lg outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                    <span className="w-6 shrink-0 pt-px text-sm font-medium text-muted-foreground tabular-nums">{n + 1}</span>
                    <ResultMark result={ok ? "right" : "wrong"} className="mt-px" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-sm text-ink">{q.stem}</span>
                      <span className="mt-0.5 block text-label text-muted-foreground tabular-nums">
                        {ok ? `You answered ${q.chosen}` : `You answered ${q.chosen ?? "nothing"} · Answer ${q.answer}`}
                      </span>
                    </span>
                    <ChevronDown aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                    <span className="sr-only">{ok ? "Correct" : "Incorrect"}. Show the explanation</span>
                  </summary>
                  <p className="mt-2 ml-[60px] text-sm leading-[22px] text-ink-2 max-sm:ml-9">{q.explanation}</p>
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
  const [length, setLength] = React.useState<"short" | "full">("short");
  const [section, setSection] = React.useState<"RW" | "MATH">("RW");
  async function start() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/sat/tests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ section, length }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 402) return setError("plan");
      if (!r.ok) return setError("We couldn't start the test. Try again.");
      router.push(`/sat/tests/${d.id}`);
    } catch {
      setError("We couldn't start the test. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }
  const lengthLine =
    length === "short"
      ? "2 short modules of 4 questions, 10 minutes each."
      : section === "RW"
        ? "2 timed modules of up to 27 questions, 32 minutes each, as on test day."
        : "2 timed modules of up to 22 questions, 35 minutes each, as on test day.";

  if (disabledReason || error === "plan") {
    return (
      <Tile title="Start a practice test" icon={Lock}>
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
    <Tile title="Start a practice test" icon={Play}>
      <div className="grid gap-4 sm:grid-cols-2">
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
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label font-medium text-muted-foreground">Length</span>
          <Segmented
            label="Test length"
            value={length}
            onChange={setLength}
            className="w-full [&>*]:flex-1 [&>*]:justify-center"
            options={[
              { value: "short", label: "Quick" },
              { value: "full", label: "Full section" },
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

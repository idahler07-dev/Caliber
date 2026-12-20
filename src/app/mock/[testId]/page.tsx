"use client";

/* Caliber's own practice-test interface. Runs on this device only: no scores are saved.
   /mock/full runs Reading and Writing, a 10-minute break, then Math. */
import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BluebookExamShell } from "@/components/bluebook/BluebookExamShell";
import type { BluebookModule } from "@/components/bluebook/types";
import { DesmosWindow } from "@/components/sat/desmos-window";
import "@/components/bluebook/bluebook.css";

const RW_MODULE: BluebookModule = {
  id: "rw-mod-1",
  sectionTitle: "Section 1, Module 1: Reading and Writing",
  durationSeconds: 32 * 60,
  directions:
    "The questions in this section address a number of important reading and writing skills. Each question includes one or more passages, which may include a table or graph. Read each passage and question carefully, and then choose the best answer to the question based on the passage(s).\n\nAll questions in this section are multiple-choice with four answer choices. Each question has a single best answer.",
  questions: [
    {
      id: "q1",
      number: 1,
      passage:
        "In 2019, marine biologists studying deep-sea hydrothermal vents observed that certain shrimp species navigate toward faint thermal radiation rather than visible sunlight. Because no sunlight reaches those depths, the researchers concluded that the shrimp's specialized dorsal organs evolved specifically to detect infrared emissions.",
      stem: "Which choice best states the main purpose of the text?",
      options: [
        { key: "A", text: "To explain how a deep-sea species locates hydrothermal vents without sunlight." },
        { key: "B", text: "To compare the eyesight of shallow-water shrimp with that of deep-sea shrimp." },
        { key: "C", text: "To question earlier measurements of infrared radiation near ocean vents." },
        { key: "D", text: "To describe the chemical composition of deep-sea thermal emissions." },
      ],
    },
    {
      id: "q2",
      number: 2,
      passage:
        "Although urban planners long assumed that adding highway lanes permanently reduces traffic congestion, empirical studies across dozens of metropolitan areas show that expanded capacity quickly attracts additional drivers—a phenomenon known as induced demand.",
      stem: "Which choice best describes the function of the underlined phrase 'induced demand' in the text?",
      options: [
        { key: "A", text: "It names the mechanism that explains why wider highways rarely stay uncongested." },
        { key: "B", text: "It introduces an exception to the pattern observed by urban planners." },
        { key: "C", text: "It criticizes metropolitan governments for underfunding public transit." },
        { key: "D", text: "It provides a historical example of successful highway expansion." },
      ],
    },
  ],
};

/* A Math module with one Student-Produced Response question, to try the SPR input. */
const MATH_MODULE: BluebookModule = {
  id: "math-mod-1",
  sectionTitle: "Section 2, Module 1: Math",
  durationSeconds: 35 * 60,
  isMath: true,
  directions:
    "The questions in this section address a number of important math skills. Use of a calculator is permitted. For questions that ask for a student-produced response, enter your answer in the box.",
  questions: [
    {
      id: "m1",
      number: 1,
      type: "spr",
      passage: "",
      stem: "If 3x − 5 = 2x + 7, what is the value of x?",
      options: [],
    },
  ],
};

const MODULES: Record<string, BluebookModule> = {
  "rw-mod-1": RW_MODULE,
  "math-mod-1": MATH_MODULE,
};

const FLOWS: Record<string, BluebookModule[]> = {
  full: [RW_MODULE, MATH_MODULE],
  ...Object.fromEntries(Object.entries(MODULES).map(([id, m]) => [id, [m]])),
};

const BREAK_SECONDS = 10 * 60;

function clock(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* The 10-minute break between sections, measured against a fixed end time. */
function BreakScreen({ onResume }: { onResume: () => void }) {
  const [endsAt] = useState(() => Date.now() + BREAK_SECONDS * 1000);
  const [left, setLeft] = useState(BREAK_SECONDS);
  useEffect(() => {
    const id = window.setInterval(() => setLeft(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))), 250);
    return () => window.clearInterval(id);
  }, [endsAt]);
  return (
    <div className="bb-root">
      <main className="bb-break">
        <p className="bb-break-kicker">Reading and Writing is done</p>
        <h1 className="bb-break-title">Take a 10-minute break</h1>
        <div className="bb-break-clock" role="timer" aria-label="Break time left">
          {clock(left)}
        </div>
        <p className="bb-break-note">Stand up, drink water, rest your eyes. Math comes next.</p>
        <button type="button" className="bb-btn-primary" onClick={onResume}>
          {left === 0 ? "Start Math" : "Resume testing"}
        </button>
      </main>
    </div>
  );
}

function DoneScreen({ answered, total }: { answered: number; total: number }) {
  return (
    <div className="bb-root">
      <main className="bb-break">
        <p className="bb-break-kicker">Caliber practice test</p>
        <h1 className="bb-break-title">Test submitted</h1>
        <p className="bb-break-note">
          {answered} of {total} questions answered. This interface demo doesn&apos;t save a score; scored tests live in SAT® practice.
        </p>
        <Link href="/sat" className="bb-btn-primary">
          Go to SAT® practice
        </Link>
      </main>
    </div>
  );
}

export default function MockPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = use(params);
  const flow = FLOWS[testId];
  const [step, setStep] = useState(0);
  const [onBreak, setOnBreak] = useState(false);
  const [calc, setCalc] = useState(false);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const record = useCallback((qid: string, v: unknown) => setAnswers((a) => ({ ...a, [qid]: v })), []);
  if (!flow) notFound();

  const total = flow.reduce((n, m) => n + m.questions.length, 0);
  if (step >= flow.length) {
    const answered = Object.values(answers).filter((v) => v !== null && v !== undefined && v !== "").length;
    return <DoneScreen answered={answered} total={total} />;
  }
  if (onBreak) return <BreakScreen onResume={() => setOnBreak(false)} />;

  const mod = flow[step];
  const next = () => {
    setCalc(false);
    const after = step + 1;
    if (after < flow.length && !mod.isMath && flow[after].isMath) setOnBreak(true);
    setStep(after);
  };
  return (
    <>
      <BluebookExamShell
        key={mod.id}
        module={mod}
        studentName="Caliber practice test"
        onAnswer={record}
        calculatorOpen={calc}
        onOpenCalculator={() => setCalc((c) => !c)}
        onSubmit={next}
        submitLabel={step + 1 < flow.length ? "Next module" : "Submit"}
      />
      {mod.isMath && calc ? <DesmosWindow onClose={() => setCalc(false)} /> : null}
    </>
  );
}

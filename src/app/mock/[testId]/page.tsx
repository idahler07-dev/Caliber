"use client";

/* Caliber's own practice-test interface. Runs on this device only: no scores are saved.
   /mock/full runs Reading and Writing, a 10-minute break, then Math. */
import { use, useCallback, useState, useSyncExternalStore } from "react";
import { notFound } from "next/navigation";
import { BluebookExamShell } from "@/components/bluebook/BluebookExamShell";
import type { BluebookModule } from "@/components/bluebook/types";
import { DesmosWindow } from "@/components/sat/desmos-window";
import { BluebookBreakScreen, BluebookFinishedScreen } from "@/components/bluebook/BluebookScreens";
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
      stem: "Which choice best describes the function of the phrase 'induced demand' in the text?",
      options: [
        { key: "A", text: "It names the mechanism that explains why wider highways rarely stay uncongested." },
        { key: "B", text: "It introduces an exception to the pattern observed by urban planners." },
        { key: "C", text: "It criticizes metropolitan governments for underfunding public transit." },
        { key: "D", text: "It provides a historical example of successful highway expansion." },
      ],
    },
    {
      id: "q3",
      number: 3,
      passage:
        "While researching a topic, a student has taken the following notes:\n• Tide pools form where rock basins hold seawater at low tide.\n• Water in a tide pool can heat up quickly in the afternoon sun.\n• The ochre sea star lives in tide pools along the Pacific coast.\n• It can survive several hours out of water.\n• The purple sea urchin also lives in Pacific tide pools.\n• It shelters in hollows it grinds into the rock.",
      stem: "The student wants to emphasize a similarity between the two animals. Which choice most effectively uses relevant information from the notes to accomplish this goal?",
      options: [
        { key: "A", text: "The ochre sea star and the purple sea urchin both live in tide pools along the Pacific coast." },
        { key: "B", text: "The ochre sea star can survive out of water, while the purple sea urchin shelters in rock hollows." },
        { key: "C", text: "Tide pools form where rock basins hold seawater at low tide." },
        { key: "D", text: "Water in a tide pool can heat up quickly, so animals there must shelter or survive drying out." },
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
    {
      id: "m2",
      number: 2,
      passage: "",
      stem: "Two variables, x and y, are related such that for each increase of 1 in the value of x, the value of y increases by a factor of 4. When x = 0, y = 200. Which equation represents this relationship?",
      options: [
        { key: "A", text: "y = 4(x)^200" },
        { key: "B", text: "y = 4(200)^x" },
        { key: "C", text: "y = 200(x)^4" },
        { key: "D", text: "y = 200(4)^x" },
      ],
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

const subscribeHydration = () => () => {};

export default function MockPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = use(params);
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const flow = FLOWS[testId];
  const [step, setStep] = useState(0);
  const [onBreak, setOnBreak] = useState(false);
  const [calc, setCalc] = useState(false);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const record = useCallback((qid: string, v: unknown) => setAnswers((a) => ({ ...a, [qid]: v })), []);
  const endBreak = useCallback(() => setOnBreak(false), []);
  if (!flow) notFound();

  const total = flow.reduce((n, m) => n + m.questions.length, 0);
  if (step >= flow.length) {
    const answered = Object.values(answers).filter((v) => v !== null && v !== undefined && v !== "").length;
    return (
      <BluebookFinishedScreen
        message={`You answered ${answered} of ${total} questions. This practice window doesn't keep a score; scored tests and your report are in SAT practice.`}
        actionLabel="Return to Home"
        href="/sat"
      />
    );
  }
  if (onBreak) return <BluebookBreakScreen seconds={BREAK_SECONDS} studentName="Caliber practice test" onResume={endBreak} />;

  const mod = flow[step];
  const next = () => {
    setCalc(false);
    const after = step + 1;
    if (after < flow.length && !mod.isMath && flow[after].isMath) setOnBreak(true);
    setStep(after);
  };
  return (
    <div inert={!hydrated} className={mod.isMath ? undefined : "bb-mock-reading"}>
      <BluebookExamShell
        key={mod.id}
        module={mod}
        studentName="Caliber practice test"
        onAnswer={record}
        calculatorOpen={calc}
        onOpenCalculator={() => setCalc((c) => !c)}
        onSubmit={next}
        submitLabel="Next"
      />
      {mod.isMath && calc ? <DesmosWindow exam onClose={() => setCalc(false)} /> : null}
    </div>
  );
}

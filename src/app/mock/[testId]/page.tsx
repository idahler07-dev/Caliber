"use client";

import { use, useState } from "react";
import { notFound } from "next/navigation";
import { BluebookExamShell } from "@/components/bluebook/BluebookExamShell";
import type { BluebookModule } from "@/components/bluebook/types";
import { DesmosWindow } from "@/components/sat/desmos-window";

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

export default function MockPage({ params }: { params: Promise<{ testId: string }> }) {
  const { testId } = use(params);
  const mod = MODULES[testId];
  const [calcOpen, setCalcOpen] = useState(false);
  if (!mod) notFound();

  return (
    <>
      <BluebookExamShell
        module={mod}
        studentName="Practice Candidate"
        calculatorOpen={calcOpen}
        onOpenCalculator={() => setCalcOpen((o) => !o)}
        onGoToReviewPage={(state) => console.log("Review state:", state)}
      />
      {calcOpen ? <DesmosWindow onClose={() => setCalcOpen(false)} /> : null}
    </>
  );
}

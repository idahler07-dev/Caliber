export type OptionKey = "A" | "B" | "C" | "D";

export interface BluebookOption {
  key: OptionKey;
  text: string;
}

export type BluebookQuestionType = "mcq" | "spr";

export interface BluebookQuestion {
  id: string;
  number: number;
  /** "mcq" (default) shows four choices; "spr" shows a typed Student-Produced Response. */
  type?: BluebookQuestionType;
  passage: string;
  stem: string;
  options: BluebookOption[];
}

export interface BluebookModule {
  id: string;
  sectionTitle: string; // e.g. "Section 1, Module 1: Reading and Writing"
  directions: string;
  durationSeconds: number; // 1920 (32m) for RW, 2100 (35m) for Math
  isMath?: boolean;
  questions: BluebookQuestion[];
}

/** An answer is an option letter for MCQ, or the typed string for SPR. */
export type AnswerValue = string;

export interface BluebookExamShellProps {
  module: BluebookModule;
  studentName?: string;
  onOpenCalculator?: () => void;
  onOpenReference?: () => void;
  onGoToReviewPage?: (state: {
    answers: Record<string, AnswerValue>;
    flagged: string[];
  }) => void;
  onTimeExpired?: (answers: Record<string, AnswerValue>) => void;
}

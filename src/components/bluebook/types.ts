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
  /** Answers already given (for a module you came back to). */
  initialAnswers?: Record<string, AnswerValue>;
  /** Called on every answer change; null when an answer is cleared. */
  onAnswer?: (questionId: string, value: AnswerValue | null) => void;
  /** Seconds left from an outside clock. When set, the shell does not count time itself. */
  secondsLeft?: number;
  /** Practice without a timer: no countdown, no time-up. */
  untimed?: boolean;
  calculatorOpen?: boolean;
  onOpenCalculator?: () => void;
  onOpenReference?: () => void;
  onGoToReviewPage?: (state: {
    answers: Record<string, AnswerValue>;
    flagged: string[];
  }) => void;
  /** Shows a Submit button on the review page. Return false (or reject) to keep saved notes/timer. */
  onSubmit?: () => Promise<boolean | void> | void;
  submitting?: boolean;
  submitLabel?: string;
  error?: string | null;
  /** Shows a Leave button in the top bar. */
  onLeave?: () => void;
  onTimeExpired?: (answers: Record<string, AnswerValue>) => void;
}

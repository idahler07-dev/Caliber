"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerValue, BluebookExamShellProps, OptionKey } from "./types";
import { BluebookSprDirections, BluebookSprInput } from "./BluebookSprInput";
import { BluebookPassage, type Annotation } from "./BluebookPassage";
import { BluebookReferenceModal } from "./BluebookReferenceModal";
import "./bluebook.css";
import { MathText } from "@/components/sat/math-text";

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function BluebookExamShell({
  module,
  studentName = "Practice Candidate",
  initialAnswers,
  onAnswer,
  secondsLeft: outsideSeconds,
  untimed = false,
  calculatorOpen = false,
  onOpenCalculator,
  onOpenReference,
  onGoToReviewPage,
  onSubmit,
  submitting = false,
  submitLabel = "Submit",
  error = null,
  onLeave,
  onTimeExpired,
}: BluebookExamShellProps) {
  // Navigation & Exam State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(() => initialAnswers ?? {});
  const [stage, setStage] = useState<"question" | "review">("question");
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [eliminated, setEliminated] = useState<Record<string, Set<OptionKey>>>({});
  const [elimMode, setElimMode] = useState(false);

  // Annotate: highlights and notes per question, kept in this browser per module
  const [annotating, setAnnotating] = useState(false);
  const [notes, setNotes] = useState<Record<string, Annotation[]>>({});
  const notesKey = `bb-notes:${module.id}`;
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(notesKey);
      setNotes(raw ? JSON.parse(raw) : {});
    } catch {
      setNotes({});
    }
  }, [notesKey]);
  const setNotesFor = useCallback(
    (qid: string) => (next: Annotation[]) =>
      setNotes((prev) => {
        const all = { ...prev, [qid]: next };
        try {
          window.localStorage.setItem(notesKey, JSON.stringify(all));
        } catch {}
        return all;
      }),
    [notesKey],
  );

  // Chrome Overlays
  const [directionsOpen, setDirectionsOpen] = useState(false);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);

  // Resizable Split Pane (percentage for left pane, clamped 30%–70%)
  const [leftWidthPct, setLeftWidthPct] = useState(50);
  const [expandedPane, setExpandedPane] = useState<"none" | "left" | "right">("none");
  const [isResizing, setIsResizing] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

  // Drift-Free Exam Timer
  const [timerHidden, setTimerHidden] = useState(false);
  const [ownSeconds, setOwnSeconds] = useState(module.durationSeconds);
  const secondsLeft = untimed ? module.durationSeconds : (outsideSeconds ?? ownSeconds);
  const endsAtRef = useRef<number>(Date.now() + module.durationSeconds * 1000);
  const expiredFiredRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    // moduleEndsAt survives a reload: read it back if this module is still running
    const key = `bb-ends:${module.id}`;
    let ends = Date.now() + module.durationSeconds * 1000;
    try {
      const saved = Number(window.localStorage.getItem(key));
      if (saved > Date.now() && saved <= ends) ends = saved;
      else window.localStorage.setItem(key, String(ends));
    } catch {}
    endsAtRef.current = ends;
    expiredFiredRef.current = false;
    setOwnSeconds(Math.max(0, Math.ceil((ends - Date.now()) / 1000)));
    setCurrentIndex(0);
  }, [module.id, module.durationSeconds]);

  /* Drift-free: always measured against a fixed end time, never by adding up ticks. */
  useEffect(() => {
    if (untimed || outsideSeconds !== undefined) return;
    const id = window.setInterval(() => {
      setOwnSeconds(Math.max(0, Math.ceil((endsAtRef.current - Date.now()) / 1000)));
    }, 250);
    return () => window.clearInterval(id);
  }, [untimed, outsideSeconds]);

  /* Time is up: go to the review page once, as Bluebook does. */
  useEffect(() => {
    if (untimed || secondsLeft > 0 || expiredFiredRef.current) return;
    expiredFiredRef.current = true;
    try {
      window.localStorage.removeItem(`bb-ends:${module.id}`);
    } catch {}
    setStage("review");
    setNavigatorOpen(false);
    onTimeExpired?.(answersRef.current);
  }, [secondsLeft, untimed, onTimeExpired, module.id]);

  /* A submitted module starts fresh next time: drop its saved end time and notes. */
  const submitModule = useCallback(() => {
    try {
      window.localStorage.removeItem(`bb-ends:${module.id}`);
      window.localStorage.removeItem(`bb-notes:${module.id}`);
    } catch {}
    onSubmit?.();
  }, [module.id, onSubmit]);

  const timeUp = !untimed && secondsLeft <= 0;

  // Bluebook rule: under 5 minutes, timer forces itself visible in red
  const isWarningTime = !untimed && secondsLeft <= 300;
  const effectiveTimerHidden = timerHidden && !isWarningTime;

  // Close overlays on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDirectionsOpen(false);
        setNavigatorOpen(false);
        setReferenceOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Split-pane drag listeners
  const startResize = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    setExpandedPane("none");
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMove = (e: PointerEvent) => {
      const rect = workspaceRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0) return;
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.min(70, Math.max(30, pct)));
    };

    const handleUp = () => setIsResizing(false);

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [isResizing]);

  const answeredCount = module.questions.filter((q) => Boolean(answers[q.id])).length;
  const currentQuestion = module.questions[currentIndex];
  const totalQuestions = module.questions.length;
  const isSpr = currentQuestion?.type === "spr";

  const isFlagged = currentQuestion ? flaggedIds.has(currentQuestion.id) : false;
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;
  const currentEliminated = useMemo(
    () => (currentQuestion ? eliminated[currentQuestion.id] ?? new Set<OptionKey>() : new Set<OptionKey>()),
    [currentQuestion, eliminated]
  );

  const handleSelectOption = (key: OptionKey) => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
    onAnswer?.(currentQuestion.id, key);

    // Selecting an eliminated option automatically restores it
    if (currentEliminated.has(key)) {
      setEliminated((prev) => {
        const next = new Set(prev[currentQuestion.id] ?? []);
        next.delete(key);
        return { ...prev, [currentQuestion.id]: next };
      });
    }
  };

  const handleSprChange = (value: string) => {
    if (!currentQuestion) return;
    setAnswers((prev) => {
      const copy = { ...prev };
      if (value === "") delete copy[currentQuestion.id];
      else copy[currentQuestion.id] = value;
      return copy;
    });
    onAnswer?.(currentQuestion.id, value === "" ? null : value);
  };

  const handleToggleEliminate = (key: OptionKey) => {
    if (!currentQuestion) return;
    setEliminated((prev) => {
      const next = new Set(prev[currentQuestion.id] ?? []);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        // Crossing out the currently selected choice deselects it
        if (answers[currentQuestion.id] === key) {
          setAnswers((ans) => {
            const copy = { ...ans };
            delete copy[currentQuestion.id];
            return copy;
          });
          onAnswer?.(currentQuestion.id, null);
        }
      }
      return { ...prev, [currentQuestion.id]: next };
    });
  };

  const handleToggleFlag = () => {
    if (!currentQuestion) return;
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      openReview();
    }
  };

  const openReview = () => {
    setStage("review");
    setNavigatorOpen(false);
    setDirectionsOpen(false);
    onGoToReviewPage?.({ answers, flagged: Array.from(flaggedIds) });
  };

  const handleBack = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const computedLeftWidth =
    expandedPane === "left" ? "100%" : expandedPane === "right" ? "0%" : `${leftWidthPct}%`;
  const computedRightWidth =
    expandedPane === "right" ? "100%" : expandedPane === "left" ? "0%" : `${100 - leftWidthPct}%`;

  if (!currentQuestion) return null;

  return (
    <div className="bb-root">
      {/* ================= TOP BAR ================= */}
      <header className="bb-topbar">
        <div className="bb-topbar-left">
          <div className="bb-section-title">{module.sectionTitle}</div>
          <button
            type="button"
            className="bb-directions-btn"
            aria-expanded={directionsOpen}
            onClick={() => {
              setDirectionsOpen((v) => !v);
              setNavigatorOpen(false);
            }}
          >
            <span>Directions</span>
            <svg
              className={`bb-chevron ${directionsOpen ? "is-open" : ""}`}
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="bb-topbar-center">
          {untimed ? (
            <span className="bb-timer-readout bb-timer-off">Untimed</span>
          ) : effectiveTimerHidden ? (
            <svg className="bb-timer-hidden-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-label="Timer hidden">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          ) : (
            <time className={`bb-timer-readout ${isWarningTime ? "is-warning" : ""}`} aria-live="off">
              {formatClock(secondsLeft)}
            </time>
          )}
          {!isWarningTime && !untimed && (
            <button type="button" className="bb-timer-toggle" onClick={() => setTimerHidden((h) => !h)}>
              {effectiveTimerHidden ? "Show" : "Hide"}
            </button>
          )}
        </div>

        <div className="bb-topbar-right">
          {module.isMath ? (
            <>
              <button type="button" className={`bb-tool-btn ${calculatorOpen ? "is-pressed" : ""}`} aria-pressed={calculatorOpen} onClick={onOpenCalculator}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect x="4" y="2.5" width="16" height="19" rx="2" stroke="currentColor" strokeWidth="1.8" />
                  <rect x="7" y="5.5" width="10" height="4" rx="1" stroke="currentColor" strokeWidth="1.5" />
                  <circle cx="8.5" cy="13.5" r="1" fill="currentColor" />
                  <circle cx="12" cy="13.5" r="1" fill="currentColor" />
                  <circle cx="15.5" cy="13.5" r="1" fill="currentColor" />
                  <circle cx="8.5" cy="17.5" r="1" fill="currentColor" />
                  <circle cx="12" cy="17.5" r="1" fill="currentColor" />
                  <circle cx="15.5" cy="17.5" r="1" fill="currentColor" />
                </svg>
                <span>Calculator</span>
              </button>
              <button
                type="button"
                className={`bb-tool-btn ${referenceOpen ? "is-pressed" : ""}`}
                aria-pressed={referenceOpen}
                onClick={() => {
                  setReferenceOpen((v) => !v);
                  onOpenReference?.();
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 19h16L4 5v14z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                </svg>
                <span>Reference</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`bb-tool-btn ${annotating ? "is-pressed" : ""}`}
              aria-label="Highlights and Notes"
              aria-pressed={annotating}
              onClick={() => setAnnotating((v) => !v)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15.5 4.5l4 4L8 20H4v-4L15.5 4.5z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              </svg>
              <span>Annotate</span>
            </button>
          )}
          {onLeave && (
            <button type="button" className="bb-tool-btn" onClick={onLeave}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>Leave</span>
            </button>
          )}
        </div>
      </header>

      <div className="bb-dashed-strip" aria-hidden="true" />

      {/* ================= DIRECTIONS DRAWER ================= */}
      {directionsOpen && (
        <>
          <div className="bb-directions-backdrop" onClick={() => setDirectionsOpen(false)} aria-hidden="true" />
          <section className="bb-directions-drawer" role="dialog" aria-label="Section directions">
            <h3>Directions</h3>
            <p>{module.directions}</p>
            <div className="bb-directions-footer">
              <button type="button" className="bb-close-pill" onClick={() => setDirectionsOpen(false)}>
                Close
              </button>
            </div>
          </section>
        </>
      )}

      {/* ================= RESIZABLE SPLIT WORKSPACE ================= */}
      {stage === "review" ? (
        <main className="bb-review-page" aria-label="Check your work" data-testid="bb-review">
          <div className="bb-review-inner">
            <h2 className="bb-review-title">Check Your Work</h2>
            {timeUp && (
              <p className="bb-review-alert" role="status">
                Time is up. Review your answers and submit this module.
              </p>
            )}
            <p className="bb-review-sub">
              On test day, you won&apos;t be able to move on to the next module until time expires. Here, you can submit
              whenever you&apos;re ready.
            </p>
            <div className="bb-review-card">
              <div className="bb-review-card-head">
                <h3 className="bb-popover-title">{module.sectionTitle}</h3>
                <span className="bb-review-count">
                  {answeredCount} answered · {totalQuestions - answeredCount} unanswered · {flaggedIds.size} for review
                </span>
              </div>
              <div className="bb-popover-legend">
                <span className="bb-legend-item">
                  <span className="bb-legend-box-dashed" />
                  Unanswered
                </span>
                <span className="bb-legend-item">
                  <svg width="11" height="12" viewBox="0 0 16 16" fill="#c41e3a" aria-hidden="true">
                    <path d="M3.5 2.5h9v11.5L8 10.75 3.5 14V2.5z" />
                  </svg>
                  For Review
                </span>
              </div>
              <div className="bb-nav-grid">
                {module.questions.map((q, idx) => {
                  const answered = Boolean(answers[q.id]);
                  const flagged = flaggedIds.has(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={timeUp}
                      className={`bb-nav-cell ${answered ? "is-answered" : ""}`}
                      aria-label={`Question ${q.number}${answered ? ", answered" : ", unanswered"}${flagged ? ", marked for review" : ""}`}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setStage("question");
                      }}
                    >
                      {flagged && (
                        <svg className="bb-cell-flag" width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <path d="M3.5 2.5h9v11.5L8 10.75 3.5 14V2.5z" />
                        </svg>
                      )}
                      {q.number}
                    </button>
                  );
                })}
              </div>
            </div>
            {error && (
              <p className="bb-review-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </main>
      ) : (
      <main ref={workspaceRef} className={`bb-workspace ${isResizing ? "is-resizing" : ""}`}>
        {/* Left Passage Pane (for SPR questions: the official directions) */}
        {expandedPane !== "right" && (
          <section className="bb-pane bb-pane-left" style={{ width: computedLeftWidth }} aria-label={isSpr ? "Directions" : "Passage"}>
            <div className="bb-pane-toolbar">
              <button
                type="button"
                className="bb-expand-btn"
                title={expandedPane === "left" ? "Restore split view" : "Expand passage"}
                onClick={() => setExpandedPane((p) => (p === "left" ? "none" : "left"))}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d={expandedPane === "left" ? "M10 3L6 8l4 5" : "M6 3l4 5-4 5"}
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            {isSpr ? (
              <BluebookSprDirections defaultOpen />
            ) : (
              <BluebookPassage
                key={currentQuestion.id}
                text={currentQuestion.passage}
                annotations={notes[currentQuestion.id] ?? []}
                active={annotating}
                onChange={setNotesFor(currentQuestion.id)}
              />
            )}
          </section>
        )}

        {/* Draggable Divider */}
        {expandedPane === "none" && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-valuenow={Math.round(leftWidthPct)}
            aria-valuemin={30}
            aria-valuemax={70}
            tabIndex={0}
            className="bb-divider"
            onPointerDown={startResize}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setLeftWidthPct((w) => Math.max(30, w - 3));
              if (e.key === "ArrowRight") setLeftWidthPct((w) => Math.min(70, w + 3));
            }}
          >
            <div className="bb-divider-grip" aria-hidden="true">
              <svg width="10" height="14" viewBox="0 0 10 14" fill="none">
                <path d="M3 4L1 7l2 3M7 4l2 3-2 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        )}

        {/* Right Question Pane */}
        {expandedPane !== "left" && (
          <section className="bb-pane bb-pane-right" style={{ width: computedRightWidth }} aria-label="Question">
            <div className="bb-pane-toolbar">
              <button
                type="button"
                className="bb-expand-btn"
                title={expandedPane === "right" ? "Restore split view" : "Expand question"}
                onClick={() => setExpandedPane((p) => (p === "right" ? "none" : "right"))}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d={expandedPane === "right" ? "M6 3l4 5-4 5" : "M10 3L6 8l4 5"}
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* Question Header Bar */}
            <div className="bb-q-header">
              <div className="bb-q-header-left">
                <span className="bb-q-badge">{currentQuestion.number}</span>
                <button
                  type="button"
                  className={`bb-review-btn ${isFlagged ? "is-flagged" : ""}`}
                  aria-pressed={isFlagged}
                  onClick={handleToggleFlag}
                >
                  <svg width="15" height="15" viewBox="0 0 16 16" fill={isFlagged ? "currentColor" : "none"} aria-hidden="true">
                    <path d="M3.5 2.5h9v11.5L8 10.75 3.5 14V2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                  </svg>
                  <span>Mark for Review</span>
                </button>
              </div>

              {!isSpr && (
                <button
                  type="button"
                  className={`bb-abc-btn ${elimMode ? "is-active" : ""}`}
                  aria-pressed={elimMode}
                  title="Toggle Option Eliminator"
                  onClick={() => setElimMode((m) => !m)}
                >
                  ABC
                </button>
              )}
            </div>

            <MathText as="p" className="bb-stem" text={currentQuestion.stem} />

            {isSpr ? (
              <BluebookSprInput
                value={selectedOption ?? ""}
                onChange={handleSprChange}
              />
            ) : (
              /* Answer Choices */
              <div className="bb-options-list" role="radiogroup" aria-label="Answer choices">
                {currentQuestion.options.map((opt) => {
                  const isSelected = selectedOption === opt.key;
                  const isElim = currentEliminated.has(opt.key);

                  return (
                    <div key={opt.key} className="bb-option-row">
                      <button
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`bb-option-card ${isSelected ? "is-selected" : ""} ${isElim ? "is-eliminated" : ""}`}
                        onClick={() => handleSelectOption(opt.key)}
                      >
                        <span className="bb-option-letter">{opt.key}</span>
                        <MathText text={opt.text} />
                      </button>

                      {elimMode && (
                        <button
                          type="button"
                          className="bb-elim-btn"
                          aria-label={isElim ? `Undo eliminate choice ${opt.key}` : `Eliminate choice ${opt.key}`}
                          onClick={() => handleToggleEliminate(opt.key)}
                        >
                          {isElim ? (
                            <span className="bb-elim-undo">Undo</span>
                          ) : (
                            <span className="bb-elim-circle">{opt.key}</span>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
      )}

      <div className="bb-dashed-strip" aria-hidden="true" />

      {/* ================= BOTTOM BAR & NAVIGATOR ================= */}
      <footer className="bb-bottombar">
        <div className="bb-student-name">{studentName}</div>

        <div className="bb-nav-trigger-wrap">
          {navigatorOpen && (
            <section className="bb-popover" role="dialog" aria-label="Question navigator">
              <div className="bb-popover-header">
                <h4 className="bb-popover-title">{module.sectionTitle}</h4>
                <button type="button" className="bb-popover-close" aria-label="Close navigator" onClick={() => setNavigatorOpen(false)}>
                  ×
                </button>
              </div>

              <div className="bb-popover-legend">
                <span className="bb-legend-item">
                  <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                    <path d="M8 1.5a4 4 0 0 0-4 4c0 3 4 8.5 4 8.5s4-5.5 4-8.5a4 4 0 0 0-4-4zm0 5.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
                  </svg>
                  Current
                </span>
                <span className="bb-legend-item">
                  <span className="bb-legend-box-dashed" />
                  Unanswered
                </span>
                <span className="bb-legend-item">
                  <svg width="11" height="12" viewBox="0 0 16 16" fill="#c41e3a" aria-hidden="true">
                    <path d="M3.5 2.5h9v11.5L8 10.75 3.5 14V2.5z" />
                  </svg>
                  For Review
                </span>
              </div>

              <div className="bb-nav-grid">
                {module.questions.map((q, idx) => {
                  const answered = Boolean(answers[q.id]);
                  const flagged = flaggedIds.has(q.id);
                  const isCurrent = idx === currentIndex;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      className={`bb-nav-cell ${answered ? "is-answered" : ""} ${isCurrent ? "is-current" : ""}`}
                      aria-label={`Question ${q.number}${answered ? ", answered" : ", unanswered"}${flagged ? ", marked for review" : ""}`}
                      onClick={() => {
                        setCurrentIndex(idx);
                        setNavigatorOpen(false);
                      }}
                    >
                      {isCurrent && (
                        <svg className="bb-cell-pin" width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <path d="M8 1.5a4 4 0 0 0-4 4c0 3 4 8.5 4 8.5s4-5.5 4-8.5a4 4 0 0 0-4-4z" />
                        </svg>
                      )}
                      {flagged && (
                        <svg className="bb-cell-flag" width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <path d="M3.5 2.5h9v11.5L8 10.75 3.5 14V2.5z" />
                        </svg>
                      )}
                      {q.number}
                    </button>
                  );
                })}
              </div>

              <div className="bb-popover-footer">
                <button
                  type="button"
                  className="bb-review-page-btn"
                  onClick={openReview}
                >
                  Go to Review Page
                </button>
              </div>
            </section>
          )}

          <button
            type="button"
            className="bb-nav-trigger"
            aria-expanded={navigatorOpen}
            onClick={() => {
              setNavigatorOpen((v) => !v);
              setDirectionsOpen(false);
            }}
          >
            <span>
              Question {currentQuestion.number} of {totalQuestions}
            </span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d={navigatorOpen ? "M2.5 4.5L6 8L9.5 4.5" : "M2.5 7.5L6 4L9.5 7.5"}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="bb-nav-actions">
          {stage === "review" ? (
            <>
              <button type="button" className="bb-btn-secondary" disabled={timeUp} onClick={() => setStage("question")}>
                Back to questions
              </button>
              {onSubmit && (
                <button type="button" className="bb-btn-primary" disabled={submitting} aria-busy={submitting} onClick={submitModule}>
                  {submitLabel}
                </button>
              )}
            </>
          ) : (
            <>
              <button type="button" className="bb-btn-secondary" disabled={currentIndex === 0} onClick={handleBack}>
                Back
              </button>
              <button type="button" className="bb-btn-primary" onClick={handleNext}>
                {currentIndex === totalQuestions - 1 ? "Review" : "Next"}
              </button>
            </>
          )}
        </div>
      </footer>

      {module.isMath && <BluebookReferenceModal open={referenceOpen} onClose={() => setReferenceOpen(false)} />}
    </div>
  );
}

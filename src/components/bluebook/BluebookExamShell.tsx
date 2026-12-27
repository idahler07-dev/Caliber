"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerValue, BluebookExamShellProps, OptionKey } from "./types";
import { BluebookSprDirections, BluebookSprInput } from "./BluebookSprInput";
import { BluebookPassage, type Annotation } from "./BluebookPassage";
import { BluebookReferenceModal } from "./BluebookReferenceModal";
import "./bluebook.css";
import { Bookmark, Pencil } from "@/components/ui/icons";
import { MathText } from "@/components/sat/math-text";
import { useDialogFocus, useEscapeLayer } from "@/components/sat/escape-stack";
import { isRichSatHtml } from "@/lib/sat/rich-html";

type MorePanel = "help" | "shortcuts" | "assistive" | "break" | null;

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
  const [moreOpen, setMoreOpen] = useState(false);
  const [morePanel, setMorePanel] = useState<MorePanel>(null);
  const [lineReader, setLineReader] = useState(false);
  const [readerY, setReaderY] = useState<number | null>(null);
  const [fiveMinNotice, setFiveMinNotice] = useState(false);
  const fiveMinShownRef = useRef(false);

  const topbarRef = useRef<HTMLElement>(null);
  const morePanelRef = useRef<HTMLElement>(null);
  const directionsRef = useRef<HTMLElement>(null);
  const navigatorRef = useRef<HTMLElement>(null);
  const [topbarHeight, setTopbarHeight] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      setIsMobile(mq.matches);
      if (mq.matches) setExpandedPane("none");
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = topbarRef.current;
    if (!el) return;
    const update = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) setTopbarHeight(h);
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Resizable Split Pane (percentage for left pane, clamped 30%–70%)
  const [leftWidthPct, setLeftWidthPct] = useState(42);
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
    // moduleEndsAt survives a reload: read it back even if already expired so reload can't reset the clock
    const key = `bb-ends:${module.id}`;
    let ends = Date.now() + module.durationSeconds * 1000;
    try {
      const saved = Number(window.localStorage.getItem(key));
      if (Number.isFinite(saved) && saved > 0 && saved <= ends) ends = saved;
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

  /* Time is up: go to the review page once, as Bluebook does.
     Keep bb-ends in storage until submit succeeds so reloading stays expired. */
  useEffect(() => {
    if (untimed || secondsLeft > 0 || expiredFiredRef.current) return;
    expiredFiredRef.current = true;
    setStage("review");
    setNavigatorOpen(false);
    onTimeExpired?.(answersRef.current);
  }, [secondsLeft, untimed, onTimeExpired]);

  /* A submitted module starts fresh next time: drop its saved end time and notes only after onSubmit succeeds. */
  const submitModule = useCallback(async () => {
    if (!onSubmit) return;
    let ok: boolean | void;
    try {
      ok = await onSubmit();
    } catch {
      return;
    }
    if (ok === false) return;
    try {
      window.localStorage.removeItem(`bb-ends:${module.id}`);
      window.localStorage.removeItem(`bb-notes:${module.id}`);
    } catch {}
  }, [module.id, onSubmit]);

  const timeUp = !untimed && secondsLeft <= 0;

  // Bluebook rule: under 5 minutes, timer forces itself visible in red
  const isWarningTime = !untimed && secondsLeft <= 300;
  const effectiveTimerHidden = timerHidden && !isWarningTime;

  // Bluebook shows a one-time notice when 5 minutes are left
  useEffect(() => {
    if (untimed || fiveMinShownRef.current || secondsLeft > 300 || secondsLeft <= 0) return;
    fiveMinShownRef.current = true;
    setFiveMinNotice(true);
  }, [secondsLeft, untimed]);

  // Subsequent one-second clock ticks must not cancel the dismissal timer.
  useEffect(() => {
    if (!fiveMinNotice) return;
    const id = window.setTimeout(() => setFiveMinNotice(false), 6000);
    return () => window.clearTimeout(id);
  }, [fiveMinNotice]);

  // Close only the topmost overlay on Escape (BluebookReferenceModal & DesmosWindow register their own layers).
  useEscapeLayer(Boolean(morePanel), () => setMorePanel(null), 10);
  useEscapeLayer(moreOpen, () => setMoreOpen(false), 15);
  useEscapeLayer(directionsOpen, () => setDirectionsOpen(false), 10);
  useEscapeLayer(navigatorOpen, () => setNavigatorOpen(false), 10);

  useDialogFocus(Boolean(morePanel), morePanelRef);
  useDialogFocus(directionsOpen, directionsRef);
  useDialogFocus(navigatorOpen, navigatorRef);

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
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [isResizing]);

  const answeredCount = module.questions.filter((q) => Boolean(answers[q.id])).length;
  const currentQuestion = module.questions[currentIndex];
  const totalQuestions = module.questions.length;
  // Restore both panes when leaving an expanded passage and reset scroll for the new item.
  useEffect(() => {
    setExpandedPane("none");
    if (workspaceRef.current) workspaceRef.current.scrollTop = 0;
    workspaceRef.current?.querySelectorAll(".bb-pane").forEach((pane) => {
      pane.scrollTop = 0;
      pane.scrollLeft = 0;
    });
  }, [currentQuestion?.id]);
  const isSpr = currentQuestion?.type === "spr";
  /* Bluebook Math: one centred column unless the question has a passage, table or directions beside it */
  const singleColumn = Boolean(module.isMath && !isSpr && currentQuestion && !currentQuestion.passage?.trim());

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
    const qid = currentQuestion.id;
    const next = new Set(eliminated[qid] ?? []);
    const removing = next.has(key);
    if (removing) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setEliminated((prev) => ({ ...prev, [qid]: next }));
    // Crossing out the currently selected choice deselects it
    if (!removing && answers[qid] === key) {
      setAnswers((ans) => {
        const copy = { ...ans };
        delete copy[qid];
        return copy;
      });
      onAnswer?.(qid, null);
    }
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

  const anyOverlayOpen = directionsOpen || navigatorOpen || referenceOpen || moreOpen || Boolean(morePanel) || calculatorOpen;
  const isRichPassage = isRichSatHtml(currentQuestion?.passage);

  useEffect(() => {
    if (isRichPassage && annotating) setAnnotating(false);
  }, [isRichPassage, annotating]);

  // Keyboard shortcuts listed under More > Shortcuts (ref avoids tearing down listener on every timer tick)
  const shortcutRef = useRef<(e: KeyboardEvent) => void>(() => {});
  shortcutRef.current = (e: KeyboardEvent) => {
    if (!e.altKey || stage !== "question" || anyOverlayOpen) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    const k = e.key.toLowerCase();
    if (e.key === "ArrowRight") handleNext();
    else if (e.key === "ArrowLeft") handleBack();
    else if (k === "m" || e.code === "KeyM") handleToggleFlag();
    else if ((k === "e" || e.code === "KeyE") && !isSpr) setElimMode((m) => !m);
    else if (!isSpr && /^Key[ABCD]$/.test(e.code)) handleSelectOption(e.code.slice(3) as OptionKey);
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => shortcutRef.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const effectiveExpandedPane = isMobile ? "none" : expandedPane;
  const computedLeftWidth =
    effectiveExpandedPane === "left" ? "100%" : effectiveExpandedPane === "right" ? "0%" : `${leftWidthPct}%`;
  const computedRightWidth =
    effectiveExpandedPane === "right" ? "100%" : effectiveExpandedPane === "left" ? "0%" : `${100 - leftWidthPct}%`;

  if (!currentQuestion) return null;

  return (
    <div
      className="bb-root caliber-exam"
      style={topbarHeight ? ({ ["--bb-topbar-h" as string]: `${topbarHeight}px` } as React.CSSProperties) : undefined}
    >
      {/* ================= TOP BAR ================= */}
      <header ref={topbarRef} className="bb-topbar">
        <div className="bb-topbar-left">
          <div className="bb-section-title">
            <span className="bb-full-title">{module.sectionTitle}</span>
            <span className="bb-compact-title">{module.sectionTitle.replace(/^Section [12], /, "").replace("Reading and Writing", "Reading")}</span>
          </div>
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
          ) : effectiveTimerHidden ? null : (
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
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 3h9l4 4v14H6z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  <path d="M9 10.5h3M10.5 9v3M13.5 15h3M9 15.5l2.5 2.5M11.5 15.5L9 18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                <span>Reference</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`bb-tool-btn ${annotating && !isRichPassage ? "is-pressed" : ""}`}
              aria-label="Highlights and Notes"
              aria-pressed={annotating && !isRichPassage}
              disabled={isRichPassage}
              title={isRichPassage ? "Highlights & notes are unavailable for formatted passages" : undefined}
              onClick={() => !isRichPassage && setAnnotating((v) => !v)}
            >
              <Pencil className="size-[18px]" aria-hidden="true" />
              <span>Highlights &amp; Notes</span>
            </button>
          )}
          <div className="bb-more-wrap">
            <button
              type="button"
              className={`bb-tool-btn ${moreOpen ? "is-pressed" : ""}`}
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              onClick={() => {
                setMoreOpen((v) => !v);
                setDirectionsOpen(false);
                setNavigatorOpen(false);
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="12" cy="5.5" r="1.7" />
                <circle cx="12" cy="12" r="1.7" />
                <circle cx="12" cy="18.5" r="1.7" />
              </svg>
              <span>More</span>
            </button>
            {moreOpen && (
              <>
                <div className="bb-menu-backdrop" aria-hidden="true" onClick={() => setMoreOpen(false)} />
                <div className="bb-more-menu" role="menu">
                  <button type="button" role="menuitem" onClick={() => { setMorePanel("help"); setMoreOpen(false); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><circle cx="12" cy="16.8" r="1" fill="currentColor" /></svg>
                    Help
                  </button>
                  <button type="button" role="menuitem" onClick={() => { setMorePanel("shortcuts"); setMoreOpen(false); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M7.5 14h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
                    Shortcuts
                  </button>
                  <button type="button" role="menuitem" onClick={() => { setMorePanel("assistive"); setMoreOpen(false); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="4.5" r="1.8" stroke="currentColor" strokeWidth="1.6" /><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    Assistive Technology
                  </button>
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={lineReader}
                    onClick={() => { setLineReader((v) => !v); setMoreOpen(false); }}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 6h18M3 18h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><rect x="3" y="9.5" width="18" height="5" rx="1" stroke="currentColor" strokeWidth="1.6" /></svg>
                    Line Reader
                  </button>
                  <button type="button" role="menuitem" onClick={() => { setMorePanel("break"); setMoreOpen(false); }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" stroke="currentColor" strokeWidth="1.6" /><rect x="14" y="5" width="4" height="14" rx="1" stroke="currentColor" strokeWidth="1.6" /></svg>
                    Unscheduled Break
                  </button>
                  {onLeave && (
                    <>
                      <div className="bb-more-sep" role="separator" />
                      <button type="button" role="menuitem" onClick={() => { setMoreOpen(false); onLeave(); }}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        Save and Exit
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>


      <div className="bb-dashed-strip" aria-hidden="true" />
      <div className="bb-practice-banner">THIS IS A PRACTICE TEST</div>
      {error && stage !== "review" && <div className="px-4 py-2 text-center text-sm" role="alert">{error}</div>}

      {fiveMinNotice && (
        <div className="bb-time-notice" role="status">
          5 minutes remaining
          <button type="button" aria-label="Close" onClick={() => setFiveMinNotice(false)}>×</button>
        </div>
      )}

      {morePanel && (
        <>
          <div className="bb-directions-backdrop" onClick={() => setMorePanel(null)} aria-hidden="true" />
          <section ref={morePanelRef} tabIndex={-1} className="bb-more-panel" role="dialog" data-escape-managed="true" aria-label={MORE_TITLES[morePanel]}>
            <h3>{MORE_TITLES[morePanel]}</h3>
            {MORE_BODY[morePanel]}
            <div className="bb-directions-footer">
              <button type="button" className="bb-close-pill" onClick={() => setMorePanel(null)}>
                Close
              </button>
            </div>
          </section>
        </>
      )}

      {/* ================= DIRECTIONS DRAWER ================= */}
      {directionsOpen && (
        <>
          <div className="bb-directions-backdrop" onClick={() => setDirectionsOpen(false)} aria-hidden="true" />
          <section ref={directionsRef} tabIndex={-1} className="bb-directions-drawer" role="dialog" data-escape-managed="true" aria-label="Section directions">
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
              On test day, you won&apos;t be able to move on to the next module until time expires.
              <br />
              In practice, you can move on whenever you&apos;re ready.
            </p>
            <div className="bb-review-card">
              <div className="bb-review-card-head">
                <h3 className="bb-popover-title">{module.sectionTitle} Questions</h3>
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
                    <path d="M2.75 1h10.5v14L8 11.25 2.75 15z" />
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
                          <path d="M2.75 1h10.5v14L8 11.25 2.75 15z" />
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
      <main
        ref={workspaceRef}
        className={`bb-workspace ${isResizing ? "is-resizing" : ""} ${singleColumn ? "is-single" : ""}`}
        onPointerMove={(e) => {
          if (!lineReader) return;
          const rect = workspaceRef.current?.getBoundingClientRect();
          if (rect) {
            setReaderY(isMobile ? e.clientY - (topbarRef.current?.getBoundingClientRect().height ?? 116) : e.clientY - rect.top);
          }
        }}
      >
        {lineReader && readerY !== null && (
          <div className="bb-line-reader" aria-hidden="true" style={{ ["--bb-reader-y" as string]: `${readerY}px` }} />
        )}
        {/* Left Passage Pane (for SPR questions: the official directions) */}
        {!singleColumn && effectiveExpandedPane !== "right" && (
          <section className="bb-pane bb-pane-left" style={{ width: computedLeftWidth }} aria-label={isSpr ? "Directions" : "Passage"}>
            <div className="bb-pane-toolbar">
              <button
                type="button"
                className="bb-expand-btn"
                title={effectiveExpandedPane === "left" ? "Restore split view" : "Expand passage"}
                onClick={() => setExpandedPane((p) => (p === "left" ? "none" : "left"))}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d={effectiveExpandedPane === "left" ? "M9.5 2.5v4h4M6.5 13.5v-4h-4M9.5 6.5l4.5-4.5M6.5 9.5L2 14" : "M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9 7M2.5 13.5L7 9"}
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
        {!singleColumn && effectiveExpandedPane === "none" && (
          <div
            role="separator"
            aria-label="Resize passage and question"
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
                <path d="M4 3 0 7l4 4zM6 3l4 4-4 4z" fill="currentColor" />
              </svg>
            </div>
          </div>
        )}

        {/* Right Question Pane */}
        {(singleColumn || effectiveExpandedPane !== "left") && (
          <section
            className={`bb-pane bb-pane-right ${singleColumn ? "bb-pane-single" : ""}`}
            style={singleColumn ? undefined : { width: computedRightWidth }}
            aria-label="Question"
          >
            {!singleColumn && (
            <div className="bb-pane-toolbar">
              <button
                type="button"
                className="bb-expand-btn"
                title={effectiveExpandedPane === "right" ? "Restore split view" : "Expand question"}
                onClick={() => setExpandedPane((p) => (p === "right" ? "none" : "right"))}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d={effectiveExpandedPane === "right" ? "M9.5 2.5v4h4M6.5 13.5v-4h-4M9.5 6.5l4.5-4.5M6.5 9.5L2 14" : "M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9 7M2.5 13.5L7 9"}
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            )}
            <div className={singleColumn ? "bb-single-inner" : undefined}>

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
                  <Bookmark className="size-4" filled={isFlagged} aria-hidden="true" />
                  <span>Mark for Review</span>
                </button>
              </div>

              {!isSpr && (
                <button
                  type="button"
                  className={`bb-abc-btn ${elimMode ? "is-active" : ""}`}
                  aria-pressed={elimMode}
                  aria-label="Toggle Option Eliminator"
                  onClick={() => setElimMode((m) => !m)}
                >
                  ABC
                </button>
              )}
            </div>

            <MathText as="p" className="bb-stem" text={currentQuestion.stem} />

            {isSpr ? (
              <BluebookSprInput
                key={currentQuestion.id}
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
            </div>
          </section>
        )}
      </main>
      )}


      {/* ================= BOTTOM BAR & NAVIGATOR ================= */}
      <div className="bb-dashed-strip" aria-hidden="true" />
      <footer className="bb-bottombar">
        <div className="bb-student-name">{studentName}</div>

        <div className="bb-nav-trigger-wrap" hidden={stage === "review"}>
          {navigatorOpen && (
            <section ref={navigatorRef} tabIndex={-1} className="bb-popover" role="dialog" data-escape-managed="true" aria-label="Question navigator">
              <div className="bb-popover-header">
                <h4 className="bb-popover-title">{module.sectionTitle} Questions</h4>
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
                    <path d="M2.75 1h10.5v14L8 11.25 2.75 15z" />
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
                          <path d="M2.75 1h10.5v14L8 11.25 2.75 15z" />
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
                Back
              </button>
              {onSubmit && (
                <button type="button" className="bb-btn-primary" disabled={submitting} aria-busy={submitting} onClick={() => void submitModule()}>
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
                Next
              </button>
            </>
          )}
        </div>
      </footer>

      {module.isMath && <BluebookReferenceModal open={referenceOpen} onClose={() => setReferenceOpen(false)} />}
    </div>
  );
}

const MORE_TITLES: Record<Exclude<MorePanel, null>, string> = {
  help: "Help",
  shortcuts: "Shortcuts",
  assistive: "Assistive Technology",
  break: "Unscheduled Break",
};

const MORE_BODY: Record<Exclude<MorePanel, null>, React.ReactNode> = {
  help: (
    <ul className="bb-more-list">
      <li>Choose an answer by clicking it. Click another choice to change your answer.</li>
      <li>Use Mark for Review to flag a question, then find it in the question list at the bottom.</li>
      <li>Turn on ABC to cross out answers you have ruled out.</li>
      <li>Drag the bar between the passage and the question to resize them.</li>
    </ul>
  ),
  shortcuts: (
    <table className="bb-shortcuts">
      <tbody>
        <tr><td>Next question</td><td><kbd>Alt</kbd> + <kbd>→</kbd></td></tr>
        <tr><td>Previous question</td><td><kbd>Alt</kbd> + <kbd>←</kbd></td></tr>
        <tr><td>Mark for Review</td><td><kbd>Alt</kbd> + <kbd>M</kbd></td></tr>
        <tr><td>Answer eliminator</td><td><kbd>Alt</kbd> + <kbd>E</kbd></td></tr>
        <tr><td>Choose A, B, C or D</td><td><kbd>Alt</kbd> + <kbd>A</kbd> to <kbd>D</kbd></td></tr>
        <tr><td>Close a panel</td><td><kbd>Esc</kbd></td></tr>
      </tbody>
    </table>
  ),
  assistive: (
    <p>
      This window works with screen readers and keyboard navigation, and your browser&apos;s zoom (Ctrl or Cmd with +)
      makes everything larger. On test day, assistive technology must be approved before the test.
    </p>
  ),
  break: (
    <p>
      On test day, the clock keeps running during an unscheduled break. In practice you can step away at any time: your
      answers are kept in this browser.
    </p>
  ),
};

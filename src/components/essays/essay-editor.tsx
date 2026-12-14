"use client";

import * as React from "react";
import Link from "next/link";
import { enUS } from "date-fns/locale";
import { formatInTimeZone } from "date-fns-tz";
import {
  ArrowLeft,
  Check,
  History,
  Lock,
  Maximize2,
  Minimize2,
  Pencil,
  RotateCcw,
  Save,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { TiptapEditor } from "@/components/essays/tiptap-editor";
import { Button } from "@/components/ui/button";
import { Cal } from "@/components/ui/cal";
import {
  Badge,
  Card,
  Input,
  Label,
  Overline,
  Progress,
  Textarea,
} from "@/components/ui/controls";
import type { EssayStatus } from "@/generated/prisma/client";
import type { AiAllowanceResult } from "@/lib/ai/cost-guard";
import { FEEDBACK_GROUPS } from "@/lib/essays/feedback";
import { countWords, evaluateWordLimit } from "@/lib/essays/word-count";
import type { EssayDetailData } from "@/server/essays";

const STATUS_OPTIONS: Array<{ value: EssayStatus; label: string }> = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "DRAFTING", label: "Drafting" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "FINAL", label: "Final" },
];

export function EssayEditor({
  initialEssay,
}: {
  initialEssay: EssayDetailData;
}) {
  const [title, setTitle] = React.useState(initialEssay.title);
  const [prompt, setPrompt] = React.useState(initialEssay.prompt);
  const [wordLimit, setWordLimit] = React.useState<number | null>(
    initialEssay.wordLimit,
  );
  const [status, setStatus] = React.useState<EssayStatus>(initialEssay.status);
  const [content, setContent] = React.useState(initialEssay.content);
  const [wordCount, setWordCount] = React.useState(initialEssay.wordCount);
  const [editorRevision, setEditorRevision] = React.useState(0);

  const [versions, setVersions] = React.useState(initialEssay.versions);
  const [feedbacks, setFeedbacks] = React.useState(initialEssay.feedbacks);
  const [selectedFeedbackId, setSelectedFeedbackId] = React.useState<
    string | null
  >(initialEssay.feedbacks[0]?.id ?? null);
  const [allowance, setAllowance] = React.useState<AiAllowanceResult>(
    initialEssay.feedbackAllowance,
  );

  const [saveState, setSaveState] = React.useState<
    "saved" | "dirty" | "saving" | "error"
  >("saved");
  const [focusMode, setFocusMode] = React.useState(false);
  const [sideTab, setSideTab] = React.useState<"feedback" | "versions">(
    "feedback",
  );
  const [editingMeta, setEditingMeta] = React.useState(false);
  const [metaTitle, setMetaTitle] = React.useState(initialEssay.title);
  const [metaPrompt, setMetaPrompt] = React.useState(initialEssay.prompt);
  const [metaLimit, setMetaLimit] = React.useState(
    initialEssay.wordLimit ? String(initialEssay.wordLimit) : "",
  );
  const [savingMeta, setSavingMeta] = React.useState(false);

  const [versionLabel, setVersionLabel] = React.useState("");
  const [savingVersion, setSavingVersion] = React.useState(false);
  const [restoringId, setRestoringId] = React.useState<string | null>(null);
  const [previewVersionId, setPreviewVersionId] = React.useState<string | null>(
    null,
  );

  const [requestingFeedback, setRequestingFeedback] = React.useState(false);
  const [showPlusPanel, setShowPlusPanel] = React.useState(
    !initialEssay.feedbackAllowance.allowed,
  );
  const [plusDismissed, setPlusDismissed] = React.useState(false);
  const [highlightedQuote, setHighlightedQuote] = React.useState<string | null>(
    null,
  );

  const lastSavedContentRef = React.useRef(initialEssay.content);
  const latestContentRef = React.useRef(initialEssay.content);
  const autosaveTimerRef = React.useRef<number | null>(null);

  const persistContent = React.useCallback(
    async (htmlToSave: string) => {
      if (htmlToSave === lastSavedContentRef.current) {
        setSaveState("saved");
        return true;
      }

      setSaveState("saving");
      try {
        const res = await fetch(`/api/essays/${initialEssay.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: htmlToSave }),
        });
        if (!res.ok) {
          setSaveState("error");
          return false;
        }
        const json = (await res.json()) as {
          status: EssayStatus;
          wordCount: number;
        };
        lastSavedContentRef.current = htmlToSave;
        setWordCount(json.wordCount);
        setStatus(json.status);
        setSaveState(
          latestContentRef.current === htmlToSave ? "saved" : "dirty",
        );
        return true;
      } catch {
        setSaveState("error");
        return false;
      }
    },
    [initialEssay.id],
  );

  const handleEditorChange = React.useCallback(
    (nextHtml: string) => {
      setContent(nextHtml);
      latestContentRef.current = nextHtml;
      setWordCount(countWords(nextHtml));
      setSaveState("dirty");

      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
      autosaveTimerRef.current = window.setTimeout(() => {
        void persistContent(latestContentRef.current);
      }, 1200);
    },
    [persistContent],
  );

  const handleManualSave = React.useCallback(async () => {
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    const ok = await persistContent(latestContentRef.current);
    if (ok) {
      toast.success("Draft saved.");
    } else {
      toast.error("Could not save draft. Try again.");
    }
  }, [persistContent]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void handleManualSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [handleManualSave]);

  React.useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveState === "dirty" || saveState === "saving") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveState]);

  const handleStatusChange = async (nextStatus: EssayStatus) => {
    setStatus(nextStatus);
    const res = await fetch(`/api/essays/${initialEssay.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      toast.error("Could not update status.");
      return;
    }
    toast.success("Essay status updated.");
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaTitle.trim() || !metaPrompt.trim()) {
      toast.error("Title and prompt cannot be empty.");
      return;
    }
    const parsedLimit = Number(metaLimit);
    setSavingMeta(true);
    try {
      const res = await fetch(`/api/essays/${initialEssay.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: metaTitle.trim(),
          prompt: metaPrompt.trim(),
          wordLimit:
            metaLimit.trim() && Number.isFinite(parsedLimit) && parsedLimit >= 10
              ? Math.round(parsedLimit)
              : null,
        }),
      });
      if (!res.ok) {
        toast.error("Could not update details.");
        return;
      }
      const updated = (await res.json()) as {
        title: string;
        prompt: string;
        wordLimit: number | null;
      };
      setTitle(updated.title);
      setPrompt(updated.prompt);
      setWordLimit(updated.wordLimit);
      setEditingMeta(false);
      toast.success("Essay details saved.");
    } finally {
      setSavingMeta(false);
    }
  };

  const handleSaveVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVersion(true);
    try {
      const savedOk = await persistContent(latestContentRef.current);
      if (!savedOk) {
        toast.error("Save your current draft before creating a snapshot.");
        return;
      }
      const res = await fetch(`/api/essays/${initialEssay.id}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          label: versionLabel.trim() || undefined,
        }),
      });
      if (!res.ok) {
        toast.error("Could not save version.");
        return;
      }
      const json = (await res.json()) as {
        version: EssayDetailData["versions"][number];
      };
      setVersions((prev) => [json.version, ...prev]);
      setVersionLabel("");
      toast.success(`Saved "${json.version.label}".`);
    } finally {
      setSavingVersion(false);
    }
  };

  const handleRestoreVersion = async (versionId: string) => {
    setRestoringId(versionId);
    try {
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      const res = await fetch(`/api/essays/${initialEssay.id}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", versionId }),
      });
      if (!res.ok) {
        toast.error("Could not restore that version.");
        return;
      }
      const json = (await res.json()) as {
        essay: {
          content: string;
          wordCount: number;
          status: EssayStatus;
        };
        versions: EssayDetailData["versions"];
      };
      lastSavedContentRef.current = json.essay.content;
      latestContentRef.current = json.essay.content;
      setContent(json.essay.content);
      setWordCount(json.essay.wordCount);
      setStatus(json.essay.status);
      setVersions(json.versions);
      setSaveState("saved");
      setEditorRevision((r) => r + 1);
      toast.success("Version restored (your previous draft was saved as a snapshot).");
    } finally {
      setRestoringId(null);
    }
  };

  const handleRequestFeedback = async () => {
    setRequestingFeedback(true);
    try {
      const savedOk = await persistContent(latestContentRef.current);
      if (!savedOk) {
        toast.error("Please wait for your draft to save first.");
        return;
      }

      const res = await fetch(`/api/essays/${initialEssay.id}/feedback`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
        allowance?: AiAllowanceResult;
        feedback?: EssayDetailData["feedbacks"][number];
        essayStatus?: EssayStatus;
      };

      if (json.allowance) {
        setAllowance(json.allowance);
      }

      if (!res.ok) {
        if (res.status === 429) {
          setShowPlusPanel(true);
          setPlusDismissed(false);
        }
        toast.error(json.message ?? "Could not run feedback right now.");
        return;
      }

      if (json.feedback) {
        setFeedbacks((prev) => [json.feedback!, ...prev]);
        setSelectedFeedbackId(json.feedback.id);
      }
      if (json.essayStatus) {
        setStatus(json.essayStatus);
      }
      setSideTab("feedback");
      setFocusMode(false);
      toast.success("Cal reviewed your draft.");
    } finally {
      setRequestingFeedback(false);
    }
  };

  const wordEval = evaluateWordLimit(wordCount, wordLimit);
  const activeFeedback =
    feedbacks.find((f) => f.id === selectedFeedbackId) ?? feedbacks[0] ?? null;

  const formatTimestamp = (iso: string) =>
    formatInTimeZone(
      new Date(iso),
      initialEssay.userTimeZone || "UTC",
      "MMM d, h:mm a",
      { locale: enUS },
    );

  return (
    <div className="space-y-6 pt-6">
      {/* Top workspace bar */}
      <div className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" className="min-h-11 px-3">
            <Link href="/essays">
              <ArrowLeft className="size-4" aria-hidden="true" />
              All essays
            </Link>
          </Button>
          {initialEssay.college ? (
            <Badge variant="muted">{initialEssay.college.name}</Badge>
          ) : null}
          {initialEssay.dueDisplay ? (
            <Badge variant="muted">Due {initialEssay.dueDisplay}</Badge>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-live="polite"
            className="text-xs font-medium text-muted-foreground"
          >
            {saveState === "saving"
              ? "Saving..."
              : saveState === "dirty"
                ? "Unsaved changes"
                : saveState === "error"
                  ? "Save error"
                  : "Saved"}
          </span>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11"
            disabled={saveState === "saving"}
            onClick={() => void handleManualSave()}
          >
            {saveState === "saved" ? (
              <Check className="size-4" aria-hidden="true" />
            ) : (
              <Save className="size-4" aria-hidden="true" />
            )}
            Save now
          </Button>
          <select
            aria-label="Essay status"
            value={status}
            onChange={(e) => void handleStatusChange(e.target.value as EssayStatus)}
            className="h-11 rounded-[10px] border bg-white px-3 text-sm font-medium text-ink"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant={focusMode ? "default" : "secondary"}
            className="min-h-11"
            onClick={() => setFocusMode((f) => !f)}
          >
            {focusMode ? (
              <>
                <Minimize2 className="size-4" aria-hidden="true" />
                Exit focus
              </>
            ) : (
              <>
                <Maximize2 className="size-4" aria-hidden="true" />
                Focus mode
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Main layout: writing column + side panel (unless Focus Mode) */}
      <div
        className={
          focusMode
            ? "mx-auto max-w-[720px] space-y-5"
            : "grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start"
        }
      >
        {/* Left column: title, prompt, word count bar, Tiptap editor */}
        <div className="min-w-0 space-y-5">
          <Card className="gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <h1 className="text-2xl font-extrabold tracking-[-0.02em] text-ink sm:text-3xl">
                  {title}
                </h1>
                <p className="text-sm leading-relaxed text-ink-2">{prompt}</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-11 shrink-0"
                onClick={() => {
                  setMetaTitle(title);
                  setMetaPrompt(prompt);
                  setMetaLimit(wordLimit ? String(wordLimit) : "");
                  setEditingMeta((prev) => !prev);
                }}
              >
                <Pencil className="size-4" aria-hidden="true" />
                {editingMeta ? "Cancel" : "Edit details"}
              </Button>
            </div>

            {editingMeta ? (
              <form
                onSubmit={handleSaveDetails}
                className="space-y-3 border-t pt-4"
              >
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1 sm:col-span-2">
                    <Label htmlFor="edit-essay-title">Title</Label>
                    <Input
                      id="edit-essay-title"
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="edit-essay-limit">Word limit</Label>
                    <Input
                      id="edit-essay-limit"
                      type="number"
                      min={10}
                      max={5000}
                      value={metaLimit}
                      onChange={(e) => setMetaLimit(e.target.value)}
                      className="h-11"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-essay-prompt">Prompt</Label>
                  <Textarea
                    id="edit-essay-prompt"
                    rows={3}
                    value={metaPrompt}
                    onChange={(e) => setMetaPrompt(e.target.value)}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="submit"
                    className="min-h-11"
                    disabled={savingMeta}
                  >
                    {savingMeta ? "Saving..." : "Save details"}
                  </Button>
                </div>
              </form>
            ) : null}

            <div className="space-y-2 border-t pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                <span aria-live="polite" className="text-ink">
                  {wordEval.label}
                </span>
                <Badge
                  variant={
                    wordEval.status === "over"
                      ? "bad"
                      : wordEval.status === "near_limit" ||
                          wordEval.status === "on_target"
                        ? "ok"
                        : "muted"
                  }
                >
                  {wordEval.status === "empty"
                    ? "Not started"
                    : wordEval.status === "over"
                      ? "Over limit"
                      : wordEval.status === "near_limit"
                        ? "Near limit"
                        : wordEval.status === "on_target"
                          ? "On target"
                          : wordEval.remaining != null
                            ? `${wordEval.remaining} left`
                            : "Drafting"}
                </Badge>
              </div>
              {wordEval.percent != null ? (
                <Progress
                  value={wordEval.percent}
                  aria-label="Essay word count progress"
                />
              ) : null}
            </div>
          </Card>

          {highlightedQuote ? (
            <div className="flex items-start justify-between gap-3 rounded-2xl border border-cal/30 bg-cal/5 px-4 py-3 text-sm">
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-[#0a7d9a]">
                  Anchored sentence from Cal&apos;s comment
                </p>
                <p className="text-ink">&ldquo;{highlightedQuote}&rdquo;</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="min-h-11 shrink-0"
                onClick={() => setHighlightedQuote(null)}
              >
                Clear
              </Button>
            </div>
          ) : null}

          <TiptapEditor
            key={editorRevision}
            initialContent={content}
            onChangeHtml={handleEditorChange}
            onSaveShortcut={() => void handleManualSave()}
          />
          <p className="text-xs text-muted-foreground">
            Autosaves every second · Ctrl/⌘+S saves immediately · Essays stay
            private and are excluded from parent links.
          </p>
        </div>

        {/* Right column: Feedback (1 Cal max) & Versions */}
        {!focusMode ? (
          <aside className="space-y-4">
            <Card className="gap-4 p-4 sm:p-5">
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-subtle p-1">
                <button
                  type="button"
                  onClick={() => setSideTab("feedback")}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    sideTab === "feedback"
                      ? "bg-white text-ink shadow-[0_0_0_1px_var(--border)]"
                      : "text-ink-2 hover:text-ink"
                  }`}
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  Feedback ({feedbacks.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSideTab("versions")}
                  className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    sideTab === "versions"
                      ? "bg-white text-ink shadow-[0_0_0_1px_var(--border)]"
                      : "text-ink-2 hover:text-ink"
                  }`}
                >
                  <History className="size-4" aria-hidden="true" />
                  Versions ({versions.length})
                </button>
              </div>

              {sideTab === "feedback" ? (
                <div className="space-y-4">
                  {/* Single Cal instance on this screen */}
                  <div className="flex items-start gap-3">
                    <Cal
                      size={28}
                      happy={requestingFeedback}
                      title="Cal feedback"
                    />
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm font-bold text-ink">
                        Cal essay feedback
                      </p>
                      <p className="text-xs leading-relaxed text-ink-2">
                        Cal asks and explains in four clear groups—it never
                        rewrites your essay.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl bg-subtle p-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink">
                        {allowance.tier === "FREE" ? "Free plan" : "Plus plan"}
                      </span>
                      <span className="text-muted-foreground">
                        {allowance.remaining} of {allowance.limit} checks left
                      </span>
                    </div>
                    <Button
                      type="button"
                      className="min-h-11 w-full"
                      disabled={requestingFeedback}
                      onClick={() => void handleRequestFeedback()}
                    >
                      <Sparkles className="size-4" aria-hidden="true" />
                      {requestingFeedback
                        ? "Reviewing your draft..."
                        : "Get Cal feedback"}
                    </Button>
                    {wordCount < 30 ? (
                      <p className="text-xs text-muted-foreground">
                        Write at least 30 words first ({Math.max(0, 30 - wordCount)} more needed).
                      </p>
                    ) : null}
                  </div>

                  {/* Calm Plus upgrade panel on cap / cost circuit-breaker */}
                  {(showPlusPanel || !allowance.allowed) && !plusDismissed ? (
                    <div className="space-y-3 rounded-2xl border bg-subtle p-4">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="cal">Plus</Badge>
                        <Lock
                          className="size-4 text-muted-foreground"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-ink">
                          Keep refining every supplement with Cal
                        </p>
                        <p className="text-xs leading-relaxed text-ink-2">
                          {allowance.calmMessage}
                        </p>
                      </div>
                      <ul className="space-y-1 text-xs text-ink-2">
                        <li>• Up to 40 sentence-level essay checks per month</li>
                        <li>• 60 daily Cal counselor &amp; SAT tutor messages</li>
                        <li>• Unlimited college list &amp; full aid tools</li>
                      </ul>
                      <div className="rounded-xl border border-dashed bg-white/80 p-2.5 text-xs text-muted-foreground blur-[1px] select-none">
                        What&apos;s promising: Strong opening image — try slowing
                        down paragraph two...
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild size="sm" className="min-h-11 flex-1">
                          <Link href="/settings/plan">Try Plus</Link>
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="min-h-11"
                          onClick={() => setPlusDismissed(true)}
                        >
                          Not now
                        </Button>
                      </div>
                    </div>
                  ) : null}

                  {/* Past snapshots selector */}
                  {feedbacks.length > 1 ? (
                    <div className="space-y-1">
                      <Label htmlFor="feedback-snapshot">Review snapshot</Label>
                      <select
                        id="feedback-snapshot"
                        value={activeFeedback?.id ?? ""}
                        onChange={(e) => setSelectedFeedbackId(e.target.value)}
                        className="h-11 w-full rounded-[10px] border bg-white px-3 text-xs font-medium text-ink"
                      >
                        {feedbacks.map((fb, idx) => (
                          <option key={fb.id} value={fb.id}>
                            {idx === 0 ? "Latest · " : ""}
                            {formatTimestamp(fb.createdAt)} ({fb.model})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : null}

                  {/* Active feedback summary & 4 groups */}
                  {activeFeedback ? (
                    <div className="space-y-4">
                      <div className="rounded-xl border bg-white p-3 text-xs leading-relaxed text-ink">
                        <Overline className="mb-1">Summary</Overline>
                        <p>{activeFeedback.summary}</p>
                      </div>

                      {FEEDBACK_GROUPS.map((group) => {
                        const groupItems =
                          activeFeedback.commentsJson.comments?.filter(
                            (c) => c.group === group.key,
                          ) ?? [];
                        if (groupItems.length === 0) return null;

                        return (
                          <div key={group.key} className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <Badge variant={group.badgeVariant}>
                                {group.label}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {groupItems.length}
                              </span>
                            </div>
                            <div className="space-y-2">
                              {groupItems.map((comment, idx) => (
                                <div
                                  key={`${group.key}-${idx}`}
                                  className="space-y-2 rounded-xl border bg-white p-3 text-xs"
                                >
                                  {comment.quote ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setHighlightedQuote(comment.quote)
                                      }
                                      className="block w-full cursor-pointer rounded-lg bg-subtle px-2.5 py-2 text-left text-ink transition-colors hover:bg-soft"
                                    >
                                      &ldquo;{comment.quote}&rdquo;
                                    </button>
                                  ) : null}
                                  <p className="leading-relaxed text-ink">
                                    {comment.diagnosis}
                                  </p>
                                  <p className="font-medium leading-relaxed text-[#0a7d9a]">
                                    Ask yourself: {comment.question}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      When you have at least 30 words, run a check to see
                      feedback in four clear groups: what&apos;s not working,
                      what&apos;s promising, what to rephrase, and what already
                      works.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <form onSubmit={handleSaveVersion} className="space-y-2">
                    <Label htmlFor="version-label">Save named snapshot</Label>
                    <div className="flex gap-2">
                      <Input
                        id="version-label"
                        value={versionLabel}
                        onChange={(e) => setVersionLabel(e.target.value)}
                        placeholder="e.g. Before cutting intro"
                        className="h-11"
                      />
                      <Button
                        type="submit"
                        className="min-h-11 shrink-0"
                        disabled={savingVersion}
                      >
                        {savingVersion ? "Saving..." : "Save"}
                      </Button>
                    </div>
                  </form>

                  {versions.length === 0 ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      No saved snapshots yet. Save a version before making a big
                      structural edit so you can always restore it.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {versions.map((v) => {
                        const expanded = previewVersionId === v.id;
                        return (
                          <div
                            key={v.id}
                            className="space-y-2 rounded-xl border bg-white p-3 text-xs"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate font-bold text-ink">
                                  {v.label}
                                </p>
                                <p className="text-muted-foreground">
                                  {v.wordCount} words ·{" "}
                                  {formatTimestamp(v.createdAt)}
                                </p>
                              </div>
                              <div className="flex shrink-0 gap-1">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="min-h-11"
                                  onClick={() =>
                                    setPreviewVersionId(expanded ? null : v.id)
                                  }
                                >
                                  {expanded ? "Hide" : "Preview"}
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  className="min-h-11"
                                  disabled={restoringId === v.id}
                                  onClick={() =>
                                    void handleRestoreVersion(v.id)
                                  }
                                >
                                  <RotateCcw
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  {restoringId === v.id
                                    ? "Restoring..."
                                    : "Restore"}
                                </Button>
                              </div>
                            </div>
                            {expanded ? (
                              <div
                                className="max-h-40 overflow-y-auto rounded-lg bg-subtle p-2.5 text-ink-2 [&_p]:mb-1.5"
                                dangerouslySetInnerHTML={{
                                  __html:
                                    v.content ||
                                    "<p><em>Empty snapshot</em></p>",
                                }}
                              />
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </Card>
          </aside>
        ) : null}
      </div>
    </div>
  );
}

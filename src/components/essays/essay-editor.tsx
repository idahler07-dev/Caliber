"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, Textarea, NativeSelect } from "@/components/ui/controls";
import { MeterBar } from "@/components/ui/data";
import { Check } from "@/components/ui/icons";
import { inferEssayType, type EssayType } from "@/lib/essays/feedback";
import { countWords, limitState } from "@/lib/essays/text";
import { essayTypeForPrompt, findLibraryPromptByText } from "@/lib/essays/library";
import { RubricCard } from "./rubric-card";
import { PlatformLogo, platformIdForStored } from "./platform-logo";

type Status = "NOT_STARTED" | "DRAFTING" | "REVIEWING" | "FINAL";
type Group = "Story" | "Structure" | "Voice" | "Polish";
type FeedbackRow = { id: string; summary: string; commentsJson: { group: Group; note: string }[]; createdAt: string };
type VersionRow = { id: string; label: string; wordCount: number; createdAt: string };

export type EditorEssay = {
  id: string;
  title: string;
  prompt: string;
  platform?: string;
  wordLimit: number | null;
  status: Status;
  content: string;
  collegeName: string | null;
  versions: VersionRow[];
  feedbacks: FeedbackRow[];
};

const GROUPS: Group[] = ["Story", "Structure", "Voice", "Polish"];

export function EssayEditor({
  essay,
  feedbackLeft,
}: {
  essay: EditorEssay;
  feedbackLeft: number;
}) {
  const router = useRouter();
  const [content, setContent] = React.useState(essay.content);
  const [status, setStatus] = React.useState<Status>(essay.status);
  const [saved, setSaved] = React.useState<"saved" | "saving" | "error">("saved");
  const [focus, setFocus] = React.useState(false);
  const [versions, setVersions] = React.useState(essay.versions);
  const [label, setLabel] = React.useState("");
  const [feedback, setFeedback] = React.useState<FeedbackRow | null>(essay.feedbacks[0] ?? null);
  const [left, setLeft] = React.useState(feedbackLeft);
  const [asking, setAsking] = React.useState(false);
  // Essay type is a client choice (no schema change): a prompt picked from the
  // library sets it; otherwise it is guessed from the title and prompt.
  const [essayType, setEssayType] = React.useState<EssayType>(
    () => essayTypeForPrompt(essay.prompt) ?? inferEssayType(essay.title, essay.prompt),
  );
  const libraryPrompt = React.useMemo(() => findLibraryPromptByText(essay.prompt), [essay.prompt]);
  const logoId =
    libraryPrompt?.group.kind === "platform" ? libraryPrompt.group.id : platformIdForStored(essay.platform ?? "");
  const lastSaved = React.useRef(essay.content);

  const words = countWords(content);
  const state = limitState(words, essay.wordLimit);

  const save = React.useCallback(
    async (text: string) => {
      setSaved("saving");
      const res = await fetch(`/api/essays/${essay.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: text }),
      }).catch(() => null);
      if (res?.ok) {
        lastSaved.current = text;
        setSaved("saved");
      } else {
        setSaved("error");
      }
    },
    [essay.id],
  );

  // Flush unsaved text if the tab is hidden or closed.
  const latest = React.useRef(content);
  latest.current = content;
  React.useEffect(() => {
    function flush() {
      if (latest.current === lastSaved.current) return;
      void fetch(`/api/essays/${essay.id}`, {
        method: "PATCH",
        keepalive: true,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content: latest.current }),
      });
    }
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
    };
  }, [essay.id]);

  // Autosave 1.2s after the last keystroke.
  React.useEffect(() => {
    if (content === lastSaved.current) return;
    const t = setTimeout(() => void save(content), 1200);
    return () => clearTimeout(t);
  }, [content, save]);

  async function changeStatus(next: Status) {
    setStatus(next);
    await fetch(`/api/essays/${essay.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
  }

  async function saveVersion() {
    if (content !== lastSaved.current) await save(content);
    const res = await fetch(`/api/essays/${essay.id}/versions`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ label: label.trim() || `Version ${versions.length + 1}` }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast.error(data.error === "limit_reached" ? "Version limit reached." : "Could not save the version.");
      return;
    }
    setVersions([data.version, ...versions]);
    setLabel("");
    toast.success("Version saved.");
  }

  async function restore(versionId: string) {
    const res = await fetch(`/api/essays/${essay.id}/versions`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ versionId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return toast.error("Could not restore that version.");
    setContent(data.content);
    lastSaved.current = data.content;
    toast.success("Restored. Your previous text was saved as a version.");
    router.refresh();
  }

  async function askFeedback() {
    setAsking(true);
    try {
      if (content !== lastSaved.current) await save(content);
      const res = await fetch(`/api/essays/${essay.id}/feedback`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 402) {
        setLeft(0);
        return;
      }
      if (!res.ok) return toast.error("Could not get feedback right now.");
      setFeedback(data.feedback);
      setLeft(data.quota.left);
    } finally {
      setAsking(false);
    }
  }

  return (
    <div className={focus ? "mx-auto max-w-2xl space-y-4" : "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"}>
      <div className="space-y-4">
        <Card className="gap-2 p-5">
          {essay.collegeName || libraryPrompt || logoId ? (
            <span className="flex items-center gap-2 text-label font-medium text-ink" data-testid="essay-platform">
              {logoId && !essay.collegeName ? <PlatformLogo id={logoId} size="sm" decorative /> : null}
              {essay.collegeName ?? libraryPrompt?.group.name ?? (logoId === "UC" ? "University of California" : logoId === "COALITION" ? "Coalition on Scoir" : "Common App")}
            </span>
          ) : null}
          <p className="text-sm text-muted-foreground">{essay.prompt}</p>
          {libraryPrompt ? (
            <p className="text-caption text-muted-foreground">
              Official wording{libraryPrompt.limitNote ? ` · ${libraryPrompt.limitNote}` : ""}
            </p>
          ) : null}
        </Card>
        <Label htmlFor="essay-text" className="sr-only">
          Your essay
        </Label>
        <Textarea
          id="essay-text"
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            setSaved("saving");
          }}
          maxLength={20000}
          spellCheck
          className="min-h-[min(46svh,420px)] max-h-[75svh] resize-y p-4 text-base leading-7 sm:min-h-[420px] sm:p-6"
          placeholder="Start writing in your own words."
        />
        {essay.wordLimit && essay.wordLimit > 0 ? (
          <MeterBar value={(words / essay.wordLimit) * 100} label="Essay word count" />
        ) : null}
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span
            data-testid="word-count"
            aria-live="polite"
            className={state === "over" ? "font-semibold text-bad-dark tabular-nums" : "font-medium text-ink tabular-nums"}
          >
            {words}
            {essay.wordLimit ? ` / ${essay.wordLimit}` : ""} words
          </span>
          <span
            data-testid="save-state"
            className="inline-flex items-center gap-1 text-muted-foreground"
            role="status"
          >
            {saved === "saved" ? <Check className="size-3.5 text-ok-dot" aria-hidden="true" /> : null}
            {saved === "saving" ? "Saving…" : saved === "error" ? "Not saved. Check your connection." : "Saved"}
          </span>
          <span className="ml-auto flex items-center gap-2">
            <label htmlFor="status" className="sr-only">
              Status
            </label>
            <NativeSelect wrapperClassName="w-auto"
              id="status"
              value={status}
              onChange={(e) => void changeStatus(e.target.value as Status)}
              className="h-9 max-sm:h-11"
            >
              <option value="NOT_STARTED">Not started</option>
              <option value="DRAFTING">Drafting</option>
              <option value="REVIEWING">Reviewing</option>
              <option value="FINAL">Final</option>
            </NativeSelect>
            <Button variant="secondary" onClick={() => setFocus((f) => !f)} aria-pressed={focus}>
              {focus ? "Exit focus" : "Focus mode"}
            </Button>
          </span>
        </div>
      </div>

      {focus ? null : (
        <aside className="space-y-4" aria-label="Essay tools">
          <Card className="p-5">
            <h2 className="font-semibold text-ink">Feedback</h2>
            <p className="text-sm text-muted-foreground">
              Points at things to think about. It never rewrites your essay.
              {left !== Infinity ? ` ${left} left this month.` : ""}
            </p>
            {left > 0 ? (
              <Button onClick={askFeedback} disabled={asking || words < 1}>
                {asking ? "Checking…" : "Get feedback"}
              </Button>
            ) : (
              <p className="rounded-xl bg-subtle p-3 text-sm" data-testid="feedback-locked">
                You have used this month&apos;s free feedback. Plus gives you more every month.{" "}
                <Link href="/settings/plan" className="font-medium underline">
                  See plans
                </Link>
              </p>
            )}
            {feedback ? (
              <div className="space-y-3" data-testid="feedback">
                <p className="text-sm">{feedback.summary}</p>
                {GROUPS.map((g) => {
                  const items = feedback.commentsJson.filter((c) => c.group === g);
                  if (!items.length) return null;
                  return (
                    <div key={g}>
                      <p className="text-label font-medium text-muted-foreground">{g}</p>
                      <ul className="list-disc space-y-1 pl-5 text-sm">
                        {items.map((c, i) => (
                          <li key={i}>{c.note}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </Card>

          <RubricCard
            content={content}
            wordLimit={essay.wordLimit}
            essayType={essayType}
            onTypeChange={setEssayType}
          />

          <Card>
            <h2 className="font-semibold">Versions</h2>
            <div className="flex gap-2">
              <Input
                aria-label="Version name"
                placeholder="Name this version"
                value={label}
                maxLength={60}
                onChange={(e) => setLabel(e.target.value)}
              />
              <Button variant="secondary" onClick={saveVersion}>
                Save
              </Button>
            </div>
            {versions.length === 0 ? (
              <p className="text-sm text-muted-foreground">No saved versions yet.</p>
            ) : (
              <ul className="space-y-2" data-testid="versions">
                {versions.map((v) => (
                  <li key={v.id} className="flex items-center gap-2 text-sm">
                    <span className="min-w-0 flex-1 truncate">
                      {v.label} <span className="text-muted-foreground">· {v.wordCount} words</span>
                    </span>
                    <Button variant="ghost" onClick={() => void restore(v.id)}>
                      Restore
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </aside>
      )}
    </div>
  );
}

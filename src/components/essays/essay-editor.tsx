"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/controls";
import { Sheet } from "@/components/ui/overlays";
import { cn } from "@/lib/utils";
import { ESSAY_TYPES, inferEssayType, type EssayType } from "@/lib/essays/feedback";
import { countWords, ESSAY_MAX_CHARS } from "@/lib/essays/text";
import { essayTypeForPrompt, findLibraryPromptByText, platformLabel } from "@/lib/essays/library";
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

// Only link verbatim phrases. General feedback has no sentence coordinates.
function quoteRange(note: string, text: string) {
  const quote = note.match(/["“]([^"”]{4,})["”]/)?.[1];
  if (!quote) return null;
  const start = text.toLowerCase().indexOf(quote.toLowerCase());
  return start < 0 ? null : { start, end: start + quote.length };
}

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
  const [panel, setPanel] = React.useState<"More" | "Version history" | "Feedback" | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [title, setTitle] = React.useState(essay.title);
  const [versions, setVersions] = React.useState(essay.versions);
  const field = React.useRef<HTMLTextAreaElement>(null);
  const dialog = React.useRef<HTMLDialogElement>(null);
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
  const limit = essay.wordLimit;
  const words = countWords(content);
  const url = `/api/essays/${essay.id}`;
  const previous = React.useRef({ content: essay.content, title: essay.title, status: essay.status });
  const queue = React.useRef(Promise.resolve(true));
  const latest = React.useRef(previous.current);
  const snapshot = React.useMemo(() => ({
    content, title: title.trim() || previous.current.title, status,
  }), [content, title, status]);

  // Serialize edits so a slow response never overwrites newer work.
  const save = React.useCallback(() => {
    queue.current = queue.current.then(async () => {
      const draft = latest.current;
      const last = previous.current;
      if (draft.content !== last.content || draft.title !== last.title || draft.status !== last.status) {
        const body = JSON.stringify({
          content: draft.content !== last.content ? draft.content : undefined,
          title: draft.title !== last.title ? draft.title : undefined,
          status: draft.status !== last.status ? draft.status : undefined,
        });
        const res = await fetch(url, {
          method: "PATCH", headers: { "content-type": "application/json" },
          body,
          keepalive: new TextEncoder().encode(body).byteLength < 60_000,
        }).catch(() => null);
        if (!res?.ok) { setSaved("error"); return false; }
        previous.current = draft;
      }
      if (latest.current === draft) setSaved("saved");
      return true;
    });
    return queue.current;
  }, [url]);

  React.useEffect(() => {
    latest.current = snapshot;
    const timer = setTimeout(save, 1200);
    return () => clearTimeout(timer);
  }, [snapshot, save]);

  React.useEffect(() => {
    const flush = () => { void save(); };
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flush);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [save]);

  React.useLayoutEffect(() => {
    if (focus && !dialog.current?.open) {
      dialog.current?.showModal();
      field.current?.focus();
    }
    const el = field.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = el.scrollHeight + "px";
    };
    fit();
    const observer = new ResizeObserver(() => {
      if (el.scrollHeight > el.clientHeight) fit();
    });
    observer.observe(el);
    window.addEventListener("resize", fit);
    return () => { observer.disconnect(); window.removeEventListener("resize", fit); };
  }, [content, focus]);

  async function saveVersion() {
    if (!(await save())) return toast.error("Save your changes before creating a version.");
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
    if (!(await save())) return toast.error("Save your changes before restoring.");
    if (versions.length >= 30 && content.trim() && !window.confirm("At the version limit. Replace this draft without a backup?")) return;
    const res = await fetch(`/api/essays/${essay.id}/versions`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ versionId }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return toast.error("Could not restore that version.");
    setContent(data.content);
    previous.current = { ...previous.current, content: data.content };
    latest.current = { ...latest.current, content: data.content };
    setPanel(null);
    toast.success("Version restored.");
    const refreshed = await fetch(url).then(r => r.json()).catch(() => null);
    if (refreshed?.essay) setVersions(refreshed.essay.versions);
    router.refresh();
  }

  async function askFeedback() {
    setAsking(true);
    try {
      if (!(await save())) return toast.error("Save your changes before getting feedback.");
      const res = await fetch(`/api/essays/${essay.id}/feedback`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (res.status === 402) {
        setLeft(0);
        return;
      }
      if (!res.ok) return toast.error("Could not get feedback right now.");
      setFeedback(data.feedback);
      setLeft(data.quota.left);
    } catch {
      toast.error("Could not get feedback right now.");
    } finally {
      setAsking(false);
    }
  }

  async function versionAction(action: () => Promise<unknown>) {
    setBusy(true);
    try { await action(); }
    catch { toast.error("Could not reach your versions. Try again."); }
    finally { setBusy(false); }
  }

  const highlightTimer = React.useRef<number | null>(null);
  React.useEffect(() => () => {
    if (highlightTimer.current !== null) window.clearTimeout(highlightTimer.current);
  }, []);
  React.useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeFeedbackOnDesktop = () => {
      if (media.matches) setPanel((current) => (current === "Feedback" ? null : current));
    };
    closeFeedbackOnDesktop();
    media.addEventListener("change", closeFeedbackOnDesktop);
    return () => media.removeEventListener("change", closeFeedbackOnDesktop);
  }, []);

  function highlight(start: number, end: number) {
    setPanel(null);
    if (highlightTimer.current !== null) window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(() => {
      highlightTimer.current = null;
      const el = field.current;
      if (!el) return;
      const maxLen = el.value.length;
      const s = Math.max(0, Math.min(start, maxLen));
      const e = Math.max(s, Math.min(end, maxLen));
      el.focus();
      el.setSelectionRange(s, e);
      const range = document.createElement("div");
      range.style.cssText = "position:absolute;visibility:hidden;white-space:pre-wrap;overflow-wrap:anywhere";
      range.style.font = getComputedStyle(el).font;
      range.style.width = el.clientWidth + "px";
      range.textContent = el.value.slice(0, e);
      document.body.append(range);
      const offset = range.offsetHeight;
      range.remove();
      const scroll = el.closest("main");
      const top = el.getBoundingClientRect().top + offset - window.innerHeight / 2;
      if (scroll && scroll.scrollHeight > scroll.clientHeight) scroll.scrollBy(0, top);
      else window.scrollBy(0, top);
    }, 320);
  }

  // A version captures the server draft. Keep it stable even when the sheet
  // is dismissed while a slow save or restore is still in flight.
  const saveState = busy ? <span role="status" className="text-xs text-ink-2">Updating versions…</span> : saved === "error" ?
    <button data-testid="save-state" className="text-sm text-bad-dark underline" onClick={() => void save()}>Retry save</button> :
    <span data-testid="save-state" role="status" className="text-xs text-ink-2">{saved === "saving" ? "Saving…" : "Saved"}</span>;

  const draft = (
    <div className={cn("mx-auto w-full min-w-0 max-w-[712px] rounded-2xl bg-surface", !focus && "border border-line")}>
      <div className="p-5 pb-0 sm:p-12 sm:pb-0">
        <textarea readOnly={busy} ref={field} aria-label="Your essay" id="essay-text" value={content}
          onChange={e => {
            setContent(e.target.value);
            if (status === "NOT_STARTED" && e.target.value.trim()) setStatus("DRAFTING");
            setSaved("saving");
          }}
          maxLength={ESSAY_MAX_CHARS} spellCheck placeholder="Start anywhere."
          className="block min-h-[42dvh] w-full resize-none overflow-hidden border-none bg-transparent p-0 font-passage text-[18px] leading-8 text-ink outline-none placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-ring sm:min-h-[480px]" />
      </div>
      <div className={cn("sticky z-10 flex items-center justify-between gap-2 rounded-b-2xl bg-surface px-4 py-2 sm:px-8 sm:py-4",
        focus ? "bottom-0" : "bottom-[calc(57px+env(safe-area-inset-bottom))] md:bottom-0")}>
        {!focus && <Button variant="secondary" className="lg:hidden" onClick={() => setPanel("Feedback")}>Feedback</Button>}
        <span data-testid="word-count" aria-live="polite"
          className={cn("ml-auto rounded-lg px-2 py-1 text-right text-sm font-medium tabular-nums",
            limit && words > limit ? "bg-bad-bg text-bad-dark" : limit && words >= limit * .95 ? "bg-warn-bg text-warn-ink" : "text-ink-2")}>
          {words}{limit ? ` of ${limit}` : " words"}{limit && words > limit ? ` · ${words - limit} over` : null}
        </span>
      </div>
    </div>
  );

  if (focus) return (
    <dialog ref={dialog} aria-label="Focus mode" onClose={() => setFocus(false)}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-auto bg-surface text-ink backdrop:bg-surface">
      <div className="sticky top-0 z-10 mx-auto flex max-w-[712px] items-center justify-end gap-4 bg-surface p-4">
        <span className="mr-auto truncate text-sm font-semibold">{title}</span>
        {saveState}
        <Button onClick={() => dialog.current?.close()}>Done</Button>
      </div>
      {draft}
    </dialog>
  );

  const getFeedback = left > 0 && words > 0 && (
    <Button disabled={asking} onClick={() => void askFeedback()}>{asking ? "Checking…" : "Get feedback"}</Button>
  );
  const tools = (
    <div className="space-y-4">
      {left === 0 ? <p className="text-sm" data-testid="feedback-locked">
        No feedback left this month. <Link href="/settings/plan" className="underline">See plans</Link>
      </p> : <p className="text-sm leading-6 text-ink-2" data-testid="rubric-empty">
        {words < Math.min(100, limit || 100) ? `Aim for ${Math.min(100, limit || 100)} words for more useful feedback.` :
          Number.isFinite(left) ? `${left} feedback requests left this month.` : "Get feedback on this draft."}
      </p>}
      {words >= 40 && <RubricCard content={content} wordLimit={limit} essayType={essayType} onTypeChange={setEssayType} hideType editor />}
      {feedback && <section className="space-y-3 text-sm" data-testid="feedback">
        <h2 className="text-base font-semibold">Latest feedback</h2>
        <p>{feedback.summary}</p>
        {feedback.commentsJson.map((c, i) => {
          const range = quoteRange(c.note, content);
          return <div key={i} className="space-y-1 border-t border-line pt-3">
            <p className="text-xs font-medium text-ink-2">{c.group}</p>
            <p>{c.note}</p>
            {range && <button className="min-h-10 font-semibold underline" onClick={() => highlight(range.start, range.end)}>Show in essay</button>}
          </div>;
        })}
      </section>}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1040px] space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <div className="min-w-0 flex-[1_1_420px]">
          <h1 className="sr-only">{title}</h1>
          <input aria-label="Essay title" value={title} maxLength={120} onChange={e => { setTitle(e.target.value); setSaved("saving"); }}
            onBlur={() => setTitle(title.trim() || previous.current.title)}
            onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
            className="h-11 w-full min-w-0 truncate rounded-md bg-transparent text-2xl font-semibold tracking-tight focus-visible:outline-ring sm:text-3xl" />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex min-w-0 items-center gap-2 text-sm text-ink-2" data-testid="essay-platform">
              {logoId && !essay.collegeName ? <PlatformLogo id={logoId} size="sm" decorative /> : null}
              {platformLabel(essay.platform ?? "", essay.prompt, essay.collegeName)}
            </span>
            <NativeSelect aria-label="Status" wrapperClassName="w-auto" value={status} className="h-10 text-sm"
              onChange={e => { setStatus(e.target.value as Status); setSaved("saving"); }}>
              <option value="NOT_STARTED">Not started</option><option value="DRAFTING">Drafting</option>
              <option value="REVIEWING">Reviewing</option><option value="FINAL">Final</option>
            </NativeSelect>
            {saveState}
          </div>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" onClick={() => setFocus(true)}>Focus</Button>
          <Button variant="ghost" onClick={() => setPanel("More")}>More</Button>
          <div className="hidden lg:block">{getFeedback}</div>
        </div>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,712px)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <div className="flex items-start gap-3 text-sm leading-5">
            <div id="prompt" className="min-w-0 flex-1 py-3 text-ink-2">
              <p className={expanded ? "[overflow-wrap:anywhere]" : "truncate"}>{essay.prompt}</p>
              {expanded && libraryPrompt && <p className="mt-2 text-xs">Official wording{libraryPrompt.limitNote ? ` · ${libraryPrompt.limitNote}` : ""}</p>}
            </div>
            <button className="min-h-11 font-medium" aria-expanded={expanded} aria-controls="prompt"
              onClick={() => setExpanded(o => !o)}>{expanded ? "Show less" : "Show all"}</button>
          </div>
          {draft}
        </div>
        <aside aria-label="Essay tools" className="hidden space-y-3 lg:block">
          <h2 className="py-3 font-semibold">Feedback</h2>
          {tools}
        </aside>
      </div>
      <Sheet open={panel !== null} title={panel ?? "More"} onOpenChange={open => { if (!open && !busy) setPanel(null); }}>
        {panel === "Feedback" ? <div className="space-y-4">{getFeedback}{tools}</div> :
          panel === "Version history" ? <div className="space-y-3">
            <Button variant="ghost" disabled={busy} onClick={() => setPanel("More")}>Back</Button>
            {!versions.length ? <p>No saved versions yet.</p> :
              <ul data-testid="versions" className="divide-y divide-line">
                {versions.map(v => <li key={v.id} className="flex items-center justify-between gap-2 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{v.label}</p>
                    <p className="text-xs text-ink-2">{new Date(v.createdAt).toLocaleDateString()} · {v.wordCount} words</p>
                  </div>
                  <Button variant="secondary" disabled={busy} onClick={() => void versionAction(() => restore(v.id))}>Restore</Button>
                </li>)}
              </ul>}
          </div> :
          <div className="space-y-4">
            <label className="block space-y-2 text-sm">Essay type
              <NativeSelect value={essayType} onChange={e => setEssayType(e.target.value as EssayType)}>
                {ESSAY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </NativeSelect>
            </label>
            <div className="space-y-2 border-t border-line pt-4">
              <Input disabled={busy} aria-label="Version name" placeholder={`Version ${versions.length + 1}`} value={label} onChange={e => setLabel(e.target.value)} maxLength={60} />
              <Button disabled={busy} onClick={() => void versionAction(saveVersion)}>{busy ? "Saving…" : "Save a version"}</Button>
            </div>
            <Button variant="secondary" disabled={busy} onClick={() => setPanel("Version history")}>Version history</Button>
          </div>}
      </Sheet>
    </div>
  );
}

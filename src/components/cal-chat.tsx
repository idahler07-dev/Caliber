"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Info, Send } from "@/components/ui/icons";
import type { CalActionResult } from "@/lib/cal-actions";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; actions?: CalActionResult[] };

/** The Caliber C on a charcoal tile: Cal's avatar. No face, no 3D. */
export function CalAvatar({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[8px] bg-[#181614]", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62}>
        <path fill="#FAF9F6" d="M14.31 4.08A8.19 8.19 0 1 0 20.07 14.31H16.21A4.62 4.62 0 1 1 14.31 7.88V4.08Z" />
        <path fill="#EA580C" d="M14.31 5.49h4.83v4.83h-4.83z" />
      </svg>
    </span>
  );
}

/** What Cal did for a command ("add MIT to my list"): a tick or a note, and a link to the place it changed. */
function ActionLinks({ actions }: { actions: CalActionResult[] }) {
  return (
    <ul className="mt-2 flex flex-col gap-1.5" data-testid="cal-actions">
      {actions.map((a, i) => (
        <li key={i} className="flex items-center gap-2 text-[13px]">
          {a.ok ? (
            <Check className="size-3.5 shrink-0 text-pass" aria-hidden="true" />
          ) : (
            <Info className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span className="sr-only">{a.ok ? "Done." : "Not done."}</span>
          <Link
            href={a.href}
            className="group inline-flex min-h-6 items-center gap-1 font-medium text-ink underline-offset-4 hover:underline"
          >
            {a.label}
            <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function CalChat({ path = "/cal", initialText = "" }: { path?: string; initialText?: string }) {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [convoId, setConvoId] = React.useState<string | null>(null);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [left, setLeft] = React.useState<number | null>(null);
  const [ai, setAi] = React.useState<boolean | null>(null);
  const [text, setText] = React.useState(initialText);
  const [busy, setBusy] = React.useState(false);
  const [capped, setCapped] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const logRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    void fetch(`/api/cal?path=${encodeURIComponent(path)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.conversation) {
          setMessages(d.conversation.messages);
          setConvoId(d.conversation.id);
        }
        setSuggestions(d.suggestions ?? []);
        setLeft(d.status?.left ?? null);
        setAi(Boolean(d.status?.ai));
        setCapped(Boolean(d.status?.ai) && (d.status?.left ?? 1) <= 0);
      })
      .catch(() => setError("Could not load Cal."));
  }, [path]);

  React.useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  async function send(message: string) {
    if (!message.trim() || busy) return;
    setBusy(true);
    setError(null);
    setMessages((m) => [...m, { role: "user", content: message }]);
    setText("");
    try {
      const res = await fetch("/api/cal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, conversationId: convoId, contextPath: path }),
      });
      const d = await res.json().catch(() => ({}));
      if (res.status === 402) {
        setCapped(true);
        setLeft(0);
        return;
      }
      if (!res.ok) {
        setError(res.status === 429 ? "Slow down a little and try again." : "Cal could not answer. Try again.");
        return;
      }
      setConvoId(d.conversationId);
      setLeft(d.left);
      setMessages((m) => [...m, { role: "assistant", content: d.reply, ...(Array.isArray(d.actions) ? { actions: d.actions } : {}) }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[12px] border border-line bg-surface">
      <div ref={logRef} className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite" data-testid="cal-log">
        {messages.length === 0 ? (
          <div className="m-auto flex max-w-md flex-col items-center gap-4 text-center">
            <CalAvatar size={44} />
            <p className="text-sm text-ink-2">
              Colleges, deadlines, essays, the SAT. Cal can also save things: &ldquo;add MIT to my list&rdquo;, &ldquo;my SAT is 1450&rdquo;.
            </p>
            {suggestions.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => void send(s)}
                    disabled={busy || capped}
                    className="press rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] text-ink transition-colors hover:bg-subtle disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          messages.map((m, i) =>
            m.role === "user" ? (
              <p key={i} data-role="user" className="max-w-[80%] self-end rounded-[12px] bg-subtle px-3.5 py-2.5 text-sm text-ink">
                {m.content}
              </p>
            ) : (
              <div key={i} data-role="assistant" className="flex max-w-[680px] gap-3">
                <CalAvatar size={24} className="mt-0.5 rounded-[6px]" />
                <div className="min-w-0">
                  <p className="text-sm whitespace-pre-line text-ink">{m.content}</p>
                  {m.actions?.length ? <ActionLinks actions={m.actions} /> : null}
                </div>
              </div>
            ),
          )
        )}
        {busy ? (
          <div className="flex gap-3" aria-label="Cal is answering">
            <CalAvatar size={24} className="rounded-[6px]" />
            <span className="skeleton mt-1 h-4 w-40 rounded" />
          </div>
        ) : null}
      </div>

      <div className="border-t border-line p-3 sm:p-4">
        {error ? <p role="alert" className="mb-2 text-sm text-bad">{error}</p> : null}
        {capped ? (
          <p className="rounded-[8px] bg-subtle p-3 text-sm" data-testid="cal-capped">
            You have used today&apos;s Cal messages. They come back tomorrow, or{" "}
            <Link href="/settings/plan" className="font-medium underline">see plans</Link>.
          </p>
        ) : (
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void send(text);
            }}
          >
            <textarea
              aria-label="Message Cal"
              value={text}
              maxLength={2000}
              rows={1}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(text);
                }
              }}
              placeholder="Ask Cal"
              className="max-h-40 min-h-11 flex-1 resize-none rounded-[8px] border border-line bg-surface px-3 py-2.5 text-base text-ink outline-none placeholder:text-muted-foreground focus-visible:border-ink-muted sm:text-sm"
            />
            <Button type="submit" aria-label="Send" disabled={busy || !text.trim()} className="size-11 shrink-0 p-0">
              <Send className="size-4" aria-hidden="true" />
            </Button>
          </form>
        )}
        <p className="mt-2 text-[12px] text-muted-foreground">
          {ai === false
            ? "Basic answers while AI is off. They don't count toward a limit."
            : left !== null && !capped
              ? `${left} messages left today`
              : "\u00a0"}
          {" · "}Cal never writes your essays.
        </p>
      </div>
    </div>
  );
}

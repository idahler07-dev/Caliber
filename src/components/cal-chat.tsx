"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/controls";
import { ArrowRight, Check, Info } from "@/components/ui/icons";
import type { CalActionResult } from "@/lib/cal-actions";

type Msg = { role: "user" | "assistant"; content: string; actions?: CalActionResult[] };

/** What Cal did for a command ("add MIT to my list"): a tick or a note, and a link to the place it changed. */
function ActionLinks({ actions }: { actions: CalActionResult[] }) {
  return (
    <ul className="mt-2 flex flex-col gap-1.5" data-testid="cal-actions">
      {actions.map((a, i) => (
        <li key={i} className="flex items-center gap-2 text-label">
          {a.ok ? (
            <Check className="size-3.5 shrink-0 text-ok-dot" aria-hidden="true" />
          ) : (
            <Info className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
          <span className="sr-only">{a.ok ? "Done." : "Not done."}</span>
          <Link
            href={a.href}
            className="group inline-flex min-h-6 items-center gap-1 font-semibold text-ink underline-offset-4 outline-2 outline-offset-2 outline-transparent hover:underline focus-visible:outline-ring"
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
  const [text, setText] = React.useState(initialText);
  const [busy, setBusy] = React.useState(false);
  const [capped, setCapped] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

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
        setCapped((d.status?.left ?? 1) <= 0);
      })
      .catch(() => setError("Could not load Cal."));
  }, [path]);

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
    <div className="space-y-4">
      <Card className="min-h-[240px] gap-3" aria-live="polite" data-testid="cal-log">
        {messages.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Ask about colleges, deadlines, essays, or the SAT. Cal can also save things for you: try &ldquo;add MIT to my list&rdquo;, &ldquo;my SAT is 1450&rdquo; or &ldquo;add deadline CSS Profile Nov 1&rdquo;. Cal never writes your essays and never promises admission.
          </p>
        ) : (
          messages.map((m, i) =>
            m.role === "assistant" && m.actions?.length ? (
              <div key={i} data-role={m.role}>
                <p className="whitespace-pre-line text-sm">{m.content}</p>
                <ActionLinks actions={m.actions} />
              </div>
            ) : (
              <p
                key={i}
                data-role={m.role}
                className={m.role === "user" ? "self-end rounded-2xl bg-subtle px-3 py-2 text-sm" : "whitespace-pre-line text-sm"}
              >
                {m.content}
              </p>
            ),
          )
        )}
      </Card>
      {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
      {capped ? (
        <p className="rounded-xl bg-subtle p-3 text-sm" data-testid="cal-capped">
          You have used today&apos;s Cal messages. They come back tomorrow, or{" "}
          <Link href="/settings/plan" className="font-medium underline">see plans</Link> for more.
        </p>
      ) : (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(text);
          }}
        >
          <Input aria-label="Message Cal" value={text} maxLength={2000} onChange={(e) => setText(e.target.value)} placeholder="Ask Cal" />
          <Button type="submit" disabled={busy || !text.trim()}>
            {busy ? "Thinking…" : "Send"}
          </Button>
        </form>
      )}
      {left !== null && !capped ? <p className="text-xs text-muted-foreground">{left} messages left today</p> : null}
      {messages.length === 0 && suggestions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <Button key={s} variant="secondary" onClick={() => void send(s)} disabled={busy || capped}>
              {s}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

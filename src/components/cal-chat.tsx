"use client";
/*
 * The Cal page (PLAN-v3 section 7, modelled on 1609's Plusy).
 * - Start: Cal idles in the middle, says hi by name, one grey line, and four
 *   starter questions in one rounded card. The ask box sits at the bottom.
 * - Ask: the start screen fades, your question appears on the right, and Cal
 *   sits beside one bordered card that reads "Thinking…" while his loader
 *   spins. The answer then writes itself in and Cal hops once as the first
 *   words land.
 * - One Cal on screen: only the newest answer has him; earlier answers keep
 *   their card without a face.
 * Reduced motion: no hop, the answer appears whole.
 */
import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUp, Check, Info, Plus } from "@/components/ui/icons";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import type { CalActionResult } from "@/lib/cal-actions";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; actions?: CalActionResult[] };
const EASE = [0.16, 1, 0.3, 1] as const;

/** The Caliber C on a charcoal tile. Kept for places that need a flat mark. */
export function CalAvatar({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[8px] bg-[#15181d]", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62}>
        <path fill="#f6f8fb" d="M14.31 4.08A8.19 8.19 0 1 0 20.07 14.31H16.21A4.62 4.62 0 1 1 14.31 7.88V4.08Z" />
        <path fill="#ff641a" d="M14.31 5.49h4.83v4.83h-4.83z" />
      </svg>
    </span>
  );
}

/** What Cal did for a command ("add MIT to my list"): a tick or a note, and a link to the place it changed. */
function ActionLinks({ actions }: { actions: CalActionResult[] }) {
  return (
    <ul className="mt-3 flex flex-col gap-1.5 border-t border-line-subtle pt-3" data-testid="cal-actions">
      {actions.map((a, i) => (
        <li key={i} className="flex items-center gap-2 text-[14px]">
          {a.ok ? <Check className="size-4 shrink-0 text-pass" aria-hidden="true" /> : <Info className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />}
          <span className="sr-only">{a.ok ? "Done." : "Not done."}</span>
          <Link href={a.href} className="group inline-flex min-h-6 items-center gap-1 font-medium text-ink underline-offset-4 hover:underline">
            {a.label}
            <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* Paragraphs on blank lines, line breaks kept, **bold** honoured. Nothing else is parsed. */
function Rich({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-2.5">
      {text.split(/\n{2,}/).map((para, i) => (
        <p key={i} className="whitespace-pre-line">
          {para.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.length > 4 && part.startsWith("**") && part.endsWith("**") ? (
              <strong key={j} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            ) : (
              <React.Fragment key={j}>{part}</React.Fragment>
            ),
          )}
        </p>
      ))}
    </div>
  );
}

/* Writes the newest answer in a few words at a time: about a second, however long it is. */
function useTypewriter(text: string | null, on: boolean) {
  const words = React.useMemo(() => (text ? text.split(/(\s+)/) : []), [text]);
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    setN(0);
    if (!text || !on) return;
    const step = Math.max(1, Math.ceil(words.length / 50));
    const id = window.setInterval(() => {
      setN((v) => {
        const next = Math.min(words.length, v + step);
        if (next >= words.length) window.clearInterval(id);
        return next;
      });
    }, 22);
    return () => window.clearInterval(id);
  }, [text, on, words.length]);
  if (!text) return { shown: "", done: true };
  if (!on) return { shown: text, done: true };
  return { shown: words.slice(0, n).join(""), done: n >= words.length };
}

export function CalChat({
  path = "/cal",
  initialText = "",
  firstName,
  starters = [],
  openChat = false,
}: {
  path?: string;
  initialText?: string;
  firstName?: string;
  starters?: string[]; // the start screen's questions, sent from the server so it paints at once
  openChat?: boolean; // the address names a chat (?c=): wait for it rather than flash the start screen
}) {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [convoId, setConvoId] = React.useState<string | null>(null);
  const [suggestions, setSuggestions] = React.useState<string[]>(starters);
  const [left, setLeft] = React.useState<number | null>(null);
  const [ai, setAi] = React.useState<boolean | null>(null);
  const [loaded, setLoaded] = React.useState(!openChat);
  const [text, setText] = React.useState(initialText);
  const [busy, setBusy] = React.useState(false);
  const [capped, setCapped] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<number | null>(null); // the answer that is writing itself in

  const jump = React.useRef(false); // an old chat just loaded: start at its end, no smooth scroll
  const logRef = React.useRef<HTMLDivElement>(null);
  const boxRef = React.useRef<HTMLTextAreaElement>(null);
  const reduced = useReducedMotion();
  const big = useCalStage(112);
  const small = useCalStage(36);

  // Like 1609: /cal opens on a fresh start screen; a chat keeps its own address (?c=) so a reload brings it back.
  React.useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    const q = c ? `conversationId=${encodeURIComponent(c)}` : "new=1";
    void fetch(`/api/cal?path=${encodeURIComponent(path)}&${q}`)
      .then((r) => r.json())
      .then((d) => {
        if (c && d.conversation) {
          jump.current = true;
          setMessages(d.conversation.messages);
          setConvoId(d.conversation.id);
        }
        if (Array.isArray(d.suggestions) && d.suggestions.length) setSuggestions(d.suggestions);
        setLeft(d.status?.left ?? null);
        setAi(Boolean(d.status?.ai));
        setCapped(Boolean(d.status?.ai) && (d.status?.left ?? 1) <= 0);
      })
      .catch(() => setError("Could not load Cal."))
      .finally(() => setLoaded(true));
  }, [path]);

  // the box grows with what you type, up to about six lines
  React.useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [text]);

  const lastAnswer = messages.map((m) => m.role).lastIndexOf("assistant");
  const typing = useTypewriter(fresh !== null ? (messages[fresh]?.content ?? null) : null, !reduced);

  React.useEffect(() => {
    const el = logRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduced || jump.current ? "auto" : "smooth" });
    jump.current = false;
  }, [messages.length, busy, typing.shown.length, reduced]);

  // Cal hops once as the first words of an answer land
  const hopped = React.useRef<number | null>(null);
  const playRef = React.useRef(small.play);
  playRef.current = small.play;
  const landed = typing.shown.length > 0;
  React.useEffect(() => {
    if (fresh !== null && landed && hopped.current !== fresh) {
      hopped.current = fresh;
      void playRef.current("hop");
    }
  }, [fresh, landed]);

  // Measure the greeting before React swaps it for the reply. Animate the
  // actual reply avatar, so it stays attached to its row during scrolling.
  const origin = React.useRef<DOMRect | null>(null);
  const flight = React.useRef<Promise<void> | null>(null);
  const avatar = small.root;
  React.useLayoutEffect(() => {
    const from = origin.current;
    const node = avatar.current;
    const log = logRef.current;
    if (!from || !node || !log || !busy) return;
    origin.current = null;
    log.scrollTop = log.scrollHeight;
    const to = node.getBoundingClientRect();
    const bounds = log.getBoundingClientRect();
    if (reduced || from.top < bounds.top || from.bottom > bounds.bottom || to.top < bounds.top) return;
    const dx = from.x - to.x + (from.width - to.width) / 2;
    const dy = from.y - to.y + (from.height - to.height) / 2;
    const scale = from.width / to.width;
    const lift = Math.min(48, from.top - bounds.top);
    const motion = node.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, offset: 0 },
      { transform: `translate(${dx * 0.63}px, ${dy - lift}px) scale(${scale * 0.74})`, offset: 0.34 },
      { transform: "translateY(2px) scale(1.08, .91)", offset: 0.84 },
      { transform: "none" },
    ], { duration: 540, easing: "cubic-bezier(.32,0,.24,1)" });
    // Capture the current promise before a resize can cancel the animation.
    flight.current = motion.finished.then(() => undefined, () => undefined);
    const stop = () => motion.cancel();
    window.addEventListener("resize", stop);
    return () => {
      window.removeEventListener("resize", stop);
      stop();
    };
  }, [avatar, busy, reduced]);

  async function send(message: string) {
    if (!message.trim() || busy) return;
    flight.current = null;
    origin.current = big.root.current?.getBoundingClientRect() ?? null;
    setBusy(true);
    setError(null);
    setFresh(null);
    setMessages((m) => [...m, { role: "user", content: message }]);
    setText("");
    const loader = window.setTimeout(() => small.setLoading(true), origin.current && !reduced ? 540 : 0);
    try {
      const res = await fetch("/api/cal", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, conversationId: convoId, contextPath: path }),
      });
      const d = await res.json().catch(() => ({}));
      await flight.current;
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
      if (d.conversationId) {
        const u = new URL(window.location.href);
        u.searchParams.set("c", d.conversationId);
        u.searchParams.delete("q");
        u.searchParams.delete("attempt");
        window.history.replaceState(window.history.state, "", u);
      }
      setFresh(messages.length + 1);
      setMessages((m) => [...m, { role: "assistant", content: d.reply, ...(Array.isArray(d.actions) ? { actions: d.actions } : {}) }]);
    } catch {
      setError("Cal could not answer. Try again.");
    } finally {
      window.clearTimeout(loader);
      small.setLoading(false);
      setBusy(false);
    }
  }

  function newChat() {
    if (busy) return;
    setMessages([]);
    setConvoId(null);
    setFresh(null);
    setError(null);
    const u = new URL(window.location.href);
    u.searchParams.delete("c");
    window.history.replaceState(window.history.state, "", u);
    boxRef.current?.focus();
  }

  const started = messages.length > 0;
  const hi = firstName ? `Hi ${firstName}, I'm Cal.` : "Hi, I'm Cal.";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="sr-only" role="status">{busy ? "Cal is thinking" : fresh === null ? "" : messages[fresh]?.content}</div>
      <div ref={logRef} className="relative isolate flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain [overflow-wrap:anywhere]" data-testid="cal-log">

          {!loaded ? null : !started ? (
            <motion.div
              key="start"
              className="m-auto flex w-full max-w-[520px] flex-col items-center py-5 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
              transition={{ duration: 0.3, ease: EASE }}
            >
              <button type="button" aria-label="Say hi to Cal" className="grid shrink-0 cursor-pointer rounded-full" onClick={() => void big.play("wiggle")}>
                <CalStage stage={big} title="Cal" />
              </button>
              <p className="mt-6 text-[22px] leading-[30px] font-semibold tracking-[-0.01em] text-ink max-sm:mt-5 max-sm:text-[20px] max-sm:leading-7">{hi}</p>
              <p className="mt-1.5 text-[15px] leading-6 text-ink-muted">Ask about colleges, deadlines, essays or the SAT.</p>
              {suggestions.length > 0 ? (
                <ul className="mt-8 w-full overflow-hidden rounded-[18px] border border-line bg-surface text-left">
                  {suggestions.slice(0, 4).map((s, i) => (
                    <li key={s} className={cn(i > 0 && "border-t border-line-subtle")}>
                      <button
                        type="button"
                        onPointerEnter={(e) => !reduced && big.lookAt(e.currentTarget)}
                        onPointerLeave={() => big.lookAt(null)}
                        onFocus={(e) => !reduced && big.lookAt(e.currentTarget)}
                        onBlur={() => big.lookAt(null)}
                        onClick={() => void send(s)}
                        disabled={busy || capped}
                        className="group flex min-h-12 w-full py-2 cursor-pointer items-center justify-between gap-4 px-5 text-left text-[15px] text-ink transition-colors duration-150 hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <span>{s}</span>
                        <ArrowRight className="size-4 shrink-0 text-ink-muted transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:text-ink" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </motion.div>
          ) : (
            <motion.ol key="chat" className="mx-auto flex w-full max-w-[720px] flex-col gap-6 pt-6 pb-4" initial={false}>
              {messages.map((m, i) =>
                m.role === "user" ? (
                  <motion.li
                    key={i}
                    data-role="user"
                    className="max-w-[80%] self-end rounded-[18px] bg-surface-2 px-4 py-2.5 text-[15px] leading-6 whitespace-pre-line text-ink"
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE, delay: busy && i === 0 && !reduced ? 0.38 : 0 }}
                  >
                    {m.content}
                  </motion.li>
                ) : (
                  <li key={i} data-role="assistant" className="flex gap-3 sm:gap-4">
                    <div className="w-9 shrink-0 pt-1">{i === lastAnswer && !busy ? <CalStage stage={small} follow={false} title="Cal" /> : null}</div>
                    <Answer content={i === fresh ? typing.shown : m.content} actions={i === fresh && !typing.done ? undefined : m.actions} />
                  </li>
                ),
              )}
              {busy ? (
                <li className="flex gap-3 sm:gap-4">
                  <div className="w-9 shrink-0 pt-1">
                    <CalStage stage={small} follow={false} title="Cal is thinking" />
                  </div>
                  <motion.div
                    className="min-w-0 flex-1 rounded-[16px] border border-line bg-surface px-5 py-4"
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE, delay: messages.length === 1 && !reduced ? 0.45 : 0.1 }}
                  >
                    <p className="text-[12px] leading-4 font-medium text-ink-muted">Cal</p>
                    <p className="cal-thinking mt-1.5 text-[15px] leading-6">Thinking…</p>
                  </motion.div>
                </li>
              ) : null}
            </motion.ol>
          )}
      </div>

      <div className="mx-auto w-full max-w-[720px] shrink-0 pt-3">
        {error ? (
          <p role="alert" className="mb-2 text-[14px] text-bad-ink">
            {error}
          </p>
        ) : null}
        {capped ? (
          <p className="rounded-[14px] border border-line bg-surface-2 px-4 py-3 text-[14px] text-ink" data-testid="cal-capped">
            You&apos;ve used today&apos;s messages. More tomorrow, or{" "}
            <Link href="/settings/plan" className="font-medium underline underline-offset-4">
              see plans
            </Link>
            .
          </p>
        ) : (
          <form
            className="flex items-end"
            onSubmit={(e) => {
              e.preventDefault();
              void send(text);
            }}
          >
            <AnimatePresence initial={false}>
              {started ? (
                <motion.div
                  key="new"
                  className="shrink-0 overflow-hidden"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 56, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                >
                  <button
                    type="button"
                    aria-label="New chat"
                    onClick={newChat}
                    disabled={busy}
                    className="press grid size-12 cursor-pointer place-items-center rounded-[14px] border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Plus className="size-5" aria-hidden="true" />
                  </button>
                </motion.div>
              ) : null}
            </AnimatePresence>
            <div className="flex min-h-12 min-w-0 flex-1 items-end gap-2 rounded-[14px] border border-line bg-surface py-1.5 pr-1.5 pl-4 transition-[border-color,box-shadow] duration-150 focus-within:border-ink-muted focus-within:shadow-[0_0_0_3px_var(--line-subtle)]">
              <textarea
                ref={boxRef}
                aria-label="Message Cal"
                value={text}
                maxLength={2000}
                rows={1}
                onChange={(e) => {
                  if (!started && !text && e.target.value) void big.play("nod");
                  setText(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    void send(text);
                  }
                }}
                placeholder="Ask Cal anything"
                className="min-h-9 flex-1 resize-none self-center bg-transparent py-1.5 text-[16px] leading-6 text-ink outline-none placeholder:text-ink-muted sm:text-[15px]"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={busy || !text.trim()}
                className="press grid size-11 shrink-0 cursor-pointer place-items-center rounded-[10px] bg-brand-deep text-white transition-colors duration-150 hover:bg-ink disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-muted"
              >
                <ArrowUp className="size-[18px]" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
        <p className={cn("mt-2 h-4 text-[12px] leading-4 text-ink-muted", started && !capped && "sm:pl-14")}>
          {ai && left !== null && !capped ? `${left} ${left === 1 ? "message" : "messages"} left today` : ""}
        </p>
      </div>
    </div>
  );
}

function Answer({ content, actions }: { content: string; actions?: CalActionResult[] }) {
  return (
    <div className="min-w-0 flex-1 rounded-[16px] border border-line bg-surface px-5 py-4">
      <p className="text-[12px] leading-4 font-medium text-ink-muted">Cal</p>
      <div className="mt-1.5 text-[15px] leading-6 text-ink">
        <Rich text={content} />
      </div>
      {actions?.length ? <ActionLinks actions={actions} /> : null}
    </div>
  );
}

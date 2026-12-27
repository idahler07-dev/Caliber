"use client";
/*
 * The Cal page (PLAN-v3 section 7, modelled on 1609's Plusy).
 * - Start: Cal idles in the middle, says hi by name, one grey line, and four
 *   starter questions. The ask box sits at the bottom.
 * - Ask: Cal moves to the avatar column as the question appears on the
 *   right, then nods when the answer starts.
 * - One Cal on screen: only the newest answer has him; earlier answers keep
 *   their card without a face.
 * Reduced motion: no hop, the answer appears whole.
 */
import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import Image from "next/image";
import { ArrowRight, ArrowUp, Check, Close, Info } from "@/components/ui/icons";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import type { CalActionResult } from "@/lib/cal-actions";
import { cn } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string; actions?: CalActionResult[] };
const TOPICS = ["daily", "campus", "layers", "deadlines"] as const;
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
          <Link href={a.href} className="group inline-flex min-h-10 items-center gap-1 font-medium text-ink underline-offset-4 hover:underline">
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
  initialContext,
}: {
  path?: string;
  initialText?: string;
  initialContext?: string;
  firstName?: string;
  starters?: string[]; // the start screen's questions, sent from the server so it paints at once
  openChat?: boolean; // the address names a chat (?c=): wait for it rather than flash the start screen
}) {
  const [messages, setMessages] = React.useState<Msg[]>([]);
  const [convoId, setConvoId] = React.useState<string | null>(null);
  const [context, setContext] = React.useState(initialContext);
  const [left, setLeft] = React.useState<number | null>(null);
  const [ai, setAi] = React.useState<boolean | null>(null);
  const [loaded, setLoaded] = React.useState(!openChat);
  const [text, setText] = React.useState(initialText);
  const [busy, setBusy] = React.useState(false);
  const [capReached, setCapReached] = React.useState(false);
  const capped = capReached || (ai === true && left === 0);
  const [error, setError] = React.useState<string | null>(null);
  const [fresh, setFresh] = React.useState<number | null>(null); // the answer that is writing itself in

  const jump = React.useRef(false); // an old chat just loaded: start at its end, no smooth scroll
  const logRef = React.useRef<HTMLDivElement>(null);
  const boxRef = React.useRef<HTMLTextAreaElement>(null);
  const reduced = useReducedMotion();
  const [compact, setCompact] = React.useState(false);
  React.useLayoutEffect(() => {
    const media = window.matchMedia("(max-height: 740px), (max-width: 480px)");
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const big = useCalStage(compact ? 88 : 112);
  const small = useCalStage(28);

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
        setLeft((current) => current ?? d.status?.left ?? null);
        setAi(Boolean(d.status?.ai));
      })
      .catch(() => setError("Could not load Cal."))
      .finally(() => setLoaded(true));
  }, [path]);

  // The border and padding take 12px of the 200px composer.
  React.useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 188)}px`;
  }, [text]);

  // The pending row becomes the reply in place, keeping Cal mounted.
  const rows: Msg[] = busy ? [...messages, { role: "assistant", content: "" }] : messages;
  const lastAnswer = rows.map((m) => m.role).lastIndexOf("assistant");
  const typing = useTypewriter(fresh !== null ? (messages[fresh]?.content ?? null) : null, !reduced);

  // Keep the transcript anchored unless the reader has scrolled back up.
  const followReply = React.useRef(true);
  const scrollFrame = React.useRef(0);
  const lastScroll = React.useRef(0);
  React.useLayoutEffect(() => () => cancelAnimationFrame(scrollFrame.current), []);
  React.useLayoutEffect(() => {
    const log = logRef.current;
    if (!log || (!followReply.current && !jump.current)) return;
    // A new line used to yank the whole transcript up by one line height.
    // Ease only the typing updates. Sending and restoring need final geometry
    // immediately so we can measure the avatar against its previous position.
    cancelAnimationFrame(scrollFrame.current);
    const advance = () => {
      scrollFrame.current = 0;
      // A wheel/touch scroll can land between render and the scroll event.
      if (log.scrollTop < lastScroll.current - 1) followReply.current = false;
      if (!followReply.current) return;
      const gap = log.scrollHeight - log.clientHeight - log.scrollTop;
      if (gap <= 2) log.scrollTop = log.scrollHeight;
      else {
        log.scrollTop += gap * 0.26;
        scrollFrame.current = requestAnimationFrame(advance);
      }
      lastScroll.current = log.scrollTop;
    };
    if (!reduced && !jump.current && fresh !== null && typing.shown.length) {
      advance();
      return;
    }
    scrollFrame.current = 0;
    log.scrollTop = messages.length ? log.scrollHeight : 0;
    lastScroll.current = log.scrollTop;
    jump.current = false;
  }, [messages.length, busy, typing.shown.length, fresh, reduced]);

  const origin = React.useRef<DOMRect | null>(null);
  const avatar = small.root;
  const travel = React.useRef<Promise<unknown> | null>(null);
  const request = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => request.current?.abort(), []);

  React.useLayoutEffect(() => {
    const node = avatar.current;
    const log = logRef.current;
    const from = origin.current;
    origin.current = null;
    if (!node || !log || reduced) return;
    const to = node.getBoundingClientRect();
    const bounds = log.getBoundingClientRect();
    if (to.top < bounds.top || to.bottom > bounds.bottom) return;
    let animation: Animation;
    const reveals: Animation[] = [];
    if (busy) {
      const visible = from && from.top >= bounds.top && from.bottom <= bounds.bottom;
      const first = !!from && from.width > to.width + 2;
      // Use viewport coordinates from before the transcript scrolled. On
      // follow-ups Cal travels straight down the reserved avatar column.
      const dx = visible && first ? from.left - to.left + (from.width - to.width) / 2 : 0;
      const dy = visible ? from.top - to.top + (from.height - to.width) / 2 : -12;
      const scale = visible ? from.width / to.width : 0.92;
      const duration = visible ? (first ? 720 : Math.min(760, 460 + Math.abs(dy) * 0.6)) : 320;
      animation = node.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: visible ? 1 : 0 },
        { transform: "translateY(2px) scale(1.02,.98)", opacity: 1, offset: 0.88 },
        { transform: "none", opacity: 1 },
      ], { duration, easing: "cubic-bezier(.37,0,.3,1)", fill: "backwards" });
      // Capture this run's promise now. After cancellation, reading
      // animation.finished again would wait for a future playback.
      travel.current = animation.finished.catch(() => undefined);
      // Never replay the older messages when Cal changes rows.
      const thinking = log.querySelector("[data-cal-thinking]");
      const question = thinking?.closest("li")?.previousElementSibling;
      for (const card of [question, thinking]) {
        if (!card) continue;
        reveals.push(card.animate([
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ], { duration: 240, delay: first ? duration * 0.72 : card === question ? 0 : duration * 0.48,
          easing: "ease-out", fill: "backwards" }));
      }
    } else if (!busy && fresh !== null) {
      animation = node.animate([
        { transform: "none" },
        { transform: "translateY(2px) rotate(4deg)" },
        { transform: "none" },
      ], { duration: 450, easing: "ease-in-out" });
    } else {
      return;
    }
    const stop = () => {
      animation.cancel();
      reveals.forEach((fade) => fade.cancel());
    };
    window.addEventListener("resize", stop);
    log.addEventListener("wheel", stop);
    log.addEventListener("touchmove", stop);
    return () => {
      travel.current = null;
      window.removeEventListener("resize", stop);
      log.removeEventListener("wheel", stop);
      log.removeEventListener("touchmove", stop);
      stop();
    };
  }, [avatar, busy, fresh, reduced]);

  function undoSend(message: string) {
    setMessages((m) => m.slice(0, -1));
    setText((draft) => draft || message);
  }

  function stop(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    request.current?.abort();
    request.current = null;
    undoSend(messages.at(-1)?.content ?? "");
    small.setMood("calm");
    setBusy(false);
    boxRef.current?.focus();
  }

  async function send(message: string) {
    if (!message.trim() || request.current || capped || !loaded) return;
    followReply.current = true;
    const controller = new AbortController();
    request.current = controller;
    const current = big.root.current ?? small.root.current;
    origin.current = current?.querySelector("svg")?.getBoundingClientRect() ?? null;
    setBusy(true);
    setError(null);
    setFresh(null);
    setMessages((m) => [...m, { role: "user", content: message }]);
    if (message === text) setText("");
    small.setMood("thinking");
    try {
      const res = await fetch("/api/cal", {
        signal: controller.signal,
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, conversationId: convoId, contextPath: path }),
      });
      const d = await res.json().catch(() => ({}));
      await travel.current;
      if (controller.signal.aborted) return;
      if (res.status === 402) {
        undoSend(message);
        setCapReached(true);
        setLeft(0);
        return;
      }
      if (!res.ok || typeof d?.reply !== "string") {
        undoSend(message);
        setError(res.status === 429 ? "Slow down a little and try again." : "Cal could not answer. Try again.");
        return;
      }
      setContext(undefined);
      setConvoId(d.conversationId);
      setLeft(d.left);
      if (d.mode === "ai") setAi(true);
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
      if (!controller.signal.aborted) {
        undoSend(message);
        setError("Cal could not answer. Try again.");
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        small.setMood("calm");
        setBusy(false);
      }
    }
  }

  function clearContext() {
    setContext(undefined);
    if (text === initialText) setText("");
    const u = new URL(window.location.href);
    u.searchParams.delete("attempt");
    u.searchParams.delete("q");
    window.history.replaceState(window.history.state, "", u);
    boxRef.current?.focus();
  }

  function newChat() {
    if (busy) return;
    followReply.current = true;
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
  const hi = firstName ? `Hi ${firstName},` : "Hi,";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="sr-only" role="status">{busy ? "Cal is thinking" : fresh === null ? "" : messages[fresh]?.content}</div>
      {started && (
        <div className="mx-auto flex w-full max-w-[720px] justify-end">
          <button type="button" onClick={newChat} disabled={busy}
            className="press inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-ink-2 hover:bg-surface-2 disabled:opacity-60">
            New chat
          </button>
        </div>
      )}
      <div
        ref={logRef}
        onScroll={(event) => {
          const log = event.currentTarget;
          if (scrollFrame.current && log.scrollTop === lastScroll.current) return;
          followReply.current = log.scrollHeight - log.scrollTop - log.clientHeight < 16;
          lastScroll.current = log.scrollTop;
        }}
        className="relative isolate flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto overscroll-contain [overflow-wrap:anywhere]" data-testid="cal-log">

          {!loaded ? null : !started ? (
            <div
              key="start"
              className="@container m-auto flex w-full max-w-[640px] shrink-0 flex-col items-center py-5 text-center [@media(max-height:700px)]:py-2"
            >
              <button type="button" aria-label="Say hi to Cal" className="grid shrink-0 cursor-pointer rounded-full" onClick={() => void big.play("greet")}>
                <CalStage stage={big} title="Cal" place="greeting" />
              </button>
              <h2 data-cal-intro="" className="mt-4 max-w-full [@media(max-height:700px)]:mt-2 text-[30px] leading-[1.12] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-[40px]">
                {hi} I’m <span className="text-brand-deep">Cal.</span>
              </h2>
              <p data-cal-intro="" className="mt-2 text-[15px] leading-6 text-ink-muted sm:text-base">What would you like to work on?</p>
              <ul data-cal-intro="" className="mt-6 [@media(max-height:700px)]:mt-3 grid w-full grid-cols-2 gap-2.5 text-left @min-[600px]:mt-8 @min-[600px]:gap-3.5">
                {starters.slice(0, 4).map((s, i) => (
                  <li key={s}>
                    <button
                      type="button"
                      onPointerEnter={(e) => { if (e.pointerType === "mouse") big.lookAt(e.currentTarget); }}
                      onPointerLeave={() => big.lookAt(null)}
                      onFocus={(e) => e.currentTarget.matches(":focus-visible") && big.lookAt(e.currentTarget)}
                      onBlur={() => big.lookAt(null)}
                      onClick={() => void send(s)}
                      disabled={busy || capped}
                      className="group relative flex h-full min-h-28 w-full cursor-pointer flex-col items-start rounded-2xl bg-linear-to-br from-[#fbfaf8] to-[#f5f1eb] p-3.5 pb-2 text-left text-[14px] leading-5 font-medium tracking-[-0.015em] text-ink ring-1 ring-line-subtle ring-inset motion-safe:transition-shadow hover:ring-line-strong disabled:cursor-not-allowed disabled:opacity-60 @min-[600px]:min-h-[136px] @min-[600px]:rounded-[20px] @min-[600px]:p-5 @min-[600px]:pr-[42%] @min-[600px]:text-[17px] @min-[600px]:leading-[23px] [@media(max-height:700px)_and_(max-width:639px)]:min-h-24 [@media(max-height:700px)_and_(max-width:639px)]:p-2.5"
                    >
                      <span className="text-pretty">{s}</span>
                      <span className="mt-auto flex w-full items-end justify-between gap-1 pt-1 @min-[600px]:pt-3">
                        <ArrowRight aria-hidden="true" className="mb-1.5 size-4 shrink-0 -rotate-45 text-ink-muted motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 @min-[600px]:mb-0 @min-[600px]:size-[18px]" />
                        <Image
                          src={`/review-art/${TOPICS[i]}.svg`}
                          alt=""
                          width={160}
                          height={96}
                          unoptimized
                          className="w-[75%] max-w-28 @min-[600px]:absolute @min-[600px]:top-1/2 @min-[600px]:right-2 @min-[600px]:w-[40%] @min-[600px]:max-w-none @min-[600px]:-translate-y-1/2 [@media(max-height:700px)_and_(max-width:639px)]:max-w-[68px]"
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ol key="chat" className="mx-auto flex w-full max-w-[720px] flex-col gap-6 pt-6 pb-4 sm:gap-8">
              {rows.map((m, i) => {
                if (m.role === "user") return (
                  <li key={i} data-role="user"
                    className="max-w-[80%] self-end rounded-[20px] rounded-br-md bg-ink px-4 py-3 text-[15px] leading-6 whitespace-pre-line text-white sm:px-5 sm:text-base">
                    {m.content}
                  </li>
                );
                const pending = busy && i === lastAnswer;
                return (
                  <li key={i} data-role={pending ? "thinking" : "assistant"} className="flex gap-3 sm:gap-4">
                    <div className="w-7 shrink-0">
                      {i === lastAnswer ? <CalStage stage={small} follow={false} title={pending ? "Cal is thinking" : "Cal"} /> : null}
                    </div>
                    <div data-cal-thinking={pending ? "" : undefined} className="min-w-0 max-w-[640px] flex-1 pt-0.5">
                      <p className="text-[15px] leading-6 font-semibold tracking-tight text-ink">Cal</p>
                      {pending ? (
                        <p className="cal-thinking mt-1.5 text-[15px] leading-6">Thinking…</p>
                      ) : (
                        <motion.div initial={reduced || i !== fresh ? false : { opacity: 0, y: 3 }}
                          animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE }}
                          className="mt-1.5 min-h-6 text-[15px] leading-6 text-ink">
                          <Rich text={i === fresh ? typing.shown : m.content} />
                          {m.actions?.length && (i !== fresh || typing.done) ? <ActionLinks actions={m.actions} /> : null}
                          {(i !== fresh || typing.done) && (
                            <ReplyActions
                              content={m.content}
                              retry={!m.actions?.length && messages[i - 1]?.role === "user" ? () => void send(messages[i - 1].content) : undefined}
                              disabled={busy || capped}
                            />
                          )}
                        </motion.div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
      </div>

      <div className="mx-auto w-full max-w-[720px] shrink-0 pt-3">
        {error ? (
          <p role="alert" className="mb-2 text-[14px] text-bad-ink">
            {error}
          </p>
        ) : null}
        {capped ? (
          <div role="status" className="flex min-h-14 flex-wrap items-center justify-between gap-2 rounded-[20px] bg-surface-2 px-4 text-sm text-ink" data-testid="cal-capped">
            Back tomorrow
            <Link href="/settings/plan" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
              See plans
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(text);
            }}
          >
            {context && (
              <button type="button" aria-label={`Remove ${context}`} disabled={busy} onClick={clearContext}
                className="mb-2 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full bg-surface-2 px-3 text-sm text-ink-2 hover:bg-surface-3">
                {context}
                <Close className="size-4" aria-hidden="true" />
              </button>
            )}
            <div className="flex min-h-14 items-end gap-2 rounded-[20px] border border-line bg-surface-2 p-[5px] focus-within:border-ink-muted">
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
                className="pl-3 min-h-9 min-w-0 flex-1 resize-none self-center bg-transparent py-1.5 text-[16px] leading-6 text-ink outline-none placeholder:text-ink-muted sm:text-[15px]"
              />
              <button
                type={busy ? "button" : "submit"}
                aria-label={busy ? "Stop" : "Send"}
                onClick={busy ? stop : undefined}
                disabled={!busy && (!loaded || !text.trim())}
                className="press grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-white transition-colors duration-150 hover:bg-ink-2 disabled:cursor-not-allowed disabled:bg-surface-3 disabled:text-ink-muted"
              >
                {busy ? <span aria-hidden="true" className="size-3.5 rounded-sm bg-current" /> : <ArrowUp className="size-[18px]" aria-hidden="true" />}
              </button>
            </div>
          </form>
        )}
        <p className="mt-2 h-4 text-center text-[12px] leading-4 text-ink-muted">
          {ai && left !== null && !capped ? `${left} ${left === 1 ? "message" : "messages"} left today` : ""}
        </p>
      </div>
    </div>
  );
}

function ReplyActions({ content, retry, disabled }: { content: string; retry?: () => void; disabled: boolean }) {
  const [result, setResult] = React.useState("");
  React.useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => setResult(""), 2500);
    return () => window.clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setResult("Copied");
    } catch {
      setResult("Couldn’t copy");
    }
  }

  const button = "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 hover:bg-surface-2 hover:text-ink disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-10";
  return (
    <div className="-ml-2 mt-1 flex flex-wrap gap-1 text-[13px] text-ink-muted">
      <button type="button" onClick={copy} className={button}>
        <span aria-live="polite">{result || "Copy"}</span>
      </button>
      {retry && (
        <button type="button" onClick={retry} disabled={disabled} className={button}>
          Try again
        </button>
      )}
    </div>
  );
}

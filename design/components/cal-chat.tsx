"use client";
/*
 * Ask Cal and the chat panel, from the UI kit.
 * - Outside the chat, "Ask Cal" opens it: tiny Cal looks your way on hover and hops on tap.
 * - Inside the chat, sending is a plain round arrow button, grey until you type.
 * - Cal's bubbles are grey on the left, yours are ink on the right. Typing dots while Cal answers.
 * Enter sends, Shift + Enter makes a new line.
 */
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp } from "lucide-react";
import { Button } from "./button";
import { Cal } from "./cal";
import { Textarea } from "./controls";
import { cn } from "@/lib/utils";

export function AskCalButton({ onOpen, size = "lg", className }: { onOpen?: () => void; size?: "default" | "lg"; className?: string }) {
  const [look, setLook] = React.useState(false);
  const [hop, setHop] = React.useState(false);
  const t = React.useRef(0);
  React.useEffect(() => () => clearTimeout(t.current), []);
  return (
    <Button
      size={size}
      shape="round"
      onMouseEnter={() => setLook(true)}
      onMouseLeave={() => setLook(false)}
      onClick={() => {
        setHop(true);
        clearTimeout(t.current);
        t.current = window.setTimeout(() => {
          setHop(false);
          onOpen?.();
        }, 420);
      }}
      className={cn(
        "gap-2.5 pr-5 pl-2 shadow-[inset_0_1px_0_rgba(255,255,255,.14),inset_0_0_0_1px_rgba(255,255,255,.06),0_0_0_1px_var(--ink),0_1px_2px_rgba(11,27,43,.3),0_6px_16px_-6px_rgba(11,27,43,.4)]",
        className,
      )}
    >
      <Cal look={look ? { x: 0.75, y: 0.15 } : undefined} react={hop ? "right" : null} size={size === "lg" ? 30 : 26} />
      Ask Cal
    </Button>
  );
}

export type ChatMessage = { id: string | number; from: "cal" | "me"; text: string };

const pop = {
  initial: { opacity: 0, y: 10, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: "spring" as const, stiffness: 480, damping: 34 },
};

export function CalChat({
  messages,
  typing,
  onSend,
  className,
}: {
  messages: ChatMessage[];
  typing?: boolean;
  onSend: (text: string) => void;
  className?: string;
}) {
  const [draft, setDraft] = React.useState("");
  const list = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);
  const empty = !draft.trim();
  const send = () => {
    if (empty) return;
    onSend(draft.trim());
    setDraft("");
  };

  return (
    <div className={cn("flex h-[420px] w-[min(380px,100%)] flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-lg)]", className)}>
      <div className="flex items-center gap-2.5 border-b px-4 py-3">
        <Cal size={28} />
        <div>
          <b className="block text-sm font-bold leading-tight">Cal</b>
          <span className="text-xs text-muted-foreground">Your tutor</span>
        </div>
      </div>
      <div ref={list} role="log" aria-label="Chat with Cal" className="flex flex-1 flex-col gap-2 overflow-y-auto px-4 py-4" aria-live="polite">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              {...pop}
              className={cn(
                "max-w-[82%] rounded-[18px] px-3.5 py-2.5 text-sm leading-snug",
                m.from === "me" ? "self-end rounded-br-md bg-ink text-white" : "self-start rounded-bl-md bg-muted text-ink",
              )}
            >
              {m.text}
            </motion.div>
          ))}
          {typing && (
            <motion.div key="typing" {...pop} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="flex gap-1 self-start rounded-[18px] rounded-bl-md bg-muted px-3.5 py-3" role="status" aria-label="Cal is typing">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="size-1.5 rounded-full bg-ink/45" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.12 }} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="p-3 pt-0">
        <div className="flex items-end gap-2 rounded-[22px] bg-white p-1.5 pl-3.5 shadow-[0_0_0_1px_var(--input),var(--sh-xs)] transition-shadow duration-150 focus-within:shadow-[0_0_0_2px_var(--ink)]">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            placeholder="Message Cal"
            aria-label="Message Cal"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            className="max-h-28 min-h-0 resize-none bg-transparent px-0 py-[7px] shadow-none focus-visible:shadow-none"
          />
          <Button size="icon-sm" shape="round" aria-label="Send message" disabled={empty} onClick={send} className="shrink-0 disabled:bg-muted disabled:text-dis disabled:shadow-none">
            <ArrowUp className="size-4" />
          </Button>
        </div>
        <p className="mt-1.5 px-2 text-overline text-muted-foreground">Enter to send · Shift + Enter for a new line</p>
      </div>
    </div>
  );
}

/*
 * Quick replies (onboarding, PLAN 5.2): answer chips under Cal's question.
 * One tap answers; they slide in one after another; the whole row stays
 * reachable by keyboard and each chip keeps a 44px tap area.
 */
export function QuickReplies({ options, onPick, label }: { options: string[]; onPick: (o: string) => void; label: string }) {
  return (
    <motion.div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-2"
      initial="hidden"
      animate="shown"
      variants={{ shown: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } } }}
    >
      {options.map((o) => (
        <motion.button
          key={o}
          type="button"
          onClick={() => onPick(o)}
          variants={{ hidden: { opacity: 0, y: 6 }, shown: { opacity: 1, y: 0, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } } }}
          className="relative h-10 cursor-pointer rounded-full bg-white px-4 text-sm font-semibold text-ink shadow-[0_0_0_1px_var(--input),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent transition-[background-color,box-shadow,transform] duration-150 ease-out after:absolute after:-inset-y-0.5 after:inset-x-0 hover:bg-subtle hover:shadow-[0_0_0_1px_var(--dis),var(--sh-xs)] focus-visible:outline-ring active:scale-[.97]"
        >
          {o}
        </motion.button>
      ))}
    </motion.div>
  );
}

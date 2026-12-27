"use client";
/*
 * Ask Cal and the chat panel, from the UI kit.
 * - Outside the chat, "Ask Cal" opens it: a big half-visible Cal rolls across the button as it opens.
 * - Inside the chat, sending is a plain round arrow button, grey until you type.
 * - Cal's bubbles are grey on the left, yours are ink on the right. Typing dots while Cal answers.
 * Enter sends, Shift + Enter makes a new line.
 */
import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ArrowUp, Close } from "./icons";
import { Button } from "./button";
import { Cal } from "./cal";
import { Textarea } from "./controls";
import { WindowDots } from "./data";
import { cn } from "@/lib/utils";

/*
 * Ask Cal. Cal fills the round end of the button. Pressing it: he rolls across
 * the button (the face turns by the distance, the light stays put) and wipes
 * the label away as he goes. With `chat`, the button then grows into the chat
 * panel: one surface morphs from the ink pill into the white panel while Cal
 * hops up into his seat in the panel's header, and the chat fades in last.
 * Closing (the close button, Escape or a tap outside) plays it backwards and
 * gives focus back to the button. Without `chat`, `onOpen` fires when he
 * reaches the end and he rolls back, writing the label back in.
 * Reduced motion: no roll; the panel simply fades in.
 */
const SEAT = 30; // the centre of Cal's seat in the chat header, px from the panel's top-left

export function AskCal({
  onOpen,
  chat,
  size = "lg",
  anchor = "left",
  className,
}: {
  onOpen?: () => void;
  chat?: { messages: ChatMessage[]; typing?: boolean; onSend: (text: string) => void };
  size?: "default" | "lg";
  anchor?: "left" | "right"; // which corner of the button the panel grows from
  className?: string;
}) {
  const h = size === "lg" ? 48 : 40;
  const d = h - 8; // the ball fills the round end, 4px in from the edge
  const S = Math.round((d * 110) / 104); // Cal's box for that ball
  const R = d / 2;
  const still = useReducedMotion();
  const cx = useMotionValue(h / 2); // Cal's centre, px from the button's top-left
  const cy = useMotionValue(h / 2);
  const sc = useMotionValue(1);
  const sx = useMotionValue(1);
  const rollDeg = useMotionValue(0);
  const calX = useTransform(() => cx.get() - S / 2);
  const calY = useTransform(() => cy.get() - S / 2);
  const labelLeft = React.useRef(h + 4);
  const wiped = useMotionValue(h / 2); // how far the label is wiped: follows Cal only while he rolls along the button
  const wipe = useTransform(() => `inset(-4px -4px -4px ${Math.max(0, wiped.get() - labelLeft.current).toFixed(1)}px)`);
  const [look, setLook] = React.useState(false);
  const [state, setState] = React.useState<"closed" | "rolling" | "opening" | "open" | "closing">("closed");
  const [panel, setPanel] = React.useState<{ left: number; w: number; h: number; from: string } | null>(null);
  const btn = React.useRef<HTMLButtonElement>(null);
  const label = React.useRef<HTMLSpanElement>(null);
  const wrap = React.useRef<HTMLDivElement>(null);
  const surface = React.useRef<HTMLDivElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const aliveRef = React.useRef(true);
  const busy = state !== "closed" && state !== "open";

  React.useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  React.useLayoutEffect(() => {
    if (label.current) labelLeft.current = label.current.offsetLeft;
  });

  /* a roll along the button from where Cal is to `to`; the face turns by the distance */
  const rollTo = async (to: number, duration: number) => {
    const x0 = cx.get(), r0 = rollDeg.get();
    const stop = cx.on("change", (v) => (rollDeg.set(r0 + ((v - x0) / R) * (180 / Math.PI)), wiped.set(v)));
    await animate(cx, to, { duration, ease: [0.45, 0, 0.25, 1] });
    stop();
  };
  const bump = () => animate(sx, [1, 0.88, 1.04, 1], { duration: 0.32, times: [0, 0.3, 0.7, 1] }); // squash on the end wall

  const open = async () => {
    if (busy || state === "open") return;
    const bw = btn.current?.offsetWidth ?? 160;
    const end = bw - h / 2;
    if (still) {
      if (!chat) return onOpen?.();
    } else {
      setState("rolling");
      await rollTo(end, 0.5);
      if (!aliveRef.current) return;
      await bump();
      if (!aliveRef.current) return;
    }
    if (!chat) {
      onOpen?.();
      await new Promise((r) => setTimeout(r, 200));
      if (!aliveRef.current) return;
      await rollTo(h / 2, 0.45);
      if (!aliveRef.current) return;
      rollDeg.set(0);
      setState("closed");
      return;
    }
    // the panel: grows from the button's corner, kept inside the screen
    const wrapEl = wrap.current;
    if (!wrapEl) return;
    const wr = wrapEl.getBoundingClientRect();
    const w = Math.min(380, window.innerWidth - 24);
    let left = anchor === "left" ? 0 : bw - w;
    const abs = wr.left + left;
    if (abs + w > window.innerWidth - 12) left -= abs + w - (window.innerWidth - 12);
    if (wr.left + left < 12) left += 12 - (wr.left + left);
    const from = btn.current ? getComputedStyle(btn.current).backgroundColor : "#171717";
    setPanel({ left, w, h: 420, from });
    setState("opening");
  };

  // once the panel is in the page: morph it, move Cal to his seat, fade the chat in
  React.useEffect(() => {
    if (state !== "opening" || !panel || !surface.current) return;
    const bw = btn.current?.offsetWidth ?? 160;
    const sf = surface.current;
    const go = async () => {
      if (still) {
        cx.set(panel.left + SEAT);
        cy.set(SEAT);
        sc.set(28 / S);
        sf.style.cssText += `;width:${panel.w}px;height:${panel.h}px;border-radius:28px;background:#fff`;
        if (!aliveRef.current || !content.current) return;
        await animate(content.current, { opacity: [0, 1] }, { duration: 0.15 });
      } else {
        const ease = [0.2, 0.9, 0.25, 1] as const;
        const x0 = cx.get(), x1 = panel.left + SEAT;
        const hop = animate(0, 1, {
          duration: 0.46,
          ease: [0.3, 0, 0.3, 1],
          onUpdate: (v) => {
            cx.set(x0 + (x1 - x0) * v);
            cy.set(h / 2 + (SEAT - h / 2) * v - h * 0.7 * 4 * v * (1 - v)); // a small hop up into the seat
          },
        });
        void animate(sc, 28 / S, { duration: 0.46, ease });
        void animate(rollDeg, Math.round(rollDeg.get() / 360) * 360, { duration: 0.46, ease });
        void animate(
          sf,
          { left: [0, panel.left], width: [bw, panel.w], height: [h, panel.h], borderRadius: [h / 2, 28], backgroundColor: [panel.from, "#ffffff"], boxShadow: ["0 0 0 1px rgba(23,23,23,0), 0 0 0 0 rgba(23,23,23,0)", "0 0 0 1px rgba(23,23,23,.1), 0 18px 44px -14px rgba(23,23,23,.35)"] },
          { duration: 0.46, ease, backgroundColor: { duration: 0.16, ease: "easeOut" } }, // ink to white early, so it never passes through a muddy grey
        );
        await hop;
        if (!aliveRef.current || !content.current) return;
        await animate(content.current, { opacity: [0, 1], y: [6, 0] }, { duration: 0.22, ease: "easeOut" });
      }
      if (!aliveRef.current) return;
      setState("open");
      content.current?.querySelector("textarea")?.focus();
    };
    void go();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, panel]);

  const close = React.useCallback(async () => {
    if (state !== "open" || !panel || !surface.current) return;
    setState("closing");
    const bw = btn.current?.offsetWidth ?? 160;
    const end = bw - h / 2;
    if (!still) {
      const ease = [0.4, 0, 0.2, 1] as const;
      if (content.current) await animate(content.current, { opacity: 0 }, { duration: 0.12 });
      if (!aliveRef.current || !surface.current) return;
      const x0 = cx.get();
      const hop = animate(0, 1, {
        duration: 0.4,
        ease: [0.3, 0, 0.3, 1],
        onUpdate: (v) => {
          cx.set(x0 + (end - x0) * v);
          cy.set(SEAT + (h / 2 - SEAT) * v - h * 0.6 * 4 * v * (1 - v));
        },
      });
      void animate(sc, 1, { duration: 0.4, ease });
      void animate(surface.current, { left: 0, width: bw, height: h, borderRadius: h / 2, backgroundColor: panel.from, boxShadow: "0 0 0 1px rgba(23,23,23,0), 0 0 0 0 rgba(23,23,23,0)" }, { duration: 0.4, ease, backgroundColor: { duration: 0.16, delay: 0.24, ease: "easeIn" } });
      await hop;
      if (!aliveRef.current) return;
      await bump();
      if (!aliveRef.current) return;
    }
    setPanel(null);
    if (!still) {
      await rollTo(h / 2, 0.45);
      if (!aliveRef.current) return;
    }
    cx.set(h / 2);
    cy.set(h / 2);
    wiped.set(h / 2);
    sc.set(1);
    rollDeg.set(0);
    setState("closed");
    btn.current?.focus();
  }, [state, panel, still]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escape or a tap outside closes the chat
  React.useEffect(() => {
    if (state !== "open") return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        void close();
      }
    };
    const tap = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && void close();
    addEventListener("keydown", key);
    addEventListener("pointerdown", tap);
    return () => (removeEventListener("keydown", key), removeEventListener("pointerdown", tap));
  }, [state, close]);

  const rolling = state !== "closed";
  return (
    <div ref={wrap} className={cn("relative inline-flex", className)}>
      <Button
        ref={btn}
        size={size}
        shape="round"
        aria-expanded={chat ? state === "open" : undefined}
        aria-haspopup={chat ? "dialog" : undefined}
        onPointerEnter={() => setLook(true)}
        onPointerLeave={() => setLook(false)}
        onClick={open}
        className="relative pr-5 shadow-[inset_0_1px_0_rgba(255,255,255,.14),inset_0_0_0_1px_rgba(255,255,255,.06),0_0_0_1px_var(--ink),0_1px_2px_rgba(23,23,23,.3),0_6px_16px_-6px_rgba(23,23,23,.4)]"
        style={{ paddingLeft: h + 2 }}
      >
        <motion.span ref={label} style={{ clipPath: rolling ? wipe : "none" }}>
          Ask Cal
        </motion.span>
      </Button>
      {panel && (
        <motion.div
          ref={surface}
          role="dialog"
          aria-label="Chat with Cal"
          className="absolute top-0 z-50 overflow-hidden"
          style={{ left: 0, width: btn.current?.offsetWidth, height: h, borderRadius: h / 2, backgroundColor: panel.from }}
        >
          <div ref={content} className="h-full opacity-0" style={{ width: panel.w }}>
            {chat && <CalChat {...chat} seat onClose={close} className="h-full w-full rounded-none bg-transparent shadow-none" />}
          </div>
        </motion.div>
      )}
      {/* Cal, above the button and the panel; he never takes taps */}
      <motion.div aria-hidden className="pointer-events-none absolute top-0 left-0 z-[51]" style={{ x: calX, y: calY, scale: sc, scaleX: sx, originY: 1 }}>
        <Cal size={S} shadow={false} alive={false} look={look && state === "closed" ? { x: 0.8, y: -0.1 } : undefined} roll={rollDeg} mood={state === "rolling" || state === "opening" ? "happy" : "calm"} />
      </motion.div>
    </div>
  );
}

/* The same, by its earlier name. */
export const AskCalButton = AskCal;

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
  onClose,
  seat,
  className,
}: {
  messages: ChatMessage[];
  typing?: boolean;
  onSend: (text: string) => void;
  onClose?: () => void;
  seat?: boolean; // Cal arrives from the Ask Cal button and sits in the header himself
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
    <div className={cn("flex h-[420px] w-[min(380px,100%)] flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-lg)]", className)}>
      <div className="flex h-[60px] shrink-0 items-center gap-2.5 border-b px-4">
        <WindowDots className="mr-1.5 max-md:hidden" />
        <span className={cn("grid size-7 place-items-center", seat && "invisible")}>
          <Cal size={28} />
        </span>
        <div>
          <b className="block text-sm font-semibold leading-tight">Cal</b>
          <span className="text-xs text-muted-foreground">Your tutor</span>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon-sm" shape="round" aria-label="Close chat" onClick={onClose} className="ml-auto">
            <Close className="size-4" />
          </Button>
        )}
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
        <div className="flex items-end gap-2 rounded-[16px] bg-white p-1.5 pl-3.5 shadow-[0_0_0_1px_var(--input),var(--sh-xs)] transition-shadow duration-150 focus-within:shadow-[0_0_0_2px_var(--ink)]">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={1}
            placeholder="Message Cal"
            aria-label="Message Cal"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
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

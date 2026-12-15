"use client";
/*
 * Button that confirms what it did. From the UI kit:
 * - Buttons that take you somewhere only load (loads): Start practice, Continue, Review answers.
 * - Buttons that change something show a spinner, then their own icon and a
 *   past-tense word ("Saved", "Deleted", "Correct"), then return.
 * - Width never changes between states (all labels are stacked in one grid cell).
 * - Loading sets aria-busy; the result is announced to screen readers.
 * The icons are the kit's Phosphor set (components/icons.tsx), animated with Motion.
 */
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, Close, Trash, Undo } from "./icons";
import { Button, type ButtonProps } from "./button";
import { Spinner } from "./c-ring";
import { cn } from "@/lib/utils";

type Kind = "check" | "bookmark" | "delete" | "reset";
type State = "idle" | "loading" | "done" | "wrong";

const swap = {
  hidden: { opacity: 0, y: 8, filter: "blur(2px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring" as const, stiffness: 520, damping: 34 } },
  gone: { opacity: 0, y: -8, filter: "blur(2px)", transition: { duration: 0.12, ease: [0.7, 0, 0.84, 0] as const } },
};

function DoneIcon({ kind }: { kind: Kind }) {
  if (kind === "check")
    return (
      <svg viewBox="0 0 24 24" className="size-[17px]" aria-hidden="true">
        <motion.path d="M4 12 9 17L20 6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0, scale: 0.5 }} animate={{ pathLength: 1, scale: 1 }} transition={{ duration: 0.4 }} />
      </svg>
    );
  if (kind === "bookmark")
    return (
      <motion.span className="flex" initial={{ scaleY: 1 }} animate={{ scaleY: [1, 1.3, 0.9, 1.05, 1], scaleX: [1, 0.9, 1.1, 0.95, 1] }} transition={{ duration: 0.6 }}>
        <Bookmark className="size-[17px]" filled />
      </motion.span>
    );
  if (kind === "delete")
    return (
      <motion.span className="flex" initial={{ y: -2 }} animate={{ y: 0 }} transition={{ type: "spring", stiffness: 500, damping: 30 }}>
        <Trash className="size-[17px]" />
      </motion.span>
    );
  return (
    <motion.span className="flex" initial={{ rotate: 0 }} animate={{ rotate: -360 }} transition={{ type: "spring", stiffness: 110, damping: 15 }}>
      <Undo className="size-[17px]" />
    </motion.span>
  );
}

const LEAD: Record<"delete" | "reset" | "bookmark", React.ComponentType<{ className?: string }>> = {
  delete: Trash,
  reset: Undo,
  bookmark: Bookmark,
};

export function ConfirmButton({
  label,
  lead,
  leadKind,
  trail,
  kbd,
  kind,
  doneLabel,
  loads,
  verify,
  state: forced,
  className,
  onClick,
  ...props
}: ButtonProps & {
  label: string;
  lead?: React.ReactNode;
  leadKind?: keyof typeof LEAD;
  trail?: React.ReactNode;
  kbd?: React.ReactNode;
  kind?: Kind; // confirms with this icon + doneLabel
  doneLabel?: string;
  loads?: boolean; // navigation: the arrow shoots ahead, then a spinner
  verify?: () => boolean; // for "check": the tick only when this says the answer is right
  state?: State; // force a state (for docs)
}) {
  const [own, setOwn] = React.useState<State>("idle");
  const [announce, setAnnounce] = React.useState("");
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const state = forced ?? own;

  // Replace the timers with your real request: set "loading", await it, then "done".
  const handle = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (forced || state !== "idle" || (!kind && !loads)) return;
    if (loads && !kind) {
      // the arrow shoots ahead first, then the spinner while the next page loads
      setOwn("loading");
      later(1250, () => setOwn("idle"));
      return;
    }
    setOwn("loading");
    if (kind) {
      later(kind === "reset" ? 850 : 700, () => {
        const right = kind !== "check" || !verify || verify();
        setOwn(right ? "done" : "wrong");
        setAnnounce(right ? (doneLabel ?? "") : "Not quite");
        later(1500, () => setOwn("idle"));
      });
    }
  };

  const Lead = leadKind ? LEAD[leadKind] : null;
  const idle = (
    <>
      {Lead ? <Lead className="size-4" /> : lead}
      {label}
      {trail && <span className="trail inline-flex">{trail}</span>}
      {kbd}
    </>
  );
  const done = kind && (
    <>
      <span className="size-[17px]" />
      {doneLabel}
    </>
  );
  const isCheck = kind === "check";

  return (
    <Button
      {...props}
      aria-busy={state === "loading" || undefined}
      data-state={state}
      onClick={handle}
      className={cn(
        // Right and wrong use the exact macOS green and red with Apple's dark glyph colours.
        isCheck && props.variant !== "soft" && "data-[state=done]:bg-ok-fill! data-[state=done]:text-ok-ink! data-[state=done]:shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_0_0_1px_var(--ok-lip),0_1px_2px_rgba(23,23,23,.2)]!",
        isCheck && props.variant === "tactile" && "data-[state=done]:shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_var(--lip)_0_var(--ok-lip)]!",
        isCheck && props.variant === "soft" && "data-[state=done]:bg-ok-bg! data-[state=done]:text-ok-dark!",
        isCheck && "data-[state=wrong]:bg-bad-fill! data-[state=wrong]:text-bad-ink! data-[state=wrong]:shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_0_0_1px_var(--bad-lip),0_1px_2px_rgba(23,23,23,.2)]!",
        isCheck && props.variant === "tactile" && "data-[state=wrong]:shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_var(--lip)_0_var(--bad-lip)]!",
        loads && "[&_.trail]:transition-transform [&_.trail]:duration-200 hover:[&_.trail]:translate-x-0.5",
        className,
      )}
    >
      <span className="grid place-items-center [grid-template-areas:'s'] *:[grid-area:s]">
        <span aria-hidden="true" className="invisible inline-flex items-center gap-2">{idle}</span>
        {done && <span aria-hidden="true" className="invisible inline-flex items-center gap-1.5">{done}</span>}
        <AnimatePresence mode="wait" initial={false}>
          {state === "idle" && (
            <motion.span key="idle" variants={swap} initial="hidden" animate="shown" exit="gone" className="inline-flex items-center gap-2">
              {idle}
            </motion.span>
          )}
          {state === "loading" && loads && !kind && (
            <motion.span key="go" aria-hidden="true" className="relative inline-flex items-center gap-2" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
              <motion.span className="inline-flex items-center gap-2" animate={{ opacity: [1, 1, 0] }} transition={{ duration: 0.45, times: [0, 0.5, 1] }}>
                {label}
                {trail && (
                  <motion.span className="inline-flex" animate={{ x: [0, -3, 26], opacity: [1, 1, 0] }} transition={{ duration: 0.42, times: [0, 0.3, 1], ease: "easeIn" }}>
                    {trail}
                  </motion.span>
                )}
              </motion.span>
              <motion.span className="absolute inset-0 grid place-items-center" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.38, duration: 0.2 }}>
                <Spinner />
              </motion.span>
            </motion.span>
          )}
          {state === "loading" && !(loads && !kind) && (
            <motion.span key="load" aria-hidden="true" variants={swap} initial="hidden" animate="shown" exit="gone" className="grid place-items-center">
              {kind === "reset" ? (
                <motion.span className="flex" animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 0.7, ease: "linear" }}>
                  <Undo className="size-[17px]" />
                </motion.span>
              ) : (
                <Spinner />
              )}
            </motion.span>
          )}
          {state === "wrong" && (
            <motion.span key="wrong" aria-hidden="true" variants={swap} initial="hidden" animate="shown" exit="gone" className="inline-flex items-center gap-1.5">
              <motion.span className="flex" animate={{ x: [0, -4, 4, -3, 2, 0] }} transition={{ duration: 0.4 }}>
                <Close className="size-[17px]" bold />
              </motion.span>
              Not quite
            </motion.span>
          )}
          {state === "done" && kind && (
            <motion.span key="done" aria-hidden="true" variants={swap} initial="hidden" animate="shown" exit="gone" className="inline-flex items-center gap-1.5">
              <DoneIcon kind={kind} />
              {doneLabel}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="sr-only" aria-live="polite">{announce}</span>
    </Button>
  );
}

/* Spotify-style play button: grows a little on hover, squeezes on press. 56 default, 40 in rows. */
export function PlayButton({ small, label, className }: { small?: boolean; label: string; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "grid shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-white outline-2 outline-offset-3 outline-transparent focus-visible:outline-ring",
        "shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_1px_2px_rgba(23,23,23,.2),0_4px_10px_-4px_rgba(23,23,23,.28)] transition-[transform,background-color] duration-300 ease-spring hover:scale-[1.04] hover:bg-ink-hover active:scale-[.92] active:duration-100",
        small ? "size-10" : "size-14",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className={cn("translate-x-px", small ? "size-4" : "size-[22px]")} fill="currentColor" aria-hidden="true">
        <path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />
      </svg>
    </button>
  );
}

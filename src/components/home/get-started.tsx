"use client";
/*
 * Home's first-run checklist (PLAN-v3 aspect 45, after 1609's "Get started 1 of 4"):
 * a small card pinned bottom-right on laptop, a bar above the tabs on phone.
 * It starts folded to one line (it would cover the cards' numbers), opens on a tap,
 * and "Hide" puts it away on this device.
 * It goes for good once every step is done.
 */
import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, ChevronDown, X } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Step = { id: string; title: string; href: string; done: boolean };
const KEY = "caliber:get-started-hidden";
const EASE = [0.16, 1, 0.3, 1] as const;

export function GetStarted({ steps }: { steps: Step[] }) {
  const done = steps.filter((s) => s.done).length;
  const [hidden, setHidden] = React.useState(true); // stays out of the first paint until we know
  const [open, setOpen] = React.useState(false); // folded by default so it never sits over the cards' numbers
  const reduced = useReducedMotion();
  React.useEffect(() => {
    setHidden(window.localStorage.getItem(KEY) === "1");
  }, []);
  if (done >= steps.length) return null;
  const next = steps.find((s) => !s.done)?.id;

  return (
    <AnimatePresence>
      {!hidden ? (
        <motion.section
          aria-label="Get started"
          className="fixed right-6 bottom-6 z-40 w-[320px] overflow-hidden rounded-[16px] border border-line bg-surface shadow-[0_12px_32px_-12px_rgba(17,17,17,0.18),0_2px_6px_rgba(17,17,17,0.04)] max-md:inset-x-3 max-md:bottom-[calc(64px+env(safe-area-inset-bottom))] max-md:w-auto"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.18 } }}
          transition={{ duration: 0.4, ease: EASE, delay: 0.5 }}
        >
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex w-full cursor-pointer items-center gap-2 px-4 pt-3.5 pb-3 text-left"
          >
            <span className="text-[15px] font-medium text-ink">Get started</span>
            <span className="num text-[13px] text-ink-muted">
              {done} of {steps.length}
            </span>
            <ChevronDown className={cn("ml-auto size-4 text-ink-muted transition-transform duration-200", !open && "rotate-180")} aria-hidden="true" />
          </button>
          <div className="mx-4 mb-3 h-1 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${done} of ${steps.length} steps done`}>
            <motion.div className="h-full rounded-full bg-brand" initial={{ width: 0 }} animate={{ width: `${(done / steps.length) * 100}%` }} transition={{ duration: 0.8, ease: EASE, delay: 0.7 }} />
          </div>
          <motion.div initial={false} animate={{ height: open ? "auto" : 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden">
            <ul className="flex flex-col px-2">
              {steps.map((s) => (
                <li key={s.id}>
                  {s.done ? (
                    <span className="flex h-10 items-center gap-3 px-2 text-[14px] text-ink-muted">
                      <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-ink text-on-night">
                        <Check className="size-3" aria-hidden="true" />
                      </span>
                      <span className="line-through decoration-line-strong">{s.title}</span>
                      <span className="sr-only">Done</span>
                    </span>
                  ) : (
                    <Link
                      href={s.href}
                      className={cn(
                        "group flex h-10 items-center gap-3 rounded-[10px] px-2 text-[14px] text-ink no-underline transition-colors duration-150 hover:bg-surface-2",
                        s.id === next && "bg-surface-2",
                      )}
                    >
                      <span className={cn("size-[18px] shrink-0 rounded-full border-[1.5px]", s.id === next ? "border-brand" : "border-line-strong")} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{s.title}</span>
                      <ArrowRight className="size-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-end border-t border-line-subtle px-2 py-1.5">
              <button
                type="button"
                onClick={() => {
                  window.localStorage.setItem(KEY, "1");
                  setHidden(true);
                }}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-[13px] text-ink-muted hover:bg-surface-2 hover:text-ink"
              >
                <X className="size-3.5" aria-hidden="true" />
                Hide
              </button>
            </div>
          </motion.div>
        </motion.section>
      ) : null}
    </AnimatePresence>
  );
}

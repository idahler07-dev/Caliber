"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Live product demos for the landing page (round 6 design audit,
 * design/AUDIT-ROUND-6-PLAN.md, section "Showcases").
 *
 * Rules, from how Linear, Stripe, Ramp and Raycast show their product:
 * - The mock is real UI: every tab, row, pill and slider works by hand.
 * - When it scrolls into view, a soft pointer plays one short story once
 *   (never an endless loop). It plays again only after the demo has left the
 *   view and come back.
 * - The moment a visitor points at the demo or focuses inside it, the story
 *   stops and the pointer fades: control is theirs.
 * - Moves are crisp: 0.55s on the editorial ease, clicks press for 180ms.
 * - With reduced motion there is no pointer and no story; the demo is still
 *   fully interactive.
 */

export const DEMO_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MOVE_MS = 560;

type Cursor = { x: number; y: number; shown: boolean; down: boolean; d?: number };

export type DemoApi = {
  /** Glide the pointer to an element (its centre, or an offset into it). */
  move: (el: Element | null | undefined, at?: { x?: number; y?: number }, ms?: number) => Promise<void>;
  /** Press and release, then run the click's effect. */
  click: (effect?: () => void) => Promise<void>;
  wait: (ms: number) => Promise<void>;
  hide: () => void;
  /** False once the visitor has taken over or the demo left the view. */
  alive: () => boolean;
};

class Stopped extends Error {}

/**
 * Runs `script` once each time the demo enters the view, unless the visitor
 * is already using it. Returns the props for the demo's root and the pointer.
 */
export function useDemo(script: (api: DemoApi) => Promise<void>, { reset }: { reset?: () => void } = {}) {
  const root = React.useRef<HTMLDivElement>(null);
  const inView = useInView(root, { amount: 0.55 });
  const reduce = useReducedMotion();
  const [cursor, setCursor] = React.useState<Cursor>({ x: 0, y: 0, shown: false, down: false });
  const run = React.useRef(0);
  const user = React.useRef(false);
  const scriptRef = React.useRef(script);
  scriptRef.current = script;
  const resetRef = React.useRef(reset);
  resetRef.current = reset;

  const stop = React.useCallback(() => {
    run.current++;
    setCursor((c) => ({ ...c, shown: false, down: false }));
  }, []);

  React.useEffect(() => {
    if (!inView) {
      stop();
      user.current = false;
      return;
    }
    if (reduce || user.current) return;
    const id = ++run.current;
    const alive = () => {
      if (run.current !== id) throw new Stopped();
    };
    const wait = (ms: number) =>
      new Promise<void>((res, rej) =>
        window.setTimeout(() => {
          try {
            alive();
            res();
          } catch (e) {
            rej(e);
          }
        }, ms),
      );
    const api: DemoApi = {
      async move(el, at, ms = MOVE_MS) {
        alive();
        const box = root.current?.getBoundingClientRect();
        const r = el?.getBoundingClientRect();
        if (!box || !r) return;
        const x = r.left - box.left + (at?.x ?? r.width / 2);
        const y = r.top - box.top + (at?.y ?? r.height / 2);
        setCursor({ x, y, shown: true, down: false, d: ms / 1000 });
        await wait(ms + 60);
      },
      async click(effect) {
        alive();
        setCursor((c) => ({ ...c, down: true }));
        await wait(180);
        setCursor((c) => ({ ...c, down: false }));
        effect?.();
        await wait(120);
      },
      wait,
      hide: () => setCursor((c) => ({ ...c, shown: false })),
      alive: () => run.current === id,
    };
    (async () => {
      try {
        resetRef.current?.();
        // Start the pointer near the lower right, out of the way.
        const box = root.current?.getBoundingClientRect();
        if (box) setCursor({ x: box.width * 0.82, y: box.height * 0.9, shown: false, down: false });
        // Let the page settle (and the reader look) before the story starts.
        await wait(1400);
        await scriptRef.current(api);
        await wait(700);
        api.hide();
      } catch (e) {
        if (!(e instanceof Stopped)) throw e;
      }
    })();
    const runs = run;
    return () => {
      runs.current++;
    };
  }, [inView, reduce, stop]);

  /* The visitor takes over: stop the story for as long as the demo stays in view. */
  const takeOver = React.useCallback(() => {
    if (user.current) return;
    user.current = true;
    stop();
  }, [stop]);

  return {
    rootProps: {
      ref: root,
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType === "mouse") takeOver();
      },
      onPointerDown: takeOver,
      onFocus: takeOver,
    },
    cursor: reduce ? null : <DemoCursor {...cursor} />,
    playing: cursor.shown,
  };
}

/* The pointer: a crisp arrow with a white edge and a soft shadow, and a ring that blooms on click. */
function DemoCursor({ x, y, shown, down, d = MOVE_MS / 1000 }: Cursor) {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-30"
      initial={false}
      animate={{ x, y, opacity: shown ? 1 : 0 }}
      transition={{ x: { duration: d, ease: DEMO_EASE }, y: { duration: d, ease: DEMO_EASE }, opacity: { duration: 0.2 } }}
    >
      <motion.span
        className="absolute -top-4 -left-4 block size-8 rounded-full bg-brand/20"
        initial={false}
        animate={{ scale: down ? 1 : 0.2, opacity: down ? 1 : 0 }}
        transition={{ duration: 0.18, ease: DEMO_EASE }}
      />
      <motion.svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        className="relative -top-0.5 -left-0.5 drop-shadow-[0_2px_4px_rgba(22,21,19,.28)]"
        initial={false}
        animate={{ scale: down ? 0.88 : 1 }}
        transition={{ duration: 0.12 }}
      >
        <path d="M4.5 2.8 19.6 12.4l-6.9 1.5-3.6 6.2L4.5 2.8Z" fill="#161513" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
      </motion.svg>
    </motion.div>
  );
}

/* A number that rolls to its new value with tabular figures (no layout jump). */
export function RollingNumber({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = React.useState(value);
  const now = React.useRef(value);
  React.useEffect(() => {
    if (reduce) {
      now.current = value;
      setShown(value);
      return;
    }
    // Roll from whatever is on screen now, so quick changes never jump.
    const start = now.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 420);
      const e = 1 - Math.pow(1 - k, 3);
      now.current = start + (value - start) * e;
      setShown(now.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, reduce]);
  return (
    <span className={cn("tabular-nums", className)} aria-label={format(value)}>
      {format(Math.round(shown))}
    </span>
  );
}

/* The hint under each live demo: tells a visitor the mock is theirs to use. */
export function TryIt({ children }: { children: React.ReactNode }) {
  return (
    <p className="relative mt-4 flex items-center justify-center gap-2 text-caption text-muted-foreground">
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d="M3.2 2.2 12.8 8.3l-4.4 1-2.3 3.9L3.2 2.2Z" strokeLinejoin="round" />
      </svg>
      {children}
    </p>
  );
}

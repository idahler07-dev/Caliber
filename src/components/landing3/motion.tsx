"use client";
/* Shared landing motion (PLAN-v3 aspects 5, 33, 38, 44). */
import * as React from "react";
import { motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";

import { useReducedMotion } from "../ui/use-reduced-motion";
export { useReducedMotion };

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades up 16 px once, when 15% is in view. Content already on screen at first paint is never hidden. */
export function Reveal({ children, className, style, delay = 0, as = "div" }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; delay?: number; as?: "div" | "li" }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const reduced = useReducedMotion();
  const [onScreen, setOnScreen] = React.useState<boolean | null>(null);
  React.useLayoutEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    setOnScreen(!!r && r.top < window.innerHeight);
  }, []);
  const hidden = !reduced && onScreen === false && !inView;
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement & HTMLLIElement>}
      className={className}
      style={style}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1, y: hidden && !reduced ? 16 : 0 }}
      transition={{ duration: reduced ? 0 : 0.4, ease: EASE, delay: reduced ? 0 : delay }}
    >
      {children}
    </Tag>
  );
}

/** One word with a hand-drawn orange stroke under it that draws left to right when seen (aspect 5). */
export function Underlined({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduced = useReducedMotion();
  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      {children}
      <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="pointer-events-none absolute -bottom-[0.12em] left-0 h-[0.2em] w-full overflow-visible" aria-hidden="true">
        <motion.path
          d="M2 8.5C40 4.5 92 3 136 4.2c22 .6 42 2 62 3.6"
          fill="none"
          stroke="var(--brand)"
          strokeWidth="3.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: inView || reduced ? 1 : 0 }}
          transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1], delay: 0.15 }}
        />
      </svg>
    </span>
  );
}

/** Section heading block: optional numeral, H2 and one grey line. */
export function SectionHead({ title, line, className, center = true }: { title: React.ReactNode; line?: string; className?: string; center?: boolean }) {
  return (
    <Reveal className={cn(center && "text-center", className)}>
      <h2 className={cn("text-l-h2-sm text-ink md:text-l-h2", center && "mx-auto max-w-[760px]")}>{title}</h2>
      {line ? <p className={cn("mt-4 text-l-lead-sm text-ink-muted md:text-l-lead", center && "mx-auto max-w-[620px]")}>{line}</p> : null}
    </Reveal>
  );
}

/**
 * Steps a demo through `count` beats while it is on screen, then holds the final frame.
 * Reduced motion: returns the last beat and never ticks.
 */
export function useBeats(count: number, beatMs: number, active: boolean) {
  const reduced = useReducedMotion();
  const [beat, setBeat] = React.useState(0);
  React.useEffect(() => {
    if (reduced || !active || beat >= count-1) return;
    const t = window.setTimeout(() => setBeat((b) => b + 1), beatMs);
    return () => window.clearTimeout(t);
  }, [beat, count, beatMs, active, reduced]);
  return reduced ? count - 1 : beat;
}

/** Text that types itself in, `upto` characters at a time (aspect 34). */
export function useTyped(text: string, run: boolean, msPerChar = 32) {
  const reduced = useReducedMotion();
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    if (!run) {
      setN(0);
      return;
    }
    if (reduced) {
      setN(text.length);
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) window.clearInterval(id);
    }, msPerChar);
    return () => window.clearInterval(id);
  }, [text, run, msPerChar, reduced]);
  return text.slice(0, n);
}

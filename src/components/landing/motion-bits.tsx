"use client";

import * as React from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Motion pieces for the public pages (Dec 18 motion round, design/REDESIGN.md).
 * One easing everywhere [0.22, 1, 0.36, 1], tight durations, nothing bounces.
 * Every piece settles to its final state at once when reduced motion is on.
 */
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from "@/lib/motion";

const EASE = EASE_EDITORIAL;

/* Hero lines render at once: the headline is the page's largest paint and never waits on script. */
export function HeroStagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

/* The product window: shows at once, with one 0.28s fade and 6px lift on load. */
export function TiltIn({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/* A bar that fills once when it scrolls into view: scaleX from the left, so
   only a transform moves. `delay` is in seconds (0.06 between bars).
   Round 6 fix: the fill no longer depends on whileInView alone (on some
   desktop layouts the observer never fired and the bars stayed empty). It
   watches with amount 0, and a short timer fills it anyway, so a bar can
   never be left blank. */
export function FillBar({ value, fill = "bg-ink", className, delay = 0 }: { value: number; fill?: string; className?: string; delay?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0 });
  const reduce = useReducedMotion();
  const [late, setLate] = React.useState(false);
  React.useEffect(() => {
    const t = window.setTimeout(() => setLate(true), 1200);
    return () => window.clearTimeout(t);
  }, []);
  const on = seen || late || reduce;
  return (
    <div ref={ref} aria-hidden="true" className={cn("h-1.5 overflow-hidden rounded-full bg-track", className)}>
      <div className="h-full" style={{ width: `${value}%` }}>
        <motion.div
          className={cn("h-full origin-left rounded-full", fill)}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : DURATION.data, delay: reduce ? 0 : delay, ease: EASE }}
        />
      </div>
    </div>
  );
}

/* A number that counts up once when seen. Keeps its final text for crawlers and screen readers. */
export function CountUp({ to, prefix = "", suffix = "", plain = false, className }: { to: number; prefix?: string; suffix?: string; plain?: boolean; className?: string }) {
  const fmt = (n: number) => (plain ? String(n) : n.toLocaleString("en-US"));
  const ref = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const final = `${prefix}${fmt(to)}${suffix}`;
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !seen || reduce) return;
    const c = animate(0, to, {
      duration: 0.55,
      ease: "easeOut",
      onUpdate: (v) => {
        el.textContent = `${prefix}${fmt(Math.round(v))}${suffix}`;
      },
    });
    return () => c.stop();
  }, [seen, reduce, to, prefix, suffix, plain]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span ref={ref} className={className} aria-label={final}>
      {final}
    </span>
  );
}

/* Children rise in one after another as the group enters the view. */
export function StaggerList({ children, className, as = "ul" }: { children: React.ReactNode; className?: string; as?: "ul" | "ol" | "div" }) {
  const M = as === "ol" ? motion.ol : as === "div" ? motion.div : motion.ul;
  return (
    <M
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT_ONCE}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
    >
      {children}
    </M>
  );
}

export function StaggerItem({ children, className, as = "li" }: { children: React.ReactNode; className?: string; as?: "li" | "div" }) {
  const M = as === "div" ? motion.div : motion.li;
  return (
    <M
      className={className}
      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: DURATION.structural, ease: EASE } } }}
    >
      {children}
    </M>
  );
}

/*
 * Headings no longer animate word by word (Dec 18 motion overhaul): each
 * section moves as one block through Reveal. These keep their call sites.
 */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  return <span className={className}>{text}</span>;
}

export function WordsIn({ text, className }: { text: string; className?: string; delay?: number }) {
  return <span className={className}>{text}</span>;
}

/* The SAT scale from 400 to 1600: the stretch from your score to your goal
 * draws in, then the two markers settle on it. */
export function GoalScale({ now, goal }: { now: number; goal: number }) {
  const at = (v: number) => ((v - 400) / 1200) * 100;
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const on = seen || reduce;
  return (
    <div ref={ref} aria-hidden="true" className="relative pt-7 pb-6">
      <div className="relative h-2 rounded-full bg-track">
        <motion.div
          className="absolute inset-y-0 left-0 origin-left rounded-full bg-ink/20"
          style={{ width: `${at(now)}%` }}
          initial={false}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : DURATION.data, ease: EASE }}
        />
        <motion.div
          className="absolute inset-y-0 origin-left rounded-full bg-brand"
          style={{ left: `${at(now)}%`, width: `${at(goal) - at(now)}%` }}
          initial={false}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ duration: reduce ? 0 : 0.32, delay: reduce ? 0 : 0.3, ease: EASE }}
        />
        {[
          [now, "Now", "bg-white ring-2 ring-ink", "text-muted-foreground", 0.06],
          [goal, "Goal", "bg-brand ring-4 ring-peach-bg", "text-brand-text", 0.5],
        ].map(([v, label, dot, text, d]) => (
          <motion.div
            key={label as string}
            className="absolute top-1/2"
            style={{ left: `${at(v as number)}%` }}
            initial={false}
            animate={on ? { scale: 1, x: "-50%", y: "-50%" } : { scale: 0, x: "-50%", y: "-50%" }}
            transition={{ duration: reduce ? 0 : 0.22, delay: reduce ? 0 : (d as number), ease: EASE }}
          >
            <span className={cn("block size-4 rounded-full", dot as string)} />
            <span className={cn("absolute -top-6 left-1/2 -translate-x-1/2 text-caption font-semibold whitespace-nowrap", text as string)}>{label as string}</span>
          </motion.div>
        ))}
      </div>
      <div className="mt-2.5 flex justify-between text-caption text-muted-foreground tabular-nums">
        <span>400</span>
        <span>1600</span>
      </div>
    </div>
  );
}

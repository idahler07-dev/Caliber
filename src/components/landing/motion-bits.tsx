"use client";

import * as React from "react";
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Motion pieces for the public pages (Dec 18 motion round, design/REDESIGN.md).
 * One easing everywhere (expo out), long and soft durations, nothing bounces.
 * Every piece settles to its final state at once when reduced motion is on.
 */
const EASE = [0.16, 1, 0.3, 1] as const;

/* Hero lines: each child rises, one after another. No opacity
 * fade, so text keeps full contrast from the first frame (axe checks it on load). */
export function HeroStagger({ children, className }: { children: React.ReactNode; className?: string }) {
  const items = React.Children.toArray(children);
  return (
    <div className={className}>
      {items.map((child, i) => (
        <motion.div
          key={i}
          initial={{ y: 28 }}
          animate={{ y: 0 }}
          transition={{ duration: 1.1, delay: 0.08 + i * 0.12, ease: EASE }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}

/* The product window tilts back in 3D and straightens as you scroll to it. */
export function TiltIn({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [14, 0]);
  const scale = useTransform(p, [0, 1], [0.9, 1]);
  const y = useTransform(p, [0, 1], [40, 0]);
  return (
    <div ref={ref} className={cn("[perspective:1600px]", className)}>
      <motion.div
        initial={{ y: 60 }}
        animate={{ y: 0 }}
        transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
        style={reduce ? undefined : { rotateX, scale, y, transformOrigin: "50% 0%" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/* A bar that fills when it scrolls into view. */
export function FillBar({ value, fill = "bg-ink", className, delay = 0 }: { value: number; fill?: string; className?: string; delay?: number }) {
  return (
    <div aria-hidden="true" className={cn("h-1.5 overflow-hidden rounded-full bg-track", className)}>
      <motion.div
        className={cn("h-full rounded-full", fill)}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.2, delay: 0.15 + delay, ease: EASE }}
      />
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
      duration: 1.4,
      ease: EASE,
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
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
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
      variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }}
    >
      {children}
    </M>
  );
}

/* A stage that drifts a little slower than the page, for depth. */
export function Parallax({ children, className, range = 40 }: { children: React.ReactNode; className?: string; range?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  return (
    <motion.div ref={ref} className={className} style={reduce ? undefined : { y }}>
      {children}
    </motion.div>
  );
}

/*
 * Text that rises line by line out of a mask, the way Apple and Stripe set
 * their headlines: each visual row lifts as one clean piece, with no blur,
 * no tilt and no fade, so it is sharp at every frame. Words are measured
 * after layout and grouped into their rows; every word in a row shares one
 * delay, so the row moves together. Plays once when it comes into view (or on
 * load with `onLoad`). With reduced motion the text simply sits still.
 */
function useRows(ref: React.RefObject<HTMLSpanElement | null>) {
  const [rows, setRows] = React.useState<number[]>([]);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const tops = Array.from(el.querySelectorAll<HTMLElement>("[data-w]")).map((w) => w.offsetTop);
      const uniq = Array.from(new Set(tops)).sort((x, y) => x - y);
      setRows(tops.map((t) => uniq.indexOf(t)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return rows;
}

function Lines({ text, className, play, delay = 0 }: { text: string; className?: string; play: boolean; delay?: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const rows = useRows(ref);
  const words = text.split(" ");
  return (
    <span ref={ref} className={className}>
      {words.map((w, i) => (
        <React.Fragment key={i}>
          <span data-w className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "115%" }}
              animate={reduce || (play && rows.length) ? { y: "0%" } : { y: "115%" }}
              transition={{ duration: 0.9, delay: delay + (rows[i] ?? 0) * 0.12, ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </span>
  );
}

export function WordReveal({ text, className }: { text: string; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <span ref={ref}>
      <Lines text={text} className={className} play={seen} />
    </span>
  );
}

/* Hero headline: the same row-by-row rise, played once on load. */
export function WordsIn({ text, className, delay = 0.1 }: { text: string; className?: string; delay?: number }) {
  return <Lines text={text} className={className} play delay={delay} />;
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
          className="absolute inset-y-0 left-0 rounded-full bg-sky/35"
          initial={false}
          animate={{ width: on ? `${at(now)}%` : "0%" }}
          transition={{ duration: reduce ? 0 : 1.1, ease: EASE }}
        />
        <motion.div
          className="absolute inset-y-0 rounded-full bg-sky"
          style={{ left: `${at(now)}%` }}
          initial={false}
          animate={{ width: on ? `${at(goal) - at(now)}%` : "0%" }}
          transition={{ duration: reduce ? 0 : 0.9, delay: reduce ? 0 : 0.9, ease: EASE }}
        />
        {[
          [now, "Now", "bg-white ring-2 ring-sky", "text-muted-foreground", 0.3],
          [goal, "Goal", "bg-sky ring-4 ring-sky-bg", "text-sky-text", 1.5],
        ].map(([v, label, dot, text, d]) => (
          <motion.div
            key={label as string}
            className="absolute top-1/2"
            style={{ left: `${at(v as number)}%` }}
            initial={false}
            animate={on ? { scale: 1, x: "-50%", y: "-50%" } : { scale: 0, x: "-50%", y: "-50%" }}
            transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : (d as number), ease: EASE }}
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

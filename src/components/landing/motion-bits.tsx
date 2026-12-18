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

/* Hero lines: each child rises out of a soft blur, one after another. No opacity
 * fade, so text keeps full contrast from the first frame (axe checks it on load). */
export function HeroStagger({ children, className }: { children: React.ReactNode; className?: string }) {
  const items = React.Children.toArray(children);
  return (
    <div className={className}>
      {items.map((child, i) => (
        <motion.div
          key={i}
          initial={{ y: 28, filter: "blur(12px)" }}
          animate={{ y: 0, filter: "blur(0px)" }}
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

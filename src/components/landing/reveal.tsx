"use client";

import { motion } from "motion/react";

/*
 * Scroll reveal for the public pages (Dec 18 motion round). Content rises 10px
 * and fades in once (motion spec: 280 ms) as it enters the view. MotionConfig (reducedMotion="user")
 * turns the movement off for people who ask for less motion.
 */
import { DURATION, EASE_EDITORIAL, VIEWPORT_ONCE } from "@/lib/motion";

export function Reveal({
  children,
  delay = 0,
  y = 14,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const M = as === "li" ? motion.li : motion.div;
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: DURATION.structural, delay: Math.min(delay, 0.1), ease: EASE_EDITORIAL }}
    >
      {children}
    </M>
  );
}

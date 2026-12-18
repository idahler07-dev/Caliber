import type { Transition, Variants } from "motion/react";

/*
 * Caliber motion tokens (Daler's motion spec, Dec 18): crisp, quiet, fast,
 * earned. No bounce, no ambient loops, no hover zoom, no motion inside timed
 * test questions. Every component takes its timing from here.
 */
export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_EXIT: [number, number, number, number] = [0.4, 0, 1, 1];

export const SPRING_TACTILE: Transition = {
  type: "spring",
  stiffness: 520,
  damping: 38,
  mass: 0.8,
};

export const DURATION = {
  micro: 0.12,
  ui: 0.18,
  structural: 0.26,
  data: 0.5,
} as const;

export const fadeUpSubtle: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.structural, ease: EASE_EDITORIAL },
  },
};

export const listRowMotion: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: EASE_EDITORIAL },
  },
  exit: {
    opacity: 0,
    height: 0,
    marginBottom: 0,
    transition: { duration: 0.18, ease: EASE_EXIT },
  },
};

export const tapMicro = { scale: 0.98 };

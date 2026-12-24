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

/* 150 ms hovers and presses, 220 ms drawers and toggles, 450 ms section
   entrances (balanced: calm, never sluggish; Daler asked for not too fast),
   650 ms data fills. */
export const DURATION = {
  micro: 0.15,
  ui: 0.22,
  structural: 0.45,
  data: 0.65,
} as const;

/* Below-the-fold entrances: start as soon as any part shows, play once. */
export const VIEWPORT_ONCE = { once: true, amount: "some" } as const;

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
  /* Opacity only: the rows below close the gap through layout (transform). */
  exit: {
    opacity: 0,
    transition: { duration: DURATION.micro, ease: EASE_EXIT },
  },
};

export const tapMicro = { scale: 0.985 };

/* The app's own timings, in seconds. src/app/motion.css holds the same numbers. */
export const APP_MOTION = { press: 0.12, move: 0.18, open: 0.24, slide: 0.28 } as const;
export const EASE_APP: [number, number, number, number] = [0.2, 0.8, 0.2, 1];

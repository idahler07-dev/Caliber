"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/*
 * Caliber's logo (Daler, Dec 18: the final mark). Inline SVG only, never a
 * raster. The C is the paper-coloured letter; the orange square is the
 * calibration notch. Geometry and tokens are the brief's own.
 *
 *   CaliberMark: the C alone (icon-only spots: nav, empty states, chat).
 *   CaliberLogo: the C with the lowercase "caliber" wordmark.
 *
 * variant: "tile" (charcoal square behind the C), "bare" (charcoal C on light
 * surfaces, the default), "dark" (paper C for dark backgrounds).
 */

export type LogoVariant = "tile" | "bare" | "dark";

const INK = "#181614";
const PAPER = "#FAF9F6";
const ORANGE = "#EA580C";
const EASE = [0.22, 1, 0.36, 1] as const;

const C_PATH = "M37 13.15A19.5 19.5 0 1 0 50.71 37.5H41.53A11 11 0 1 1 37 22.2V13.15Z";

function Glyph({ variant, animate }: { variant: LogoVariant; animate: boolean }) {
  const reduce = useReducedMotion();
  const move = animate && !reduce;
  const letter = variant === "dark" ? PAPER : INK;
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="block size-full overflow-visible">
      {variant === "tile" ? <rect width="64" height="64" rx="14" fill={INK} /> : null}
      <path d={C_PATH} fill={variant === "tile" ? PAPER : letter} />
      <motion.rect
        x="37"
        y="16.5"
        width="11.5"
        height="11.5"
        fill={ORANGE}
        /* motion's x is a translate, not the SVG attribute: animate the
           offset from the rect's own x, never the absolute position. */
        initial={move ? { x: 4 } : false}
        animate={{ x: 0 }}
        whileHover={move ? { x: 2 } : undefined}
        transition={{ duration: 0.45, ease: EASE }}
      />
    </svg>
  );
}

/** The C alone. `size` sets the square in px; className can still override. */
export function CaliberMark({
  size = 28,
  variant = "bare",
  className,
  animate = false,
}: {
  size?: number;
  variant?: LogoVariant;
  className?: string;
  animate?: boolean;
}) {
  return (
    <span className={cn("inline-block shrink-0", className)} style={{ width: size, height: size }} data-caliber-mark="">
      <Glyph variant={variant} animate={animate} />
    </span>
  );
}

/** The C and the lowercase wordmark. */
export function CaliberLogo({
  size = 28,
  variant = "bare",
  showWordmark = true,
  className,
  animate = true,
}: {
  size?: number;
  variant?: LogoVariant;
  showWordmark?: boolean;
  className?: string;
  animate?: boolean;
}) {
  const word = variant === "dark" ? PAPER : INK;
  return (
    <span
      role={showWordmark ? "img" : undefined}
      aria-label={showWordmark ? "Caliber" : undefined}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      <CaliberMark size={size} variant={variant} animate={animate} />
      {showWordmark ? (
        <span
          aria-hidden="true"
          className="font-sans leading-none font-semibold tracking-[-0.03em] select-none"
          style={{ fontSize: size * 0.78, color: word }}
        >
          caliber
        </span>
      ) : null}
    </span>
  );
}

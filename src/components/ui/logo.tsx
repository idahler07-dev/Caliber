"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/*
 * Caliber logo, Ivy (image-prompts.md, logo): a gauge-shaped C on a 24 grid.
 * Ring outer diameter 22, thickness 5.5, opening 90 degrees facing the upper
 * right, a 1.5 x 2 tick notch at 12 o'clock. One flat colour: --brand, or
 * --on-night on dark bands. Wordmark "Caliber" in Geist 600, -2% tracking,
 * 10 px gap at a 28 px mark.
 *
 *   CaliberMark: the C alone.
 *   CaliberLogo: the C with the wordmark.
 *
 * variant: "bare" (ivy C, default), "dark" (paper C for --night), "tile"
 * (paper C on an ivy rounded square, app icon spots).
 */

export type LogoVariant = "tile" | "bare" | "dark";

/* Ring: centre (12,12), centre-line radius 8.25, from 3 o'clock clockwise to 12 o'clock. */
const RING = "M20.25 12A8.25 8.25 0 1 1 12 3.75";

function Glyph({ variant }: { variant: LogoVariant }) {
  const id = React.useId().replace(/:/g, "");
  const colour = variant === "dark" || variant === "tile" ? "var(--on-night)" : "var(--brand)";
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="block size-full">
      {variant === "tile" ? <rect width="24" height="24" rx="5.4" fill="var(--brand)" /> : null}
      <mask id={`n${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <rect x="11.25" y="0.5" width="1.5" height="2.5" fill="#000" />
      </mask>
      <g transform={variant === "tile" ? "translate(3.6 3.6) scale(0.7)" : undefined}>
        <path d={RING} stroke={colour} strokeWidth="5.5" strokeLinecap="round" mask={`url(#n${id})`} />
      </g>
    </svg>
  );
}

/** The C alone. `size` sets the square in px. */
export function CaliberMark({
  size = 28,
  variant = "bare",
  className,
}: {
  size?: number;
  variant?: LogoVariant;
  className?: string;
  animate?: boolean;
}) {
  return (
    <span className={cn("inline-block shrink-0", className)} style={{ width: size, height: size }} data-caliber-mark="">
      <Glyph variant={variant} />
    </span>
  );
}

/** The C and the wordmark. Mark 28 pairs with 19/24 type; mark 24 with 17/22. */
export function CaliberLogo({
  size = 28,
  variant = "bare",
  showWordmark = true,
  className,
}: {
  size?: number;
  variant?: LogoVariant;
  showWordmark?: boolean;
  className?: string;
  animate?: boolean;
}) {
  const word = variant === "dark" ? "text-on-night" : "text-ink";
  const type = size >= 28 ? "text-[19px] leading-6" : "text-[17px] leading-[22px]";
  return (
    <span
      role={showWordmark ? "img" : undefined}
      aria-label={showWordmark ? "Caliber" : undefined}
      className={cn("inline-flex items-center", size >= 28 ? "gap-2.5" : "gap-2", className)}
    >
      <CaliberMark size={size} variant={variant} />
      {showWordmark ? (
        <span aria-hidden="true" className={cn("font-semibold tracking-[-0.02em] select-none", type, word)}>
          Caliber
        </span>
      ) : null}
    </span>
  );
}

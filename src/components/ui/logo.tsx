"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/*
 * Caliber logo (Daler, Dec 20: keep the Dec 18 mark, recoloured to Ivy). The
 * C with its square calibration notch: the C in --brand (ivy), the notch in
 * --win (brass). Inline SVG only, never a raster. Wordmark "Caliber" in Geist
 * 600, -2% tracking, 10 px gap at a 28 px mark.
 *
 *   CaliberMark: the C alone.
 *   CaliberLogo: the C with the wordmark.
 *
 * variant: "bare" (ivy C, default), "dark" (paper C for --night), "tile"
 * (paper C on an ivy rounded square, app icon spots). The notch is brass in all three.
 */

export type LogoVariant = "tile" | "bare" | "dark";

const C_PATH = "M37 13.15A19.5 19.5 0 1 0 50.71 37.5H41.53A11 11 0 1 1 37 22.2V13.15Z";

function Glyph({ variant }: { variant: LogoVariant }) {
  const letter = variant === "bare" ? "var(--brand)" : "var(--on-night)";
  return (
    <svg viewBox="9.5 9.5 43 43" fill="none" aria-hidden="true" className="block size-full">
      {variant === "tile" ? <rect x="9.5" y="9.5" width="43" height="43" rx="9.7" fill="var(--brand)" /> : null}
      <g transform={variant === "tile" ? "translate(31 31) scale(0.7) translate(-31 -31)" : undefined}>
        <path d={C_PATH} fill={letter} />
        <rect x="37" y="16.5" width="11.5" height="11.5" fill="var(--win)" />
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

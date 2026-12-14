"use client";
/*
 * Cal, the Caliber tutor, from the UI kit: a cyan glass ball with two ink eyes, no cap.
 *
 * Two forms:
 * - <Cal />: the small, interactive Cal (16 to 96px). Blinks every 5s. Props:
 *   look (eyes slide right, on hover of Ask Cal), happy (eyes become smiles and
 *   Cal hops, on a right answer), down (eyes drop and squash, on a wrong answer).
 * - <CalHero />: the large animated Cal (brand/cal-hero.svg, 120 to 180px) for
 *   the landing page, onboarding and empty states. On an 11-second loop it
 *   floats, looks left and right, blinks, smiles, and its eyes melt into the C
 *   and spin (the loader idea), then come back.
 *
 * Extra moods (thinking, wow, focused, oops, love) come from the brand kit and
 * share the same eye positions, for the AI counselor and feedback.
 * Rule: never more than one Cal on a screen.
 */
import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const INK = "#0B1B2B";

export type CalMood = "calm" | "thinking" | "wow" | "focused" | "oops" | "love";

/* Brand-kit moods, rescaled to the 24px Cal (eyes at x 9.45 and 14.55, y 12). */
const MOOD_EYES: Record<Exclude<CalMood, "calm">, React.ReactNode> = {
  thinking: <path d="M9.9 9.6v2.2M15 8.9v3" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />,
  wow: <path d="M9.45 12h0M14.55 12h0" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />,
  focused: (
    <>
      <path d="M9.45 11.4v1.4M14.55 11.4v1.4" stroke={INK} strokeWidth="2.3" strokeLinecap="round" />
      <path d="M8.2 9.8l2.3.35M15.8 9.8l-2.3.35" stroke={INK} strokeWidth=".8" strokeLinecap="round" />
    </>
  ),
  oops: <path d="M8.4 10.4l2 1.6-2 1.6M15.6 10.4l-2 1.6 2 1.6" fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />,
  love: <path d="M9.45 13.7c-2.3-1.4-1.2-3.4 0-2.2 1.2-1.2 2.3.8 0 2.2zM14.55 13.7c-2.3-1.4-1.2-3.4 0-2.2 1.2-1.2 2.3.8 0 2.2z" fill={INK} />,
};

export function Cal({
  look = false,
  happy = false,
  down = false,
  mood = "calm",
  size = 30,
  className,
  title,
}: {
  look?: boolean;
  happy?: boolean;
  down?: boolean;
  mood?: CalMood;
  size?: number;
  className?: string;
  title?: string;
}) {
  const id = "cal" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const calm = mood === "calm";
  return (
    <motion.svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      animate={happy ? { y: [0, -4, 1, 0], scaleY: [1, 0.96, 1.02, 1] } : { y: 0, scaleY: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <defs>
        <radialGradient id={id} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#B9F0FA" />
          <stop offset=".55" stopColor="#22B8DA" />
          <stop offset="1" stopColor="#0787AA" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.5" fill={`url(#${id})`} />
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="rgba(3,73,99,.28)" strokeWidth=".8" />
      <ellipse cx="8.2" cy="6.9" rx="2.6" ry="1.4" transform="rotate(-32 8.2 6.9)" fill="#fff" opacity=".75" />
      {calm ? (
        <>
          <motion.g
            animate={{ x: look ? 1.2 : 0, y: down ? 1.3 : 0, scaleY: down ? 0.8 : 1, opacity: happy ? 0 : 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
          >
            <g className="origin-[12px_12px] animate-[blink_5s_ease-in-out_infinite]">
              <rect x="8.3" y="9.6" width="2.3" height="4.8" rx="1.15" fill={INK} />
              <rect x="13.4" y="9.6" width="2.3" height="4.8" rx="1.15" fill={INK} />
            </g>
          </motion.g>
          <motion.path
            d="M8 12.6q1.45-1.9 2.9 0M13.1 12.6q1.45-1.9 2.9 0"
            fill="none"
            stroke={INK}
            strokeWidth="1.7"
            strokeLinecap="round"
            initial={false}
            animate={{ opacity: happy ? 1 : 0, pathLength: happy ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          />
        </>
      ) : (
        MOOD_EYES[mood]
      )}
    </motion.svg>
  );
}

/* Large animated Cal. Copy brand/cal-hero.svg to public/brand/. */
export function CalHero({ className, title, src = "/brand/cal-hero.svg" }: { className?: string; title?: string; src?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={title ?? ""} aria-hidden={title ? undefined : true} className={cn("size-[132px] select-none", className)} draggable={false} />;
}

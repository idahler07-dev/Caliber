"use client";
/*
 * Cal, the Caliber tutor: a cyan glass ball with two ink eyes. One drawing at
 * every size, lit like the brand hero (soft top-left light, darker rim, a fixed
 * highlight, a ground shadow on large sizes).
 *
 * Gaze is drawn as if the eyes sit on a sphere. Looking right turns both eyes
 * round the ball: they slide right, the far eye foreshortens and narrows, the
 * gap between them closes on the far side, the head tips a few degrees, and the
 * highlight stays put because the light doesn't move. Looking up or down works
 * the same way vertically.
 *
 * Alive (on by default from 40px): breathes, blinks at random, glances around
 * now and then, and with `follow` its eyes follow the pointer. Reduced motion
 * keeps Cal still.
 *
 * Light comes from the top left and stays there. As the eyes turn toward it
 * their shine brightens a little, and turning away dims it; each eye sits in a
 * faint soft shadow on the side away from the light. All of it is kept small.
 *
 * Reactions: `react="right"` hops on a spring, smiles and sparkles;
 * `react="wrong"` wobbles and its eyes droop. Moods from the brand kit
 * (thinking, wow, focused, oops, love) share the same eye positions.
 * Rule: never more than one Cal on a screen.
 */
import * as React from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

const INK = "#0B1B2B";
export type CalMood = "calm" | "thinking" | "wow" | "focused" | "oops" | "love";
export type CalReaction = "right" | "wrong" | null;

const R = 10.5; // ball radius in the 24px box
const SPREAD = 0.27; // half the angle between the eyes (radians): eyes at x 9.2 and 14.8
const MAX_YAW = 0.5;
const MAX_PITCH = 0.34;
const GAZE = { stiffness: 220, damping: 20, mass: 0.6 };

/* Where an eye lands on the ball, and how much it foreshortens, for a head turned by yaw/pitch. */
function project(side: -1 | 1, yaw: number, pitch: number, lift: number) {
  const theta = side * SPREAD + yaw;
  const phi = pitch + lift;
  return {
    x: 12 + R * Math.sin(theta) * Math.cos(phi),
    y: 12 - R * Math.sin(phi),
    sx: Math.max(0.35, Math.cos(theta)),
    sy: Math.max(0.35, Math.cos(phi)),
  };
}

function useEye(side: -1 | 1, yaw: MotionValue<number>, pitch: MotionValue<number>, blink: MotionValue<number>, droop: number) {
  return useTransform(() => {
    const p = project(side, yaw.get(), pitch.get(), droop ? -0.12 : 0.02);
    return `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) scale(${p.sx.toFixed(3)} ${(p.sy * blink.get() * (droop ? 0.78 : 1)).toFixed(3)})`;
  });
}

/* An SVG group whose transform attribute follows a motion value (set directly, no re-render). */
function TrackedG({ t, children }: { t: MotionValue<string>; children: React.ReactNode }) {
  const ref = React.useRef<SVGGElement>(null);
  useMotionValueEvent(t, "change", (v) => ref.current?.setAttribute("transform", v));
  return (
    <g ref={ref} transform={t.get()}>
      {children}
    </g>
  );
}

/* How much an eye faces the light (top left, towards the viewer): 0..1. */
const LIGHT = (() => {
  const v = [-0.45, 0.55, 0.7];
  const n = Math.hypot(...v);
  return v.map((x) => x / n) as [number, number, number];
})();
function useShine(side: -1 | 1, yaw: MotionValue<number>, pitch: MotionValue<number>) {
  return useTransform(() => {
    const theta = side * SPREAD + yaw.get();
    const phi = pitch.get();
    const n = [Math.sin(theta) * Math.cos(phi), Math.sin(phi), Math.cos(theta) * Math.cos(phi)];
    const d = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    return 0.62 + 0.38 * d; // never off, never glaring
  });
}

/* One eye, drawn round its own centre; the shine sits toward the light. */
function EyeGlyph({ mood, side, smile, shine }: { mood: CalMood; side: -1 | 1; smile: boolean; shine: false | MotionValue<number> }) {
  if (smile) return <path d="M-1.3 0.9Q0 -1.9 1.3 0.9" fill="none" stroke={INK} strokeWidth="1.55" strokeLinecap="round" />;
  switch (mood) {
    case "wow":
      return (
        <>
          <circle r="2" fill={INK} />
          {shine && <motion.circle cx="-0.55" cy="-0.6" r="0.5" fill="#fff" style={{ opacity: shine }} />}
        </>
      );
    case "focused":
      return (
        <>
          <rect x="-1.4" y="-1" width="2.8" height="2" rx="1" fill={INK} />
          <path d={side < 0 ? "M-1.3 -2.2l2.3.45" : "M1.3 -2.2l-2.3.45"} stroke={INK} strokeWidth=".8" strokeLinecap="round" />
        </>
      );
    case "oops":
      return <path d={side < 0 ? "M-1 -1.6l2 1.6-2 1.6" : "M1 -1.6l-2 1.6 2 1.6"} fill="none" stroke={INK} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />;
    case "love":
      return <path d="M0 1.7c-2.3-1.4-1.2-3.4 0-2.2 1.2-1.2 2.3.8 0 2.2z" fill={INK} />;
    default:
      return (
        <>
          <rect x="-1.4" y="-2.9" width="2.8" height="5.8" rx="1.4" fill={INK} />
          {shine && <motion.ellipse cx="-0.45" cy="-1.6" rx="0.5" ry="0.72" fill="#fff" style={{ opacity: shine }} />}
        </>
      );
  }
}

export function Cal({
  mood = "calm",
  react = null,
  look,
  follow = false,
  alive,
  size = 30,
  className,
  title,
  /* kept for older call sites */
  happy = false,
  down = false,
}: {
  mood?: CalMood;
  react?: CalReaction;
  look?: { x: number; y: number }; // -1..1 each; overrides idle glances
  follow?: boolean; // eyes follow the pointer
  alive?: boolean; // breathe, blink, glance; default on from 40px
  size?: number;
  className?: string;
  title?: string;
  happy?: boolean;
  down?: boolean;
}) {
  const uid = "cal" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const still = useReducedMotion();
  const live = (alive ?? size >= 40) && !still;
  const reaction: CalReaction = react ?? (happy ? "right" : down ? "wrong" : null);
  const ref = React.useRef<SVGSVGElement>(null);

  // Start where Cal is meant to look, so the first frame is already right.
  const yawT = useMotionValue(look ? look.x * MAX_YAW : mood === "thinking" ? 0.35 : 0);
  const pitchT = useMotionValue(look ? look.y * MAX_PITCH : mood === "thinking" ? 0.3 : reaction === "wrong" ? -0.2 : 0);
  const yaw = useSpring(yawT, GAZE);
  const pitch = useSpring(pitchT, GAZE);
  const blink = useSpring(1, { stiffness: 900, damping: 40 });
  const tilt = useTransform(yaw, (v) => v * 9); // degrees
  const left = useEye(-1, yaw, pitch, blink, reaction === "wrong" ? 1 : 0);
  const right = useEye(1, yaw, pitch, blink, reaction === "wrong" ? 1 : 0);
  const leftShine = useShine(-1, yaw, pitch);
  const rightShine = useShine(1, yaw, pitch);

  // Aim: explicit look > pointer follow > mood default > idle glances.
  React.useEffect(() => {
    if (look) {
      yawT.set(look.x * MAX_YAW);
      pitchT.set(look.y * MAX_PITCH);
      return;
    }
    if (reaction === "wrong") {
      yawT.set(0);
      pitchT.set(-0.2);
      return;
    }
    if (mood === "thinking") {
      yawT.set(0.35);
      pitchT.set(0.3);
      return;
    }
    yawT.set(0);
    pitchT.set(0);
    if (!live) return;
    if (follow) {
      const on = (e: PointerEvent) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const reach = Math.max(240, r.width * 4);
        yawT.set(Math.max(-1, Math.min(1, dx / reach)) * MAX_YAW);
        pitchT.set(Math.max(-1, Math.min(1, -dy / reach)) * MAX_PITCH);
      };
      window.addEventListener("pointermove", on);
      return () => window.removeEventListener("pointermove", on);
    }
    let t = 0;
    const glance = () => {
      const home = Math.random() < 0.45;
      yawT.set(home ? 0 : (Math.random() * 2 - 1) * MAX_YAW * 0.8);
      pitchT.set(home ? 0 : (Math.random() * 2 - 1) * MAX_PITCH * 0.6);
      t = window.setTimeout(glance, 1600 + Math.random() * 2600);
    };
    t = window.setTimeout(glance, 1200);
    return () => clearTimeout(t);
  }, [look?.x, look?.y, follow, live, mood, reaction, yawT, pitchT]);

  // Blinks: every 2.5 to 6 s, sometimes twice.
  React.useEffect(() => {
    if (!live) return;
    let t = 0;
    const shut = (then: () => void) => {
      blink.set(0.08);
      window.setTimeout(() => {
        blink.set(1);
        then();
      }, 110);
    };
    const next = () => {
      t = window.setTimeout(() => shut(() => (Math.random() < 0.2 ? window.setTimeout(() => shut(next), 180) : next())), 2500 + Math.random() * 3500);
    };
    next();
    return () => clearTimeout(t);
  }, [live, blink]);

  const big = size >= 56;
  const shine = size >= 36;
  const smile = reaction === "right";
  const eyeMood: CalMood = reaction === "wrong" ? "calm" : mood;

  return (
    <motion.svg
      ref={ref}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn("shrink-0 overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={uid + "b"} cx="38%" cy="30%" r="78%">
          <stop offset="0" stopColor="#9BE7F6" />
          <stop offset=".35" stopColor="#4FCDE8" />
          <stop offset=".72" stopColor="#1BAFD3" />
          <stop offset="1" stopColor="#0787AA" />
        </radialGradient>
        <radialGradient id={uid + "s"} cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#056A87" stopOpacity=".55" />
          <stop offset="1" stopColor="#056A87" stopOpacity="0" />
        </radialGradient>
        <clipPath id={uid + "c"}>
          <circle cx="12" cy="12" r={R} />
        </clipPath>
      </defs>

      {big && (
        <motion.ellipse
          cx="12"
          cy="23.6"
          rx="6.2"
          ry="0.95"
          fill={INK}
          opacity={0.13}
          animate={smile ? { scaleX: [1, 0.7, 1.05, 1], opacity: [0.13, 0.07, 0.15, 0.13] } : { scaleX: 1, opacity: 0.13 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      )}

      {/* Body: hops on a right answer, wobbles on a wrong one, breathes when alive. */}
      <motion.g
        style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
        animate={
          smile
            ? { y: [0, -3.4, 0.6, 0], scaleX: [1, 0.95, 1.05, 1], scaleY: [1, 1.05, 0.95, 1] }
            : reaction === "wrong"
              ? { x: [0, -1.1, 1, -0.6, 0.3, 0], y: 0, scaleX: 1, scaleY: 1 }
              : live
                ? { y: 0, x: 0, scaleX: [1, 1.012, 1], scaleY: [1, 1.022, 1] }
                : { y: 0, x: 0, scaleX: 1, scaleY: 1 }
        }
        transition={
          smile
            ? { duration: 0.62, times: [0, 0.38, 0.72, 1], ease: "easeOut" }
            : reaction === "wrong"
              ? { duration: 0.5, ease: "easeOut" }
              : live
                ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.2 }
        }
      >
        <motion.g style={{ rotate: tilt, transformBox: "view-box", transformOrigin: "12px 12px" }}>
          <circle cx="12" cy="12" r={R} fill={`url(#${uid}b)`} />
          <g clipPath={`url(#${uid}c)`}>
            <ellipse cx="12" cy="20.4" rx={R} ry="6" fill={`url(#${uid}s)`} />
          </g>
          <circle cx="12" cy="12" r={R} fill="none" stroke="rgba(3,73,99,.3)" strokeWidth=".7" />
        </motion.g>

        {/* Eyes ride the sphere; the light (highlights below) does not. */}
        {([[-1, left, leftShine], [1, right, rightShine]] as const).map(([side, t, sh]) => (
          <TrackedG key={side} t={t}>
            {/* soft shadow on the side away from the light */}
            <g transform="translate(.2 .32)" opacity=".16">
              <EyeGlyph mood={eyeMood} side={side} smile={smile} shine={false} />
            </g>
            <EyeGlyph mood={eyeMood} side={side} smile={smile} shine={shine && sh} />
          </TrackedG>
        ))}

        <ellipse cx="7.6" cy="6.2" rx="2.8" ry="1.5" transform="rotate(-36 7.6 6.2)" fill="#fff" opacity=".4" />
        <ellipse cx="7.2" cy="5.9" rx="1.05" ry=".65" transform="rotate(-38 7.2 5.9)" fill="#fff" opacity=".95" />
        <ellipse cx="20.1" cy="10.2" rx=".55" ry=".3" transform="rotate(62 20.1 10.2)" fill="#fff" opacity=".4" />
      </motion.g>

      {/* Sparkle on a right answer. */}
      {smile && (
        <motion.path
          key="spark"
          d="M21.4 2.2l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45-1.45-.55 1.45-.55z"
          fill="#FFC53D"
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: [0, 1, 0], scale: [0.3, 1.15, 0.8] }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      )}
    </motion.svg>
  );
}

/* Large Cal for the landing page, onboarding and empty states: the same drawing, alive, eyes following the pointer. */
export function CalHero({ className, title, size = 132, follow = true }: { className?: string; title?: string; size?: number; follow?: boolean; src?: string }) {
  return (
    <motion.div
      className={cn("inline-grid place-items-center", className)}
      animate={{ y: [0, -5, 0] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
    >
      <Cal size={size} follow={follow} alive title={title} />
    </motion.div>
  );
}

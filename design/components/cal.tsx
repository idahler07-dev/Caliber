"use client";
/*
 * Cal, the Caliber tutor. One drawing at every size: the original glossy Cal
 * from brand/cal-hero.svg, unchanged (body gradient, bottom shade, top-left
 * crescent of light, bottom rim glow, soft blurred highlight, sharp specular,
 * small glint), with the eyes set inside the glass: the highlights are drawn
 * over the eyes, so the eyes read as part of the ball, not stuck on top.
 *
 * Gaze follows the original's own look-left and look-right poses: the eyes
 * travel round the ball, narrow as they turn away (foreshortening), and tip a
 * few degrees with the head. The light stays where it is. Blinks squash the
 * eyes; a right answer turns them into the original's smile and Cal hops; a
 * wrong answer drops the eyes and Cal wobbles once.
 *
 * Alive (default from 40px): blinks at random and glances now and then; with
 * `follow`, the eyes follow the pointer. Reduced motion keeps Cal still.
 * All movement is written straight into SVG attributes, so the artwork stays
 * vector-sharp at every size. Rule: never more than one Cal on a screen.
 */
import * as React from "react";
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

const EYE = "#0A2742";
export type CalMood = "calm" | "thinking" | "wow" | "focused" | "oops" | "love";
export type CalReaction = "right" | "wrong" | null;

/* The original artwork's geometry (160 box): ball at 80,80 radius 52; eyes at x 65.17 and 94.83. */
const R = 52;
const SPREAD = Math.asin(14.83 / R); // 0.289 rad
const MAX_YAW = 0.42; // a little short of the original look-left pose (eye from x 65 to 43), which clipped under the rim light
const MAX_PITCH = 0.28; // the original look-up and look-down poses, slightly gentler
const EYE_W = 12.36;
const EYE_HALF = 6; // half the straight part; the round caps add EYE_W / 2 each end
const GAZE = { stiffness: 170, damping: 22, mass: 0.8 };

function eyeAt(side: -1 | 1, yaw: number, pitch: number) {
  const theta = side * SPREAD + yaw;
  return {
    x: 80 + R * Math.sin(theta) * Math.cos(pitch),
    y: 80 - R * Math.sin(pitch),
    sx: Math.cos(theta) / Math.cos(SPREAD), // 1 when looking ahead
    sy: Math.cos(pitch),
  };
}

/* A group whose transform attribute follows a motion value: no re-render, no CSS transform, stays sharp. */
function TrackedG({ t, children, ...rest }: { t: MotionValue<string>; children: React.ReactNode } & React.SVGProps<SVGGElement>) {
  const ref = React.useRef<SVGGElement>(null);
  useMotionValueEvent(t, "change", (v) => ref.current?.setAttribute("transform", v));
  return (
    <g ref={ref} transform={t.get()} {...rest}>
      {children}
    </g>
  );
}

/* One eye, drawn round its own centre in the 160 box. Calm eyes are the original's pills (round-capped strokes). */
function Eye({ mood, side, smile }: { mood: CalMood; side: -1 | 1; smile: boolean }) {
  if (smile) return <path d="M-9 5C-8-1-5.5-4.5 0-4.5S8-1 9 5" fill="none" stroke={EYE} strokeWidth="8" strokeLinecap="round" />;
  switch (mood) {
    case "wow":
      return <circle r="9" fill={EYE} />;
    case "focused":
      return (
        <>
          <path d="M0-3.5v7" stroke={EYE} strokeWidth={EYE_W} strokeLinecap="round" />
          <path d={side < 0 ? "M-8-15l13 2.4" : "M8-15l-13 2.4"} stroke={EYE} strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "oops":
      return <path d={side < 0 ? "M-5.5-8L5.5 0-5.5 8" : "M5.5-8L-5.5 0 5.5 8"} fill="none" stroke={EYE} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />;
    case "love":
      return <path d="M0 9c-11.5-7-6-17 0-11 6-6 11.5 4 0 11z" fill={EYE} />;
    default:
      return <path d={`M0 ${EYE_HALF}V${-EYE_HALF}`} stroke={EYE} strokeWidth={EYE_W} strokeLinecap="round" />;
  }
}

export function Cal({
  mood = "calm",
  react = null,
  look,
  follow = false,
  alive,
  size = 30,
  shadow,
  className,
  title,
  /* older call sites */
  happy = false,
  down = false,
}: {
  mood?: CalMood;
  react?: CalReaction;
  look?: { x: number; y: number }; // -1..1 each (right, up); overrides idle glances
  follow?: boolean;
  alive?: boolean;
  size?: number;
  shadow?: boolean; // ground shadow; default from 56px
  className?: string;
  title?: string;
  happy?: boolean;
  down?: boolean;
}) {
  const uid = "cal" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const still = useReducedMotion();
  const live = (alive ?? size >= 40) && !still;
  const reaction: CalReaction = react ?? (happy ? "right" : down ? "wrong" : null);
  const ground = shadow ?? size >= 56;
  const ref = React.useRef<SVGSVGElement>(null);

  const aim = (): [number, number] =>
    look ? [look.x * MAX_YAW, look.y * MAX_PITCH] : reaction === "wrong" ? [0, -0.22] : mood === "thinking" ? [0.3, 0.24] : [0, 0];
  const [y0, p0] = aim();
  const yawT = useMotionValue(y0);
  const pitchT = useMotionValue(p0);
  const yaw = useSpring(yawT, GAZE);
  const pitch = useSpring(pitchT, GAZE);
  const blink = useSpring(1, { stiffness: 1000, damping: 45 });
  const lift = useMotionValue(0); // hop, in 160-box units
  const sway = useMotionValue(0); // wobble
  const squash = useMotionValue(1);

  const eyeT = (side: -1 | 1) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(() => {
      const e = eyeAt(side, yaw.get(), pitch.get());
      const droop = reaction === "wrong" ? 0.82 : 1;
      return `translate(${e.x.toFixed(2)} ${e.y.toFixed(2)}) scale(${e.sx.toFixed(3)} ${(e.sy * blink.get() * droop).toFixed(3)})`;
    });
  const left = eyeT(-1);
  const right = eyeT(1);
  // The eyes tip a little with the head, round the ball's centre.
  const tip = useTransform(() => `rotate(${(yaw.get() * 6).toFixed(2)} 80 80)`);
  // Hop and wobble move the whole ball from its base; squash keeps the base on the ground.
  const body = useTransform(
    () => `translate(${sway.get().toFixed(2)} ${(-lift.get()).toFixed(2)}) translate(80 132) scale(${(2 - squash.get()).toFixed(3)} ${squash.get().toFixed(3)}) translate(-80 -132)`,
  );

  React.useEffect(() => {
    const [y, p] = aim();
    yawT.set(y);
    pitchT.set(p);
    if (look || reaction || mood === "thinking" || !live) return;
    if (follow) {
      const on = (e: PointerEvent) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const reach = Math.max(260, r.width * 4);
        const dx = (e.clientX - (r.left + r.width / 2)) / reach;
        const dy = (e.clientY - (r.top + r.height / 2)) / reach;
        yawT.set(Math.max(-1, Math.min(1, dx)) * MAX_YAW);
        pitchT.set(Math.max(-1, Math.min(1, -dy)) * MAX_PITCH);
      };
      window.addEventListener("pointermove", on);
      return () => window.removeEventListener("pointermove", on);
    }
    let t = 0;
    const glance = () => {
      const home = Math.random() < 0.5;
      yawT.set(home ? 0 : (Math.random() * 2 - 1) * MAX_YAW * 0.7);
      pitchT.set(home ? 0 : (Math.random() * 2 - 1) * MAX_PITCH * 0.5);
      t = window.setTimeout(glance, 1800 + Math.random() * 2800);
    };
    t = window.setTimeout(glance, 1400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look?.x, look?.y, follow, live, mood, reaction]);

  // Random blinks, sometimes a double blink.
  React.useEffect(() => {
    if (!live) return;
    let t = 0;
    const shut = (then: () => void) => {
      blink.set(0.08);
      t = window.setTimeout(() => {
        blink.set(1);
        then();
      }, 120);
    };
    const next = () => {
      t = window.setTimeout(() => shut(() => (Math.random() < 0.2 ? (t = window.setTimeout(() => shut(next), 160)) : next())), 2600 + Math.random() * 3400);
    };
    next();
    return () => clearTimeout(t);
  }, [live, blink]);

  // Reactions.
  React.useEffect(() => {
    if (still || !reaction) return;
    if (reaction === "right") {
      const a = animate(squash, [1, 0.94, 1.05, 0.98, 1], { duration: 0.7, times: [0, 0.15, 0.45, 0.75, 1] });
      const b = animate(lift, [0, 0, 11, 0, 2.6, 0], { duration: 0.85, times: [0, 0.12, 0.42, 0.68, 0.84, 1], ease: "easeOut" });
      return () => (a.stop(), b.stop());
    }
    const c = animate(sway, [0, -4, 3.5, -2, 1, 0], { duration: 0.55, ease: "easeOut" });
    return () => c.stop();
  }, [reaction, still, squash, lift, sway]);

  const smile = reaction === "right";
  const eyeMood: CalMood = reaction === "wrong" ? "calm" : mood;
  const view = ground ? "14 14 132 140" : "25 25 110 110";
  const h = ground ? Math.round((size * 140) / 132) : size;
  const id = (k: string) => uid + k;

  return (
    <svg
      ref={ref}
      viewBox={view}
      width={size}
      height={h}
      className={cn("shrink-0 overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={id("b")} cx="38%" cy="32%" r="78%">
          <stop offset="0" stopColor="#9BE7F6" />
          <stop offset=".35" stopColor="#4FCDE8" />
          <stop offset=".72" stopColor="#1BAFD3" />
          <stop offset="1" stopColor="#0787AA" />
        </radialGradient>
        <radialGradient id={id("a")} cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#056A87" stopOpacity=".55" />
          <stop offset="1" stopColor="#056A87" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("g")}>
          <stop offset="0" stopColor="#0A2742" stopOpacity=".22" />
          <stop offset="1" stopColor="#0A2742" stopOpacity="0" />
        </radialGradient>
        <filter id={id("f5")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={id("f07")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation=".7" />
        </filter>
        <clipPath id={id("c")}>
          <circle cx="80" cy="80" r={R} />
        </clipPath>
        <mask id={id("m1")} maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160">
          <circle cx="80" cy="80" r="46.5" fill="#fff" />
          <circle cx="86" cy="87" r="45" fill="#000" />
        </mask>
        <mask id={id("m2")} maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160">
          <circle cx="80" cy="80" r="50.5" fill="#fff" />
          <circle cx="78" cy="73" r="48" fill="#000" />
        </mask>
        <linearGradient id={id("l1")} x1="38" y1="34" x2="92" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".32" stopColor="#fff" stopOpacity=".75" />
          <stop offset=".62" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("l2")} x1="0" y1="132" x2="0" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#E6FFFA" stopOpacity=".95" />
          <stop offset="1" stopColor="#E6FFFA" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("sp")}>
          <stop offset="0" stopColor="#fff" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {ground && <ellipse cx="80" cy="141" rx="36" ry="6.5" fill={`url(#${id("g")})`} />}

      <TrackedG t={body}>
        {/* the ball */}
        <circle cx="80" cy="80" r={R} fill={`url(#${id("b")})`} />
        <g clipPath={`url(#${id("c")})`}>
          <ellipse cx="80" cy="128" rx="60" ry="34" fill={`url(#${id("a")})`} />
        </g>

        {/* eyes, inside the glass */}
        <TrackedG t={tip}>
          <TrackedG t={left}>
            <Eye mood={eyeMood} side={-1} smile={smile} />
          </TrackedG>
          <TrackedG t={right}>
            <Eye mood={eyeMood} side={1} smile={smile} />
          </TrackedG>
        </TrackedG>

        {/* the glass: light stays put while the eyes move under it */}
        <ellipse cx="64" cy="54" rx="20" ry="13" transform="rotate(-34 64 54)" fill="#fff" opacity=".22" filter={`url(#${id("f5")})`} />
        <g filter={`url(#${id("f07")})`}>
          <rect width="160" height="160" fill={`url(#${id("l1")})`} mask={`url(#${id("m1")})`} />
        </g>
        <rect width="160" height="160" fill={`url(#${id("l2")})`} mask={`url(#${id("m2")})`} />
        <ellipse cx="59" cy="47" rx="9" ry="6" transform="rotate(-38 59 47)" fill={`url(#${id("sp")})`} />
        <ellipse cx="58.6" cy="46.6" rx="3.6" ry="2.3" transform="rotate(-38 58.6 46.6)" fill="#fff" />
        <ellipse cx="107" cy="58" rx="4" ry="2.2" transform="rotate(48 107 58)" fill="#fff" opacity=".45" filter={`url(#${id("f07")})`} />
      </TrackedG>

      {smile && !still && (
        <path d="M132 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFC53D">
          <animate attributeName="opacity" values="0;1;0" dur=".9s" fill="freeze" />
        </path>
      )}
    </svg>
  );
}

/* Large Cal for the landing page, onboarding and empty states: the same Cal, floating gently, eyes following the pointer. */
export function CalHero({ className, title, size = 132, follow = true }: { className?: string; title?: string; size?: number; follow?: boolean; src?: string }) {
  const still = useReducedMotion();
  const y = useMotionValue(0);
  React.useEffect(() => {
    if (still) return;
    const a = animate(y, [0, -3, 0], { duration: 2.25, repeat: Infinity, ease: "easeInOut" });
    return () => a.stop();
  }, [still, y]);
  const ref = React.useRef<HTMLDivElement>(null);
  useMotionValueEvent(y, "change", (v) => ref.current && (ref.current.style.transform = `translateY(${v.toFixed(2)}px)`));
  return (
    <div ref={ref} className={cn("inline-grid place-items-center", className)}>
      <Cal size={size} follow={follow} alive shadow title={title} />
    </div>
  );
}

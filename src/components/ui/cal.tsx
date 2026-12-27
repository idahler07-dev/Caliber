"use client";
/*
 * Cal, the Caliber tutor. One drawing at every size. Since Dec 15 the default
 * finish is soft (see CalFinish below); the original glossy glass from
 * brand/cal-hero.svg is kept as the "glass" finish. The eyes sit inside the
 * ball, so any light is drawn over them and they read as part of it.
 *
 * Turning: the two eyes are one rigid face fixed to the ball. A single
 * transform moves the whole face round the sphere, foreshortens both eyes by
 * the same angle, and tips the face a few degrees, so the eyes never slide
 * against each other. The glass and its light stay where they are.
 *
 * Alive (default from 40px): calm. It blinks every few seconds and now and
 * then glances a little to one side, then back. With `follow`, the face turns
 * gently toward the pointer. Reduced motion keeps Cal still.
 * All movement is written straight into SVG attributes, so the artwork stays
 * vector-sharp at every size. Rule: never more than one Cal on a screen.
 */
import * as React from "react";
import { useReducedMotion } from "./use-reduced-motion";
import { animate, motion, useMotionValue, useMotionValueEvent, useSpring, useTransform, type MotionValue, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

const EYE = "#2B1203";
export type CalMood = "calm" | "thinking" | "wow" | "focused" | "oops" | "love" | "happy" | "giggle" | "content" | "wink" | "excited" | "sad" | "sleepy" | "wave";
export type CalReaction = "right" | "wrong" | "dizzy" | null;

/*
 * Cal's finish (plan update, Dec 15: "why does it look cheap"). Same shape, colour, eyes and moves;
 * only the light on the ball changes.
 * - soft (default, Dec 15 "he is too plain, but don't make it cheap"): a soft-touch toy, matte like
 *   vinyl. Three tangerine tones for a real sphere, a broad diffuse sheen (no hot spot, no glint), a
 *   gentle darkening toward the edge, and a faint light bounced up from the floor on the lower
 *   right. Depth comes from shading, not shine.
 * - satin: two tangerine tones in a soft gradient, one soft highlight, no glint, no rim glow.
 * - flat: a drawn, flat character: one tangerine with a darker crescent of shade, no shine at all.
 * - glass: the original shiny glass (sharp glint, rim glow), kept to compare.
 * Switch every Cal at once with setCalFinish(), or one Cal with its `finish` prop.
 */
export type CalFinish = "soft" | "satin" | "flat" | "glass";
let FINISH: CalFinish = "soft";
const finishSubs = new Set<() => void>();
export function setCalFinish(f: CalFinish) {
  FINISH = f;
  finishSubs.forEach((fn) => fn());
}
export function useCalFinish(): CalFinish {
  return React.useSyncExternalStore(
    (fn) => (finishSubs.add(fn), () => void finishSubs.delete(fn)),
    () => FINISH,
    () => FINISH,
  );
}

/* The original artwork's geometry (160 box): ball at 80,80 radius 52; eyes at x 65.17 and 94.83. */
const R = 52;
const SPREAD = Math.asin(14.83 / R); // 0.289 rad
const MAX_YAW = 0.38; // about 24 degrees: a clear turn, the far eye still well inside the ball
const MAX_PITCH = 0.26; // about 17 degrees
const EYE_W = 12.36;
const EYE_HALF = 6; // half the straight part; the round caps add EYE_W / 2 each end
const GAZE = { stiffness: 130, damping: 19, mass: 1 }; // unhurried head turns

/*
 * The face is painted on the ball, so each eye sits at a real point on the
 * sphere. Turning moves both eyes round the ball together (one piece), and
 * each eye is foreshortened by its own angle: the eye nearer the edge narrows,
 * the one nearer the middle widens a touch; looking up or down flattens both
 * and lifts or drops them along the curve, and leans them on a combined turn.
 */
const COS_S = Math.cos(SPREAD);
function eyeTransform(yaw: number, pitch: number, side: -1 | 1) {
  const th = yaw + side * SPREAD;
  const x = 80 + R * Math.sin(th) * Math.cos(pitch);
  const y = 80 - R * Math.sin(pitch);
  const lean = -Math.atan(Math.sin(th) * Math.tan(pitch)) * (180 / Math.PI);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${lean.toFixed(2)}) scale(${Math.pow(Math.cos(th) / COS_S, 0.8).toFixed(4)} ${Math.pow(Math.cos(pitch), 0.85).toFixed(4)})`;
}
/*
 * The ink takes the ball's light: lit from the top-left like the ball's
 * gradient, darker as the eye nears the rim. So an eye turning to the edge
 * darkens with the body instead of floating on top of it.
 */
const LIGHT = (() => {
  const v = [-0.42, 0.52, 0.74];
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
})();
const LIT: [number, number, number] = [0x2f, 0x62, 0x8c];
const DARK: [number, number, number] = [0x0a, 0x27, 0x42];
const RIM: [number, number, number] = [0x03, 0x14, 0x24];
function eyeInk(yaw: number, pitch: number, side: -1 | 1) {
  const th = yaw + side * SPREAD;
  const nx = Math.sin(th) * Math.cos(pitch), ny = Math.sin(pitch), nz = Math.cos(th) * Math.cos(pitch);
  const lit = Math.max(0, nx * LIGHT[0]! + ny * LIGHT[1]! + nz * LIGHT[2]!);
  const k = Math.max(0, lit - 0.55) * 0.5; // only the lit side lifts, and only a little
  const rim = Math.max(0, 0.93 - nz) * 1.6; // past about 21 degrees the ink starts to darken
  const c = DARK.map((d, i) => d + (LIT[i]! - d) * k).map((d, i) => d + (RIM[i]! - d) * Math.min(1, rim));
  return `rgb(${c.map((x) => Math.round(x)).join(",")})`;
}
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

/* A group whose transform attribute follows a motion value: no re-render, no CSS transform, stays sharp. */
function TrackedG({ t, colorFrom, children, ...rest }: { t: MotionValue<string>; colorFrom?: MotionValue<string>; children: React.ReactNode } & React.SVGProps<SVGGElement>) {
  const ref = React.useRef<SVGGElement>(null);
  const none = useMotionValue("");
  useMotionValueEvent(t, "change", (v) => ref.current?.setAttribute("transform", v));
  useMotionValueEvent(colorFrom ?? none, "change", (v) => ref.current?.setAttribute("color", v));
  return (
    <g ref={ref} transform={t.get()} {...rest}>
      {children}
    </g>
  );
}

/*
 * One eye, drawn round its own centre in the 160 box. Calm eyes are the
 * original's pills (round-capped strokes). Expressions change the shape and
 * add lids, brows or blush. Only the soft finish adds a small catchlight to open
 * eyes, since it has no glint of its own; satin, flat and glass put no white dot on the eye (the
 * glass does the shine). Shapes are bold so they read at 24px too.
 */
type Look = CalMood | "worried" | "smile" | "dizzy";
const PILL = `M0 ${EYE_HALF}V${-EYE_HALF}`;
const ink = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
function Eye({ look, side, still }: { look: Look; side: -1 | 1; still?: boolean }) {
  switch (look) {
    case "smile":
    case "happy":
    case "wave":
      // happy arcs: the eye pushed up by a smile
      return <path d="M-8.5 4.5C-7.6-1.6-4.6-4.8 0-4.8S7.6-1.6 8.5 4.5" {...ink} strokeWidth="7.5" />;
    case "content":
    case "sleepy":
      // relaxed, gently closed: arcs that hang down
      return <path d="M-8-1.5C-6.5 3.8-3.4 5.6 0 5.6S6.5 3.8 8-1.5" {...ink} strokeWidth="6.5" />;
    case "giggle":
      // squeezed shut with delight: > <
      return <path d={side < 0 ? "M-5-7L5.5 0-5 7" : "M5-7L-5.5 0 5 7"} {...ink} strokeWidth="6.5" />;
    case "wink":
      return side < 0 ? <path d={PILL} {...ink} strokeWidth={EYE_W} /> : <path d="M-8 2.5C-6-2.2-3.2-3.8 0-3.8S6-2.2 8 2.5" {...ink} strokeWidth="6.5" />;
    case "worried":
      // bold, no brows: a lid slants down toward the outer corner, so the inner corners rise
      return <path d="M-7.2-4L7.2-9.4V4.4A7.2 7.2 0 0 1-7.2 4.4Z" fill="currentColor" transform={side < 0 ? undefined : "scale(-1 1)"} />;
    case "wow":
      // surprise: big round eyes, raised
      return <ellipse cy="-1.5" rx="9.2" ry="10.8" fill="currentColor" />;
    case "excited":
      // eager: taller, bolder pills, lifted
      return <path d="M0 5V-8.5" {...ink} strokeWidth={EYE_W * 1.1} />;
    case "sad":
      // low and heavy-lidded: the lid slants down to the outer corner, the eyes sit lower
      return <path d="M-7.2 0.2L7.2-3.4V4.2A7.2 7.2 0 0 1-7.2 4.2Z" fill="currentColor" transform={side < 0 ? "translate(0 3) scale(1.15)" : "translate(0 3) scale(-1.15 1.15)"} />;
    case "focused":
      // determined: a flat lid lowered over the top of each eye, no brows
      return <path d="M-7-3.6H7V3.6A7 7 0 0 1-7 3.6Z" fill="currentColor" />;
    case "oops":
      // a wince: both eyes squeezed into bold, slightly tilted bars
      return <path d={side < 0 ? "M-7-1.6L7 1.6" : "M7-1.6L-7 1.6"} {...ink} strokeWidth="6.5" />;
    case "love":
      return <path d="M0 9.5c-12-7.2-6.4-17.8 0-11.6 6.4-6.2 12 4.4 0 11.6z" fill="currentColor" />;
    case "dizzy":
      // spiral eyes that turn slowly (still for reduced motion)
      return (
        <g>
          <path d="M0 0m-2.2 0a2.2 2.2 0 1 1 4.4 0a4.6 4.6 0 1 1-9.2 0a7 7 0 1 1 14 0a9.2 9.2 0 1 1-18.4 0" {...ink} strokeWidth="3" />
          {!still && <animateTransform attributeName="transform" type="rotate" from={side < 0 ? "0" : "360"} to={side < 0 ? "360" : "0"} dur="1.1s" repeatCount="indefinite" />}
        </g>
      );
    case "thinking":
      // one eye narrowed under a lid, the other open
      return side < 0 ? (
        <path d="M-7-3H7V2.6A7 7 0 0 1-7 2.6Z" fill="currentColor" />
      ) : (
        <path d={PILL} {...ink} strokeWidth={EYE_W} />
      );
    default:
      return <path d={PILL} {...ink} strokeWidth={EYE_W} />;
  }
}

const OPEN: Look[] = ["calm", "wow", "focused", "worried", "thinking", "excited"];

/*
 * Cal's loader. The eyes slide together and melt into one dot (from the
 * original logo animation), the dot rises to the top of the face and grows
 * into an arc that stretches and shrinks as it travels round the inside of
 * the ball (the motion of an indeterminate progress ring: the head runs ahead,
 * the tail catches up). Same ink and thickness as the logo's C. When loading
 * ends, the arc shrinks back to a dot at the top, drops to the middle and
 * splits into the eyes.
 */
/* a vertical pill from y0 to y1 at x, written as two curves so it can morph into the other shapes */
const pill = (x: number, y0: number, y1: number) => {
  const m = (y0 + y1) / 2, a = y0 + (m - y0) / 3, b = y0 + ((m - y0) * 2) / 3;
  const c = m + (y1 - m) / 3, d = m + ((y1 - m) * 2) / 3;
  return `M${x} ${y0}C${x} ${a.toFixed(2)} ${x} ${b.toFixed(2)} ${x} ${m}C${x} ${c.toFixed(2)} ${x} ${d.toFixed(2)} ${x} ${y1}`;
};
const M_TOP = [pill(65.17, 86, 74), pill(63.6, 85, 75), pill(72, 85, 75), "M77.8 80C77.8 78.78 78.78 77.8 80 77.8C81.22 77.8 82.2 78.78 82.2 80"];
const M_BOT = [pill(94.83, 86, 74), pill(96.4, 85, 75), pill(88, 85, 75), "M77.8 80C77.8 81.22 78.78 82.2 80 82.2C81.22 82.2 82.2 81.22 82.2 80"];
const M_W = [12.36, 13.4, 14, 17];
const M_TIMES = [0, 0.25, 0.6, 1];
const RING = 33; // ring radius in the 160 box, inside the 52 ball
const ARC_W = 14;
const DOT_TOP = 80 - RING;
const CIRC = 2 * Math.PI * RING; // dash lengths in real units (pathLength is not drawn the same everywhere)

function Loader({ still, closing, onClosed }: { still: boolean; closing: boolean; onClosed: () => void }) {
  const [stage, setStage] = React.useState<"melt" | "dot" | "arc">(still ? "arc" : "melt");
  const dotY = useMotionValue(80);
  const dotX = useMotionValue(80);
  const dotR = useMotionValue(10.7); // the melted dot's size, shrinking to the arc's thickness
  const len = useMotionValue(still ? 26 : 0.4); // dash length, percent of the ring
  const off = useMotionValue(0); // dash offset, percent
  const rot = useMotionValue(0); // degrees
  const ring = useTransform(() => `rotate(${(rot.get() - 90).toFixed(2)} 80 80)`);
  const dash = useTransform(() => `${(len.get() * CIRC / 100).toFixed(2)} ${((100 - len.get()) * CIRC / 100).toFixed(2)}`); // one dash per turn, never two
  const dashOff = useTransform(() => ((off.get() * CIRC) / 100).toFixed(2));
  const arcRef = React.useRef<SVGCircleElement>(null);
  useMotionValueEvent(dash, "change", (v) => arcRef.current?.setAttribute("stroke-dasharray", v));
  useMotionValueEvent(dashOff, "change", (v) => arcRef.current?.setAttribute("stroke-dashoffset", v));
  const dotRef = React.useRef<SVGCircleElement>(null);
  useMotionValueEvent(dotY, "change", (v) => dotRef.current?.setAttribute("cy", v.toFixed(2)));
  useMotionValueEvent(dotX, "change", (v) => dotRef.current?.setAttribute("cx", v.toFixed(2)));
  useMotionValueEvent(dotR, "change", (v) => dotRef.current?.setAttribute("r", v.toFixed(2)));

  React.useEffect(() => {
    if (still) return;
    let live = true;
    const stops: { stop: () => void }[] = [];
    const go = (mv: MotionValue<number>, to: number | number[], o: object) =>
      new Promise<void>((res) => stops.push(animate(mv, to as number, { ...o, onComplete: () => res() } as never)));
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      if (!closing) {
        await wait(560); // the eyes melt (paths below)
        if (!live) return;
        setStage("dot");
        // the dot rises to the top of the face, slimming to the arc's thickness, with a small overshoot
        void go(dotR, ARC_W / 2, { duration: 0.26, ease: "easeOut" });
        await go(dotY, DOT_TOP, { duration: 0.24, ease: [0.3, 1.35, 0.5, 1] });
        if (!live) return;
        setStage("arc");
        stops.push(animate(rot, [0, 360], { duration: 2.1, ease: "linear", repeat: Infinity }));
        stops.push(animate(len, [0.4, 62, 0.4], { duration: 1.35, times: [0, 0.5, 1], ease: [[0.4, 0, 0.2, 1], [0.4, 0, 0.2, 1]] as never, repeat: Infinity }));
        stops.push(animate(off, [0, -12, -100], { duration: 1.35, times: [0, 0.5, 1], ease: [[0.4, 0, 0.2, 1], [0.4, 0, 0.2, 1]] as never, repeat: Infinity }));
      } else {
        rot.stop(); len.stop(); off.stop();
        // shrink to a dot where the head is, then carry it round to the top
        await go(len, 0.4, { duration: 0.24, ease: "easeOut" });
        // then the dot glides straight back to the middle from wherever it is and grows
        const head = ((rot.get() - off.get() * 3.6) * Math.PI) / 180;
        dotX.set(80 + RING * Math.sin(head));
        dotY.set(80 - RING * Math.cos(head));
        dotR.set(ARC_W / 2);
        setStage("dot");
        void go(dotR, 10.7, { duration: 0.3 });
        void go(dotX, 80, { duration: 0.3, ease: [0.4, 0, 0.2, 1] });
        await go(dotY, 80, { duration: 0.3, ease: [0.4, 0, 0.2, 1] });
        if (!live) return;
        setStage("melt");
        await wait(560); // the dot splits back into the eyes
        if (live) onClosed(); // only now does the face take over: never two sets of eyes
      }
    })();
    return () => {
      live = false;
      stops.forEach((s) => s.stop());
    };
  }, [still, closing, dotY, len, off, rot, dotR, dotX, onClosed]);

  const rev = <T,>(a: readonly T[]) => [...a].reverse();
  const morph: Transition = still
    ? { duration: 0 }
    : closing
      ? { duration: 0.5, times: M_TIMES, ease: ["easeOut", "easeInOut", [0.3, 0, 0.2, 1]] }
      : { duration: 0.55, times: M_TIMES, ease: ["easeOut", [0.5, 0, 0.2, 1], "easeIn"] };
  return (
    <g fill="none" stroke={EYE} strokeLinecap="round" strokeLinejoin="round">
      {stage === "melt" && (
        <>
          <motion.path initial={{ d: closing ? M_TOP[3] : M_TOP[0], strokeWidth: closing ? M_W[3] : M_W[0] }} animate={{ d: closing ? rev(M_TOP) : M_TOP, strokeWidth: closing ? rev(M_W) : M_W }} transition={morph} />
          <motion.path initial={{ d: closing ? M_BOT[3] : M_BOT[0], strokeWidth: closing ? M_W[3] : M_W[0] }} animate={{ d: closing ? rev(M_BOT) : M_BOT, strokeWidth: closing ? rev(M_W) : M_W }} transition={morph} />
        </>
      )}
      {stage === "dot" && <circle ref={dotRef} cx={dotX.get()} cy={dotY.get()} r={dotR.get()} fill={EYE} stroke="none" />}
      {stage === "arc" && (
        <TrackedG t={ring}>
          <circle ref={arcRef} cx="80" cy="80" r={RING} strokeWidth={ARC_W} strokeDasharray={dash.get()} strokeDashoffset={dashOff.get()} />
        </TrackedG>
      )}
    </g>
  );
}

export function Cal({
  mood = "calm",
  react = null,
  look,
  follow = false,
  alive,
  size = 30,
  shadow,
  loading = false,
  roll,
  turn,
  dizzy,
  eyeSize,
  bounce,
  className,
  title,
  finish: finishProp,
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
  loading?: boolean; // Cal's loader: the eyes melt into the C and spin
  roll?: MotionValue<number>; // degrees the face has turned while rolling
  turn?: { yaw: MotionValue<number>; pitch: MotionValue<number> }; // extra head turn from a move (radians)
  dizzy?: MotionValue<number>; // 0..1: blends the eyes into turning spirals
  eyeSize?: { s: MotionValue<number>; y: MotionValue<number> }; // eye scale and extra squash from a move
  bounce?: MotionValue<number>; // the light bounced up from the ground onto his underside; off when he is behind a card
  className?: string;
  title?: string;
  finish?: CalFinish; // defaults to the kit-wide finish (soft)
  happy?: boolean;
  down?: boolean;
}) {
  const globalFinish = useCalFinish();
  const finish = finishProp ?? globalFinish;
  const glass = finish === "glass";
  const soft = finish === "soft";
  const uid = "cal" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const still = useReducedMotion();
  const live = (alive ?? size >= 40) && !still;
  const reaction: CalReaction = react ?? (happy ? "right" : down ? "wrong" : null);
  const ground = shadow ?? size >= 56;
  const ref = React.useRef<SVGSVGElement>(null);

  // when loading ends, the loader plays backwards before the face comes back;
  // decided during render so the loader never unmounts for a frame
  const [closing, setClosing] = React.useState(false);
  const finishClosing = React.useCallback(() => setClosing(false), []);
  const [wasLoading, setWasLoading] = React.useState(loading);
  if (loading !== wasLoading) {
    setWasLoading(loading);
    setClosing(!loading);
  }
  React.useEffect(() => {
    if (closing && still) setClosing(false);
  }, [closing, still]);

  const aim = (): [number, number] =>
    look ? [look.x * MAX_YAW, look.y * MAX_PITCH] : reaction === "wrong" ? [0, -0.16] : mood === "thinking" ? [0.24, 0.18] : [0, 0];
  const [y0, p0] = aim();
  const yawT = useMotionValue(y0);
  const pitchT = useMotionValue(p0);
  const yaw = useSpring(yawT, GAZE);
  const pitch = useSpring(pitchT, GAZE);
  const blink = useMotionValue(1);
  const eyesNow = React.useRef<Look>("calm"); // closed or arc eyes don't blink
  const lift = useMotionValue(0); // hop, in 160-box units
  const sway = useMotionValue(0); // wobble
  const squash = useMotionValue(1);

  const dzLocal = useMotionValue(0);
  const dz = dizzy ?? dzLocal;
  // the eyes don't cross-fade (two shapes at half strength look muddy): the
  // calm eye closes like a blink, then the spiral grows out of its middle
  const calmScale = useTransform(dz, (v) => `scale(1 ${Math.max(0, 1 - v * 2).toFixed(3)})`);
  const spiralScale = useTransform(dz, (v) => `scale(${Math.max(0, v * 2 - 1).toFixed(3)}) rotate(${((1 - v) * -140).toFixed(1)})`);
  const yawAll = () => clamp(yaw.get() + (turn?.yaw.get() ?? 0), 0.46);
  const pitchAll = () => clamp(pitch.get() + (turn?.pitch.get() ?? 0), 0.4);
  const face = useTransform(() => `rotate(${((roll?.get() ?? 0) + yawAll() * (180 / Math.PI) * 0.15).toFixed(2)} 80 80)`);
  const eyeL = useTransform(() => eyeTransform(yawAll(), pitchAll(), -1));
  const eyeR = useTransform(() => eyeTransform(yawAll(), pitchAll(), 1));
  const inkL = useTransform(() => eyeInk(yawAll(), pitchAll(), -1));
  const inkR = useTransform(() => eyeInk(yawAll(), pitchAll(), 1));
  const lids = useTransform(() => {
    const k = Math.min(1.12, Math.max(0.85, eyeSize?.s.get() ?? 1)); // capped: moves never stack into oversized eyes
    return `scale(${k.toFixed(3)} ${(k * (eyeSize?.y.get() ?? 1) * blink.get()).toFixed(3)})`;
  });
  const body = useTransform(
    () => `translate(${sway.get().toFixed(2)} ${(-lift.get()).toFixed(2)}) translate(80 132) scale(${(2 - squash.get()).toFixed(3)} ${squash.get().toFixed(3)}) translate(-80 -132)`,
  );

  // Where the face points: explicit look, pointer, mood, or now-and-then glances.
  React.useEffect(() => {
    const [y, p] = loading || closing ? [0, 0] : aim();
    yawT.set(y);
    pitchT.set(p);
    if (look || reaction || mood === "thinking" || !live || loading || closing) return;
    if (follow && window.matchMedia("(any-hover: hover)").matches) {
      let reset = 0;
      const relax = () => {
        yawT.set(0);
        pitchT.set(0);
      };
      const on = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = ref.current?.getBoundingClientRect();
        if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
        clearTimeout(reset);
        reset = window.setTimeout(relax, 1600);
        const reach = Math.max(320, r.width * 5);
        const dx = (e.clientX - (r.left + r.width / 2)) / reach;
        const dy = (e.clientY - (r.top + r.height / 2)) / reach;
        yawT.set(Math.max(-1, Math.min(1, dx)) * MAX_YAW);
        pitchT.set(Math.max(-1, Math.min(1, -dy)) * MAX_PITCH);
      };
      window.addEventListener("pointermove", on);
      return () => {
        clearTimeout(reset);
        window.removeEventListener("pointermove", on);
      };
    }
    let t = 0;
    let away = false;
    const glance = () => {
      // Mostly looks at you; sometimes a small glance to one side, then back.
      away = !away && Math.random() < 0.55;
      yawT.set(away ? (Math.random() < 0.5 ? -1 : 1) * MAX_YAW * (0.5 + Math.random() * 0.35) : 0);
      pitchT.set(away ? (Math.random() * 2 - 1) * MAX_PITCH * 0.45 : 0);
      t = window.setTimeout(glance, away ? 1400 + Math.random() * 1200 : 5000 + Math.random() * 4000);
    };
    t = window.setTimeout(glance, 4000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look?.x, look?.y, follow, live, mood, reaction, loading, closing]);

  // Natural blinks: lids close fast, open a little slower, every 3 to 7 seconds.
  React.useEffect(() => {
    if (!live) return;
    let t = 0;
    let a: { stop: () => void } | undefined;
    const next = () => {
      t = window.setTimeout(() => {
        if (dz.get() < 0.01 && OPEN.includes(eyesNow.current)) a = animate(blink, [1, 0.06, 0.06, 1], { duration: 0.22, times: [0, 0.32, 0.45, 1], ease: "easeInOut" });
        next();
      }, 3000 + Math.random() * 4000);
    };
    next();
    return () => {
      clearTimeout(t);
      a?.stop();
      blink.set(1);
    };
  }, [live, blink, dz]);

  // Reactions.
  React.useEffect(() => {
    if (still || !reaction) return;
    if (reaction === "right") {
      const a = animate(squash, [1, 0.95, 1.04, 1], { duration: 0.6, times: [0, 0.18, 0.5, 1] });
      const b = animate(lift, [0, 0, 8, 0], { duration: 0.6, times: [0, 0.15, 0.48, 1], ease: "easeOut" });
      return () => (a.stop(), b.stop());
    }
    if (reaction === "dizzy") {
      const d = animate(sway, [0, -2.5, 2.5, -2, 2, -1, 0], { duration: 1.6, ease: "easeInOut" });
      return () => d.stop();
    }
    const c = animate(sway, [0, -3, 2.5, -1, 0], { duration: 0.45, ease: "easeOut" });
    return () => c.stop();
  }, [reaction, still, squash, lift, sway]);

  const eyes: Look = reaction === "right" ? "smile" : reaction === "wrong" ? "worried" : reaction === "dizzy" ? "dizzy" : mood;
  eyesNow.current = eyes;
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
          <stop offset="0" stopColor="#FFC59A" />
          <stop offset=".35" stopColor="#FF9A4D" />
          <stop offset=".72" stopColor="#FF7A1A" />
          <stop offset="1" stopColor="#E0600A" />
        </radialGradient>
        {/* satin: two tangerine tones, a gentle fall-off, no hot spot */}
        <radialGradient id={id("bs")} cx="36%" cy="30%" r="82%">
          <stop offset="0" stopColor="#FF8F3D" />
          <stop offset="1" stopColor="#EE6A0E" />
        </radialGradient>
        {/* soft: three tones for a real sphere, lit from the top left */}
        <radialGradient id={id("bk")} cx="34%" cy="27%" r="88%">
          <stop offset="0" stopColor="#FFAE70" />
          <stop offset=".42" stopColor="#FF821F" />
          <stop offset=".8" stopColor="#EE6810" />
          <stop offset="1" stopColor="#D95A08" />
        </radialGradient>
        {/* soft: the edge turns away from the light, so it darkens a little all round */}
        <radialGradient id={id("ao")} cx="50%" cy="50%" r="50%">
          <stop offset=".72" stopColor="#7A2E00" stopOpacity="0" />
          <stop offset=".93" stopColor="#7A2E00" stopOpacity=".16" />
          <stop offset="1" stopColor="#7A2E00" stopOpacity=".34" />
        </radialGradient>
        {/* soft: light bounced up from the floor, a thin crescent on the lower right */}
        <mask id={id("rb")} maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160">
          <circle cx="80" cy="80" r={R - 0.5} fill="#fff" />
          <circle cx="77" cy="75.5" r={R} fill="#000" />
        </mask>
        <filter id={id("f8")} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
        <filter id={id("f16")} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <radialGradient id={id("a")} cx="50%" cy="100%" r="70%">
          <stop offset="0" stopColor="#9A3D00" stopOpacity=".55" />
          <stop offset="1" stopColor="#9A3D00" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id("g")}>
          <stop offset="0" stopColor="#2B1203" stopOpacity={glass ? ".22" : ".12"} />
          <stop offset="1" stopColor="#2B1203" stopOpacity="0" />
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
        <mask id={id("fs")} maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="160">
          <rect width="160" height="160" fill="#fff" />
          <circle cx="74" cy="70" r={R} fill="#000" />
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
          <stop offset="0" stopColor="#FFF4EA" stopOpacity=".95" />
          <stop offset="1" stopColor="#FFF4EA" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id("sp")}>
          <stop offset="0" stopColor="#fff" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {ground && <ellipse cx="80" cy="141" rx="36" ry="6.5" fill={`url(#${id("g")})`} />}
      {ground && soft && <ellipse cx="80" cy="140" rx="20" ry="3.2" fill="#2B1203" opacity=".14" filter={`url(#${id("f16")})`} />}

      <TrackedG t={body}>
        {/* the ball */}
        <circle cx="80" cy="80" r={R} fill={finish === "flat" ? "#FF7A1A" : `url(#${id(glass ? "b" : soft ? "bk" : "bs")})`} />
        <g clipPath={`url(#${id("c")})`}>
          {finish === "flat" ? (
            /* a drawn crescent of shade in the darker tangerine: hard edge, no blur */
            <circle cx="88" cy="96" r={R} fill="#EE6A0E" mask={`url(#${id("fs")})`} />
          ) : (
            <ellipse cx="80" cy="128" rx="60" ry="34" fill={`url(#${id("a")})`} opacity={glass ? 1 : soft ? 0.42 : 0.55} />
          )}

          {/* the face: one rigid piece, inside the glass */}
          {(loading || closing) && <Loader still={!!still} closing={closing} onClosed={finishClosing} />}
          <TrackedG t={face} opacity={loading || closing ? 0 : 1}>
            {([-1, 1] as const).map((side) => (
              <TrackedG key={side} t={side < 0 ? eyeL : eyeR} color={(side < 0 ? inkL : inkR).get()} colorFrom={side < 0 ? inkL : inkR}>
                <TrackedG t={lids}>
                  {dizzy ? (
                    <>
                      <TrackedG t={calmScale}>
                        <Eye look={eyes} side={side} still={!!still} />
                      </TrackedG>
                      <TrackedG t={spiralScale}>
                        <Eye look="dizzy" side={side} still={!!still} />
                      </TrackedG>
                    </>
                  ) : (
                    <Eye look={eyes} side={side} still={!!still} />
                  )}
                  {/* soft: one small soft catchlight, top left like the light, on open eyes only */}
                  {soft && (eyes === "calm" || eyes === "focused" || eyes === "excited") && <ellipse cx="-2" cy="-5.6" rx="2.1" ry="2.6" fill="#fff" opacity=".85" />}
                  {soft && eyes === "wow" && <ellipse cx="-3" cy="-6" rx="2.6" ry="3" fill="#fff" opacity=".85" />}
                </TrackedG>
              </TrackedG>
            ))}
          </TrackedG>

          {/* soft: the edge darkens and the floor's light comes up the lower right, over the face too */}
          {soft && (
            <>
              <circle cx="80" cy="80" r={R} fill={`url(#${id("ao")})`} />
              <g filter={`url(#${id("f16")})`}>
                <rect width="160" height="160" fill="#FFE3CC" opacity=".32" mask={`url(#${id("rb")})`} />
              </g>
            </>
          )}
        </g>

        {/* the light stays put while the face moves under it */}
        {soft && <ellipse cx="63" cy="51" rx="30" ry="19" transform="rotate(-32 63 51)" fill="#fff" opacity=".23" filter={`url(#${id("f8")})`} />}
        {finish === "satin" && <ellipse cx="62" cy="50" rx="24" ry="15" transform="rotate(-34 62 50)" fill="#fff" opacity=".2" filter={`url(#${id("f5")})`} />}
        {glass && (
          <>
            <ellipse cx="64" cy="54" rx="20" ry="13" transform="rotate(-34 64 54)" fill="#fff" opacity=".22" filter={`url(#${id("f5")})`} />
            <g filter={`url(#${id("f07")})`}>
              <rect width="160" height="160" fill={`url(#${id("l1")})`} mask={`url(#${id("m1")})`} />
            </g>
            <motion.rect width="160" height="160" fill={`url(#${id("l2")})`} mask={`url(#${id("m2")})`} style={{ opacity: bounce ?? 1 }} />
            <ellipse cx="59" cy="47" rx="9" ry="6" transform="rotate(-38 59 47)" fill={`url(#${id("sp")})`} />
            <ellipse cx="58.6" cy="46.6" rx="3.6" ry="2.3" transform="rotate(-38 58.6 46.6)" fill="#fff" />
            <ellipse cx="107" cy="58" rx="4" ry="2.2" transform="rotate(48 107 58)" fill="#fff" opacity=".45" filter={`url(#${id("f07")})`} />
          </>
        )}
      </TrackedG>

      {reaction === "right" && !still && (
        <path d="M132 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#FFC53D">
          <animate attributeName="opacity" values="0;1;0" dur=".9s" fill="freeze" />
        </path>
      )}
    </svg>
  );
}

/* Large Cal for the landing page, onboarding and empty states: the same Cal, still, its face turning gently toward the pointer. */
export function CalHero({ className, title, size = 132, follow = true }: { className?: string; title?: string; size?: number; follow?: boolean; src?: string }) {
  return (
    <div className={cn("inline-grid place-items-center", className)}>
      <Cal size={size} follow={follow} alive shadow title={title} />
    </div>
  );
}

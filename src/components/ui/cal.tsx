"use client";
/*
 * Cal, Ivy (Daler, Dec 20, 2026: the gauge-shaped C). image-prompts.md section 1
 * and spec 02 section 24.
 *
 * A thick ivy C ring (270 degrees, ends rounded, opening to the upper right,
 * ring thickness 24% of the diameter) with one tick notch at 12 o'clock. The
 * hollow is a pale sage disc; two near-black capsule eyes sit on it at 0.42 of
 * the height, 9% tall and 4% wide, 6% apart. No mouth.
 *
 * This vector Cal is the live component at every size; the Nano Banana poses
 * (cal-<pose>.webp) can replace it at 120 px and up via `art`.
 *
 * Idle: blink every 4 to 7 s (eyelid scaleY 1 to 0.1 to 1 over 140 ms); at 120
 * px and up a 6 s breathing scale 1 to 1.015. Thinking: eyes look up-right and
 * three dots pulse. Reduced motion: static pose only.
 */
import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export type CalMood =
  | "calm"
  | "thinking"
  | "wow"
  | "focused"
  | "oops"
  | "love"
  | "happy"
  | "giggle"
  | "content"
  | "wink"
  | "excited"
  | "sad"
  | "sleepy"
  | "wave";
export type CalReaction = "right" | "wrong" | "dizzy" | null;

/* Finish switching belonged to the retired round Cal; kept as no-ops so old imports compile. */
export type CalFinish = "soft" | "satin" | "flat" | "glass";
export function setCalFinish(_f: CalFinish) {}
export function useCalFinish(): CalFinish {
  return "flat";
}

/* Geometry in a 100 box: outer diameter 96, centre (50,50). */
const C = 50;
const OUTER = 48;
const THICK = 23; // 24% of 96
const MID = OUTER - THICK / 2; // ring centre-line radius
const HOLLOW = OUTER - THICK;
const EYE_H = 8.64; // 9%
const EYE_W = 3.84; // 4%
const EYE_GAP = 5.76; // 6% (one eye width plus 50%)
const EYE_Y = 2 + 0.42 * 96; // 42.3
const EYE_DX = EYE_GAP / 2 + EYE_W / 2;
/* Ring from 3 o'clock clockwise to 12 o'clock. */
const RING = `M${C + MID} ${C}A${MID} ${MID} 0 1 1 ${C} ${C - MID}`;

type EyeShape = { h: number; dy: number; dx: number; tilt: number; arc?: "up" | "down" | "flat" };

function eyesFor(mood: CalMood, reaction: CalReaction): [EyeShape, EyeShape] {
  const calm: EyeShape = { h: EYE_H, dy: 0, dx: 0, tilt: 0 };
  if (reaction === "right") mood = "happy";
  if (reaction === "wrong") mood = "oops";
  switch (mood) {
    case "happy":
    case "giggle":
    case "content":
    case "excited":
    case "love":
    case "wave":
      return [{ ...calm, arc: "up" }, { ...calm, arc: "up" }];
    case "thinking":
      return [{ ...calm, dx: 6, dy: -8 }, { ...calm, dx: 6, dy: -8 }].map((e) => ({ ...e, dx: e.dx * 0.96, dy: e.dy * 0.96 })) as [EyeShape, EyeShape];
    case "wow":
      return [{ ...calm, h: EYE_H * 1.2 }, { ...calm, h: EYE_H * 1.2 }];
    case "focused":
      return [{ ...calm, h: EYE_H * 0.7 }, { ...calm, h: EYE_H * 0.7 }];
    case "oops":
      return [{ ...calm, tilt: 10 }, { ...calm, tilt: -10 }];
    case "sad":
      return [{ ...calm, tilt: -10 }, { ...calm, tilt: 10 }];
    case "wink":
      return [{ ...calm, arc: "flat" }, calm];
    case "sleepy":
      return [{ ...calm, arc: "down" }, { ...calm, arc: "down" }];
    default:
      return [calm, calm];
  }
}

function Eye({ x, shape, blink, look }: { x: number; shape: EyeShape; blink: boolean; look: { x: number; y: number } }) {
  const cx = x + shape.dx + look.x * 2.4;
  const cy = EYE_Y + shape.dy - look.y * 2.4;
  if (shape.arc) {
    const w = EYE_W * 1.9;
    const d =
      shape.arc === "up"
        ? `M${cx - w / 2} ${cy + 1.6}Q${cx} ${cy - 3.6} ${cx + w / 2} ${cy + 1.6}`
        : shape.arc === "down"
          ? `M${cx - w / 2} ${cy - 0.8}Q${cx} ${cy + 3.4} ${cx + w / 2} ${cy - 0.8}`
          : `M${cx - w / 2} ${cy}H${cx + w / 2}`;
    return <path d={d} stroke="var(--night)" strokeWidth={EYE_W} strokeLinecap="round" fill="none" />;
  }
  const h = blink ? EYE_W : shape.h;
  return (
    <rect
      x={cx - EYE_W / 2}
      y={cy - h / 2}
      width={EYE_W}
      height={h}
      rx={EYE_W / 2}
      fill="var(--night)"
      transform={shape.tilt ? `rotate(${shape.tilt} ${cx} ${cy})` : undefined}
      style={{ transition: "y 70ms var(--ease-standard), height 70ms var(--ease-standard)" }}
    />
  );
}

export function Cal({
  mood = "calm",
  react = null,
  look,
  follow = false,
  alive,
  size = 40,
  shadow,
  loading = false,
  className,
  title,
  art,
  happy = false,
}: {
  mood?: CalMood;
  react?: CalReaction;
  look?: { x: number; y: number };
  follow?: boolean;
  alive?: boolean;
  size?: number;
  shadow?: boolean;
  loading?: boolean;
  className?: string;
  title?: string;
  /** Nano Banana pose image (cal-<pose>.webp); used at 120 px and up when given. */
  art?: string;
  /* accepted for older call sites, no effect */
  roll?: unknown;
  turn?: unknown;
  dizzy?: unknown;
  eyeSize?: unknown;
  bounce?: unknown;
  finish?: CalFinish;
  happy?: boolean;
  down?: boolean;
}) {
  const reduced = useReducedMotion();
  const live = (alive ?? size >= 40) && !reduced;
  const [blink, setBlink] = React.useState(false);
  const [pointer, setPointer] = React.useState({ x: 0, y: 0 });
  const host = React.useRef<HTMLSpanElement>(null);
  const m: CalMood = loading ? "thinking" : happy ? "happy" : mood;

  React.useEffect(() => {
    if (!live) return;
    let t: ReturnType<typeof setTimeout>;
    const next = () => {
      t = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 140);
        next();
      }, 4000 + Math.random() * 3000);
    };
    next();
    return () => clearTimeout(t);
  }, [live]);

  React.useEffect(() => {
    if (!follow || reduced) return;
    const onMove = (e: PointerEvent) => {
      const r = host.current?.getBoundingClientRect();
      if (!r) return;
      const dx = (e.clientX - (r.left + r.width / 2)) / 400;
      const dy = (r.top + r.height / 2 - e.clientY) / 400;
      setPointer({ x: Math.max(-1, Math.min(1, dx)), y: Math.max(-1, Math.min(1, dy)) });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [follow, reduced]);

  const eyes = eyesFor(m, react);
  const l = look ?? pointer;
  const squash = m === "oops" ? "scale(1.04 0.96)" : m === "sad" ? "scale(1 0.97)" : "";
  const raised = m === "excited";
  const showShadow = shadow ?? size >= 64;

  if (art && size >= 120) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={art} alt={title ?? ""} width={size} height={size} className={cn("shrink-0 select-none", className)} draggable={false} />
    );
  }

  return (
    <span
      ref={host}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className={cn("relative inline-block shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox={showShadow ? "0 0 100 108" : "0 0 100 100"} className="block size-full overflow-visible" fill="none">
        {showShadow ? (
          <ellipse cx="52" cy="103" rx={raised ? 26 : 32} ry="3.2" fill="var(--ink)" opacity={raised ? 0.06 : 0.1} />
        ) : null}
        <g
          style={{
            transformOrigin: "50px 98px",
            transformBox: "view-box",
            animation: live && size >= 120 ? "breathe 6s ease-in-out infinite" : undefined,
          }}
          transform={`${raised ? "translate(0 -8)" : ""} ${squash}`.trim() || undefined}
        >
          <circle cx={C} cy={C} r={HOLLOW + 0.5} fill="var(--action-tint)" />
          <path d={RING} stroke="var(--brand)" strokeWidth={THICK} strokeLinecap="round" />
          {/* shade on the lower right of the ring */}
          <path
            d={`M${C + MID * Math.cos(0.15)} ${C + MID * Math.sin(0.15)}A${MID} ${MID} 0 0 1 ${C + MID * Math.cos(1.6)} ${C + MID * Math.sin(1.6)}`}
            stroke="var(--brand-deep)"
            strokeOpacity="0.35"
            strokeWidth={THICK * 0.42}
            strokeLinecap="round"
            transform={`translate(${THICK * 0.18} ${THICK * 0.18})`}
            style={{ mixBlendMode: "multiply" }}
          />
          {/* gauge tick at 12 o'clock */}
          <rect x={C - 1.5} y={C - OUTER - 0.5} width="3" height="5" rx="1" fill="var(--action-tint)" />
          <Eye x={C - EYE_DX} shape={eyes[0]} blink={blink && !eyes[0].arc} look={l} />
          <Eye x={C + EYE_DX} shape={eyes[1]} blink={blink && !eyes[1].arc} look={l} />
          {m === "love" ? (
            <path d="M84 14c-1.6-2.4-5.2-1.2-4.6 1.6.4 2 4.6 4.6 4.6 4.6s4.2-2.6 4.6-4.6c.6-2.8-3-4-4.6-1.6Z" fill="var(--win)" />
          ) : null}
        </g>
        {m === "thinking" && size >= 40 ? (
          <g fill="var(--ink-muted)">
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                cx={84 + i * 6}
                cy={10}
                r="2.2"
                style={{ animation: reduced ? undefined : `dot-pulse 600ms ease-in-out ${i * 150}ms infinite` }}
              />
            ))}
          </g>
        ) : null}
      </svg>
    </span>
  );
}

/** Large Cal for heroes (120 or 200). */
export function CalHero({ className, title, size = 200, follow = true, src }: { className?: string; title?: string; size?: number; follow?: boolean; src?: string }) {
  return (
    <div className={cn("inline-grid place-items-center", className)}>
      <Cal size={size} follow={follow} alive shadow title={title} art={src} />
    </div>
  );
}

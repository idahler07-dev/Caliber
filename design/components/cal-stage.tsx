"use client";

/*
 * Cal on the move. A stage holds one Cal and plays short, event-driven
 * moves on it: a hop when an answer lands, a roll off one side of the screen
 * and back in from the other, a dizzy shake after too much rolling, and the
 * loader. At rest Cal stays calm: nothing plays unless something happened.
 *
 * Every move follows the same rules (classic animation principles, sized
 * for UI): a short anticipation, squash on push-off and landing, stretch
 * only on the way up, and a springy settle. Rolling turns only the face; the
 * glass light stays put, so the ball reads as a lit sphere that turns. With
 * reduced motion, moves become expression changes only.
 *
 * Built on Motion (motion/react) `animate` sequences.
 */
import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Cal, type CalMood, type CalReaction } from "./cal";
import { cn } from "@/lib/utils";

export type CalMove = "hop" | "cheer" | "oops" | "rollBack" | "rollAcross" | "dizzy" | "think";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const SETTLE = { type: "spring", stiffness: 520, damping: 16, mass: 0.6 } as const;

export function useCalStage(size: number) {
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useMotionValue(1);
  const sy = useMotionValue(1);
  const roll = useMotionValue(0);
  const [reaction, setReaction] = React.useState<CalReaction>(null);
  const [mood, setMood] = React.useState<CalMood>("calm");
  const [loading, setLoading] = React.useState(false);
  const busy = React.useRef(false);
  const rolls = React.useRef<number[]>([]); // times of recent rolls, for dizziness

  // the ball's radius on screen: Cal's 52-unit ball inside a 110-unit view box
  const r = (size * 52) / 110;
  const degFor = (dx: number) => (dx / r) * (180 / Math.PI);

  const squashTo = (a: number, b: number, d: number) =>
    Promise.all([animate(sx, a, { duration: d, ease: "easeOut" }), animate(sy, b, { duration: d, ease: "easeOut" })]);

  const hop = async (height: number) => {
    await squashTo(1.07, 0.9, 0.09); // anticipation
    await Promise.all([
      animate(y, -height, { duration: 0.24, ease: [0.2, 0.7, 0.3, 1] }),
      squashTo(0.96, 1.05, 0.12).then(() => squashTo(1, 1, 0.12)),
    ]);
    await animate(y, 0, { duration: 0.2, ease: [0.6, 0, 0.9, 0.5] });
    await squashTo(1.08, 0.9, 0.07); // landing
    await Promise.all([animate(sx, 1, SETTLE), animate(sy, 1, SETTLE)]);
  };

  const rollTo = (to: number, duration: number) =>
    Promise.all([
      animate(x, to, { duration, ease: [0.45, 0, 0.25, 1] }),
      animate(roll, roll.get() + degFor(to - x.get()), { duration, ease: [0.45, 0, 0.25, 1] }),
    ]);

  const settleFace = () => {
    // finish the roll on the nearest upright turn so the face ends level
    const n = Math.round(roll.get() / 360) * 360;
    return animate(roll, n, { type: "spring", stiffness: 160, damping: 18 });
  };

  const dizzy = async () => {
    setReaction("dizzy");
    await wait(1700);
    setReaction(null);
  };

  const play = async (move: CalMove, opts: { away?: number } = {}) => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (still) {
        const face: Record<CalMove, CalReaction> = { hop: "right", cheer: "right", oops: "wrong", rollBack: null, rollAcross: null, dizzy: "dizzy", think: null };
        if (move === "think") setMood("thinking");
        setReaction(face[move]);
        await wait(900);
        setReaction(null);
        return;
      }
      if (move === "hop") {
        setMood("happy");
        await hop(r * 0.55);
        setMood("calm");
      } else if (move === "cheer") {
        setReaction("right");
        await hop(r * 0.7);
        await hop(r * 0.4);
        setReaction(null);
      } else if (move === "oops") {
        setReaction("wrong");
        await animate(x, [0, -5, 4, -2, 0], { duration: 0.4 });
        await wait(500);
        setReaction(null);
      } else if (move === "think") {
        setMood("thinking");
      } else if (move === "dizzy") {
        await dizzy();
      } else if (move === "rollBack") {
        // a short roll back and forth, like stepping back a page
        await rollTo(-r * 0.9, 0.32);
        await Promise.all([rollTo(0, 0.4), wait(250)]);
        await settleFace();
        rolls.current = [...rolls.current.filter((t) => Date.now() - t < 3000), Date.now()];
        if (rolls.current.length >= 3) {
          rolls.current = [];
          await dizzy();
        }
      } else if (move === "rollAcross") {
        // off the right edge, back in from the left
        const away = opts.away ?? (typeof window === "undefined" ? 600 : window.innerWidth / 2 + size);
        await squashTo(1.05, 0.94, 0.08);
        await Promise.all([rollTo(away, 0.55), squashTo(1, 1, 0.2)]);
        x.set(-away);
        await wait(120);
        await rollTo(0, 0.8);
        await settleFace();
        await dizzy();
      }
    } finally {
      busy.current = false;
    }
  };

  return { x, y, sx, sy, roll, reaction, mood, setMood, loading, setLoading, play, size };
}

export type CalStageState = ReturnType<typeof useCalStage>;

export function CalStage({ stage, follow = true, className, title }: { stage: CalStageState; follow?: boolean; className?: string; title?: string }) {
  const { x, y, sx, sy, roll, reaction, mood, loading, size } = stage;
  // contact shadow: shrinks and fades as Cal leaves the ground
  const shadowScale = useTransform(y, [-size, 0], [0.55, 1]);
  const shadowOpacity = useTransform(y, [-size, 0], [0.35, 1]);
  return (
    <div className={cn("relative inline-grid place-items-center", className)} style={{ width: size, height: size * 1.04 }}>
      <motion.div style={{ x }} className="absolute inset-0">
        <motion.span
          aria-hidden
          className="absolute left-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(7,40,60,0.22),transparent)]"
          style={{ width: size * 0.66, height: size * 0.12, bottom: 0, translateX: "-50%", scale: shadowScale, opacity: shadowOpacity }}
        />
        <motion.div className="absolute top-0 left-0" style={{ y, scaleX: sx, scaleY: sy, transformOrigin: "50% 95%" }}>
          <Cal size={size} shadow={false} follow={follow && !loading} alive mood={mood} react={reaction} roll={roll} loading={loading} title={title} />
        </motion.div>
      </motion.div>
    </div>
  );
}

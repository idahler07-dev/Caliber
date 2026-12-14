"use client";

/*
 * Cal on the move. A stage holds one Cal and plays short moves on it, only
 * when something happens; at rest Cal stays calm.
 *
 * - Reactions in place come from a varied set (hop, nod, wiggle, spin, lean,
 *   peek, bounce), never the same one twice in a row.
 * - Journeys: Cal leaps from where he is to another spot on the page (onto an
 *   answer, down to a card) and back, as if he lives in the page. Four kinds:
 *   leap, skip, drop and flip, also never the same twice in a row.
 * - Rolls turn the face by exactly the distance travelled (a real rolling
 *   ball), keep their momentum into a rocking settle, and that same motion
 *   carries into dizziness: the spirals fade in while Cal is still rocking,
 *   the head circles and slows, and the eyes fade back. No hard cuts.
 *
 * Principles: anticipation before a push-off, squash on push-off and
 * landing, stretch only in flight, a springy settle, arcs (parabolas) for
 * every jump. The glass light never turns: only the face does. With reduced
 * motion, every move becomes a short expression change in place.
 *
 * Built on Motion (motion/react) `animate`.
 */
import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Cal, type CalMood, type CalReaction } from "./cal";
import { CalHand } from "./cal-peek";
import { cn } from "@/lib/utils";

export type CalReact = "hop" | "nod" | "wiggle" | "spin" | "lean" | "peek" | "bounce" | "lookAround" | "shimmy" | "stretch" | "bow" | "ready" | "excited";
export type CalJourney = "leap" | "skip" | "drop" | "flip";
export type CalMove = CalReact | "react" | "cheer" | "oops" | "think" | "rollBack" | "rollAcross" | "rollThrough" | "dizzy";

export const CAL_REACTS: CalReact[] = ["hop", "nod", "wiggle", "spin", "lean", "peek", "bounce", "lookAround", "shimmy", "stretch", "bow", "ready", "excited"];
const REACTS = CAL_REACTS;
export const CAL_JOURNEYS: CalJourney[] = ["leap", "skip", "drop", "flip"];
const JOURNEYS = CAL_JOURNEYS;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const HAND_OUT = 0.6; // a hand beside him (not peeking): its centre sits this many Cal widths from his centre
const SETTLE = { type: "spring", stiffness: 520, damping: 16, mass: 0.6 } as const;
const pickOther = <T,>(list: T[], last: T | undefined) => {
  const pool = list.filter((x) => x !== last);
  return pool[Math.floor(Math.random() * pool.length)]!;
};
const run = (mv: MotionValue<number>, to: number | number[], o: Parameters<typeof animate>[2]) =>
  new Promise<void>((res) => {
    animate(mv, to as number, { ...(o as object), onComplete: () => res() } as never);
  });

export function useCalStage(size: number) {
  const still = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useMotionValue(1);
  const sy = useMotionValue(1);
  const tiltBase = useMotionValue(0); // degrees, leans the whole body
  const roll = useMotionValue(0); // degrees the face has turned
  const yawOff = useMotionValue(0);
  const pitchOff = useMotionValue(0);
  const amp = useMotionValue(0); // dizziness strength, 0..1
  const phase = useMotionValue(0);
  const dizzy = useMotionValue(0); // spiral eyes, 0..1
  const eyeS = useMotionValue(1);
  const line = useMotionValue(Number.NaN); // peek pose: the edge Cal hides behind (px from the stage's top)
  const handsOn = useMotionValue(0); // peek pose: hands on the edge, 0..1
  const handL = useMotionValue(1); // each hand on (1) or off (0) the edge, for one-hand poses
  const handR = useMotionValue(1);
  const spread = useMotionValue(0.68); // how far apart the hands sit, in Cal widths (0.68 = at his sides)
  const press = useMotionValue(1); // hands pressing on the edge before a push-off (scaleY)
  // pointing: one hand lets go, lifts, turns toward a thing and a finger slides out
  const ptSide = useMotionValue(0); // -1 left hand, 1 right hand, 0 none
  const ptX = useMotionValue(0);
  const ptY = useMotionValue(0);
  const ptRot = useMotionValue(0);
  const ptFlip = useMotionValue(1);
  const finger = useMotionValue(0);
  const poke = useMotionValue(0);
  const gest = useMotionValue(0); // a hand out beside him when he is not peeking (to point or wave from his own row)
  const pokeDir = React.useRef({ x: 0, y: 0 });
  const eyeY = useMotionValue(1); // eye squash: squint before a push-off, squash on landing
  const gazeYaw = useMotionValue(0); // where Cal is looking on the page (radians), set by lookAt
  const gazePitch = useMotionValue(0);
  const turnYaw = useTransform(() => gazeYaw.get() + yawOff.get() + amp.get() * 0.26 * Math.cos(phase.get()));
  const turnPitch = useTransform(() => gazePitch.get() + pitchOff.get() + amp.get() * 0.17 * Math.sin(phase.get()));
  const tilt = useTransform(() => tiltBase.get() + amp.get() * 5 * Math.sin(phase.get() + 0.6));
  const [reaction, setReaction] = React.useState<CalReaction>(null);
  const [mood, setMood] = React.useState<CalMood>("calm");
  const [loading, setLoadingState] = React.useState(false);
  const busy = React.useRef(false);
  const last = React.useRef<{ react?: CalReact; journey?: CalJourney }>({});
  const rolls = React.useRef<number[]>([]);

  // the ball's radius on screen: Cal's 52-unit ball inside a 110-unit view box
  const r = (size * 52) / 110;
  const degFor = (dx: number) => (dx / r) * (180 / Math.PI);

  const squashTo = (a: number, b: number, d: number) => Promise.all([run(sx, a, { duration: d, ease: "easeOut" }), run(sy, b, { duration: d, ease: "easeOut" })]);
  const settle = () => Promise.all([run(sx, 1, SETTLE), run(sy, 1, SETTLE)]);

  /* A parabola from where Cal is to (tx, ty), peaking `h` px above the higher end. */
  const arc = async (tx: number, ty: number, h: number, duration: number, flip = 0, fall = false) => {
    const x0 = x.get(), y0 = y.get(), r0 = roll.get();
    // keep the top of the arc on screen: he never flies off the top edge
    const top = root.current?.getBoundingClientRect().top;
    if (top !== undefined) h = Math.max(0, Math.min(h, top + Math.min(y0, ty) - 8));
    const p = progress();
    const stop = p.on((v) => {
      x.set(x0 + (tx - x0) * v);
      // a fall starts with no upward speed and accelerates (gravity); a jump is a parabola
      y.set(fall ? y0 + (ty - y0) * v * v : y0 + (ty - y0) * v - h * 4 * v * (1 - v));
      if (flip) roll.set(r0 + flip * 360 * Math.min(1, Math.max(0, (v - 0.1) / 0.8)));
    });
    yawOff.set(0);
    const dir = Math.sign(tx - x0);
    // in the air: looks where it is going (a little down when dropping), leans into the travel, eyes open wide
    const look = Promise.all([
      run(yawOff, dir * 0.3, { duration: 0.2 }),
      run(pitchOff, ty > y0 + r ? -0.14 : 0.06, { duration: 0.25 }),
      run(tiltBase, dir * 7, { duration: duration * 0.45, ease: "easeOut" }),
      run(eyeY, 1, { duration: 0.12 }),
      run(eyeS, 1.05, { duration: 0.2 }),
    ]);
    await Promise.all([p.go(duration), squashTo(0.94, 1.07, duration * 0.3).then(() => squashTo(1, 1, duration * 0.4)), look]);
    stop();
    void run(yawOff, 0, { duration: 0.5, ease: "easeInOut" });
  };

  const land = async (bounces: number[]) => {
    // follow-through: the body squashes, the face carries on down a moment, the eyes squash, then all spring back
    void run(tiltBase, 0, { type: "spring", stiffness: 300, damping: 14 });
    void run(pitchOff, [-0.16, 0], { duration: 0.45, ease: [0.2, 0.8, 0.3, 1] });
    void run(eyeY, [0.72, 1.08, 1], { duration: 0.42, times: [0, 0.45, 1], ease: "easeOut" });
    void run(eyeS, 1, { duration: 0.35 });
    await squashTo(1.09, 0.91, 0.07);
    for (const b of bounces) {
      await squashTo(1, 1, 0.06);
      await run(y, y.get() - b, { duration: 0.14, ease: [0.2, 0.7, 0.3, 1] });
      await run(y, y.get() + b, { duration: 0.13, ease: [0.6, 0, 0.9, 0.5] });
      await squashTo(1.05, 0.94, 0.05);
    }
    await settle();
  };

  const hop = async (height: number) => {
    void run(eyeY, [1, 0.8, 1.06, 1], { duration: 0.55, times: [0, 0.2, 0.5, 1] });
    await squashTo(1.07, 0.9, 0.09); // anticipation
    await Promise.all([run(y, -height, { duration: 0.24, ease: [0.2, 0.7, 0.3, 1] }), squashTo(0.96, 1.05, 0.12).then(() => squashTo(1, 1, 0.12))]);
    await run(y, 0, { duration: 0.2, ease: [0.6, 0, 0.9, 0.5] });
    await squashTo(1.08, 0.9, 0.07);
    await settle();
  };

  /* Rolling: the face turns by the distance travelled, so it never slides. */
  const rollOff = React.useRef<(() => void) | null>(null); // lets a leap take over from a roll in progress
  const rollWith = async (go: (jump: (to: number) => void) => Promise<unknown>) => {
    let x0 = x.get(), r0 = roll.get();
    const off = x.on("change", (v) => roll.set(r0 + degFor(v - x0)));
    rollOff.current = off;
    const jump = (to: number) => {
      // when Cal leaves one edge and comes in at the other, keep the face
      // turn so it lands level (a whole number of turns) back at home
      const turns = Math.round((roll.get() + degFor(0 - to)) / 360);
      x0 = to;
      r0 = turns * 360 - degFor(0 - to);
      x.jump(to);
      roll.set(r0);
    };
    try {
      await go(jump);
    } finally {
      off();
    }
  };

  /* Dizziness that starts from whatever motion Cal is in: no cut. */
  const dizzySpell = async () => {
    setReaction(null);
    void run(phase, phase.get() + Math.PI * 2 * 3.2, { duration: 2.6, ease: [0.3, 0, 0.6, 1] });
    void run(dizzy, 1, { duration: 0.35, ease: "easeOut" });
    await run(amp, 1, { duration: 0.45, ease: "easeOut" });
    await wait(900);
    void run(dizzy, 0, { duration: 0.45, delay: 0.35, ease: "easeInOut" });
    await run(amp, 0, { duration: 1.1, ease: [0.3, 0, 0.3, 1] });
  };

  const reactInPlace = async (k: CalReact) => {
    last.current.react = k;
    if (k === "hop") {
      setMood("happy");
      await hop(r * 0.5);
    } else if (k === "nod") {
      setMood("content");
      // a "got it" nod: content eyes, the head dips with the body
      await Promise.all([run(pitchOff, [0, -0.32, 0.05, -0.2, 0], { duration: 0.9, ease: "easeInOut" }), run(y, [0, 3, 0, 2, 0], { duration: 0.9, ease: "easeInOut" })]);
    } else if (k === "wiggle") {
      setMood("giggle");
      await Promise.all([
        run(sx, [1, 1.08, 0.94, 1.05, 0.98, 1], { duration: 0.6 }),
        run(sy, [1, 0.93, 1.06, 0.96, 1.02, 1], { duration: 0.6 }),
        run(yawOff, [0, -0.2, 0.2, -0.1, 0], { duration: 0.6 }),
      ]);
      await wait(250);
    } else if (k === "spin") {
      setMood("happy");
      const r0 = roll.get();
      await Promise.all([run(roll, r0 + 360, { duration: 0.75, ease: [0.5, 0, 0.2, 1] }), run(y, [0, -r * 0.25, 0], { duration: 0.75, ease: "easeInOut" })]);
      roll.set(r0);
    } else if (k === "lean") {
      const s = Math.random() < 0.5 ? -1 : 1;
      await Promise.all([run(tiltBase, s * 9, { duration: 0.25, ease: "easeOut" }), run(yawOff, s * 0.3, { duration: 0.25 }), run(x, s * r * 0.15, { duration: 0.25 })]);
      setMood("happy"); // warm and reassuring
      await wait(450);
      await Promise.all([run(tiltBase, 0, SETTLE), run(yawOff, 0, { duration: 0.5 }), run(x, 0, SETTLE)]);
    } else if (k === "peek") {
      setMood("wow");
      void run(eyeS, [1, 0.9, 1.1, 1.04], { duration: 0.6, times: [0, 0.3, 0.55, 1] });
      await squashTo(1.08, 0.9, 0.18);
      await Promise.all([run(pitchOff, 0.28, { duration: 0.3 }), run(y, [0, -r * 0.3, 0], { duration: 0.4, ease: "easeOut" }), squashTo(1, 1, 0.15)]);
      await settle();
      await wait(200);
      await Promise.all([run(pitchOff, 0, { duration: 0.5, ease: "easeInOut" }), run(eyeS, 1, { duration: 0.5 })]);
    } else if (k === "bounce") {
      setMood("happy");
      await hop(r * 0.35);
      await hop(r * 0.2);
    } else if (k === "bow") {
      // "nice to meet you": a small bow (body tips forward, face down), then a happy pop
      setMood("content");
      await Promise.all([run(pitchOff, -0.34, { duration: 0.35, ease: "easeInOut" }), squashTo(1.05, 0.93, 0.35), run(y, 3, { duration: 0.35 })]);
      await wait(180);
      setMood("happy");
      await Promise.all([run(pitchOff, 0.08, { duration: 0.3, ease: "easeOut" }), squashTo(0.96, 1.05, 0.18), run(y, -r * 0.18, { duration: 0.22, ease: "easeOut" })]);
      await Promise.all([run(pitchOff, 0, { duration: 0.4 }), run(y, 0, { duration: 0.24, ease: [0.6, 0, 0.9, 0.5] })]);
      await settle();
    } else if (k === "ready") {
      // determined: narrows the eyes, crouches and holds, then springs up a touch, set to go
      setMood("focused");
      await Promise.all([squashTo(1.06, 0.92, 0.28), run(pitchOff, -0.08, { duration: 0.28 })]);
      await wait(260);
      await Promise.all([squashTo(0.97, 1.04, 0.14), run(y, -r * 0.12, { duration: 0.16, ease: "easeOut" }), run(pitchOff, 0.04, { duration: 0.2 })]);
      await Promise.all([run(y, 0, { duration: 0.16 }), run(pitchOff, 0, { duration: 0.3 })]);
      await settle();
      await wait(300);
    } else if (k === "excited") {
      // big eager eyes and a tall stretch with a happy shimmy: no little hops
      setMood("excited");
      await Promise.all([run(eyeS, [1, 1.08, 1.04], { duration: 0.35 }), run(sx, 0.94, { duration: 0.22 }), run(sy, 1.07, { duration: 0.22 }), run(pitchOff, 0.16, { duration: 0.25 })]);
      await Promise.all([
        run(tiltBase, [0, -6, 6, -4, 0], { duration: 0.6, ease: "easeInOut" }),
        run(x, [0, -3, 3, -2, 0], { duration: 0.6, ease: "easeInOut" }),
      ]);
      await Promise.all([settle(), run(pitchOff, 0, { duration: 0.35 })]);
      await wait(200);
      await run(eyeS, 1, { duration: 0.3 });
    } else if (k === "lookAround") {
      // curious: a look one way, the other way, up, then back to you
      const s = Math.random() < 0.5 ? -1 : 1;
      setMood("wow");
      await run(yawOff, s * 0.4, { duration: 0.35, ease: "easeInOut" });
      await wait(250);
      await run(yawOff, -s * 0.4, { duration: 0.5, ease: "easeInOut" });
      await wait(200);
      await Promise.all([run(yawOff, 0, { duration: 0.4, ease: "easeInOut" }), run(pitchOff, [0, 0.25, 0], { duration: 0.7, ease: "easeInOut" })]);
    } else if (k === "shimmy") {
      // a quick happy side-to-side, the face a beat behind the body
      setMood("happy");
      await Promise.all([
        run(x, [0, -6, 6, -5, 4, 0], { duration: 0.7, ease: "easeInOut" }),
        run(tiltBase, [0, -5, 5, -4, 3, 0], { duration: 0.7, ease: "easeInOut" }),
        run(yawOff, [0, 0, -0.18, 0.18, -0.12, 0], { duration: 0.75, ease: "easeInOut" }),
      ]);
    } else if (k === "stretch") {
      // a slow stretch up, a little hang, and a soft settle
      await Promise.all([run(sx, 0.94, { duration: 0.45, ease: "easeInOut" }), run(sy, 1.07, { duration: 0.45, ease: "easeInOut" }), run(pitchOff, 0.22, { duration: 0.45 })]);
      setMood("content");
      await wait(300);
      await Promise.all([run(sx, 1.06, { duration: 0.18 }), run(sy, 0.93, { duration: 0.18 }), run(pitchOff, 0, { duration: 0.4 })]);
      await settle();
    }
    setMood("calm");
  };

  const play = async (move: CalMove, opts: { away?: number; dir?: -1 | 1; gap?: number; calm?: boolean } = {}) => {
    if (busy.current) return;
    busy.current = true;
    try {
      if (still) {
        const face: Partial<Record<CalMove, CalReaction>> = { oops: "wrong", dizzy: "dizzy", rollAcross: "dizzy" };
        const m: CalMood = move === "think" ? "thinking" : move === "oops" || move === "dizzy" || move === "rollAcross" || move === "rollBack" ? "calm" : "happy";
        setMood(m);
        setReaction(face[move] ?? null);
        await wait(900);
        setReaction(null);
        if (move !== "think") setMood("calm");
        return;
      }
      if (move === "react") await reactInPlace(pickOther(REACTS, last.current.react));
      else if ((REACTS as string[]).includes(move)) await reactInPlace(move as CalReact);
      else if (move === "cheer") {
        // one big leap straight up with the face spinning round, a landing squash, then a beaming face
        setReaction("right");
        setMood("excited");
        await Promise.all([squashTo(1.08, 0.9, 0.14), run(eyeY, 0.7, { duration: 0.12 })]);
        await arc(x.get(), y.get(), r * 1.6, 0.62, 1);
        await land([]);
        setReaction(null);
        setMood("happy");
        await wait(500);
        setMood("calm");
      } else if (move === "oops") {
        setReaction("wrong");
        await run(x, [0, -5, 4, -2, 0], { duration: 0.4 });
        await wait(500);
        setReaction(null);
      } else if (move === "think") setMood("thinking");
      else if (move === "dizzy") await dizzySpell();
      else if (move === "rollBack") {
        rolls.current = [...rolls.current.filter((t) => Date.now() - t < 3000), Date.now()];
        const dizzyNow = rolls.current.length >= 3;
        if (dizzyNow) rolls.current = [];
        await rollWith(async () => {
          await run(x, -r * 0.9, { duration: 0.32, ease: [0.45, 0, 0.55, 1] });
          if (dizzyNow) {
            void dizzySpell();
            await run(x, 0, { type: "spring", stiffness: 140, damping: 7 });
          } else await run(x, 0, { type: "spring", stiffness: 260, damping: 20 });
        });
        if (dizzyNow) await wait(1500);
      } else if (move === "rollAcross") {
        const away = opts.away ?? (typeof window === "undefined" ? 600 : window.innerWidth / 2 + size);
        await rollWith(async (jump) => {
          await squashTo(1.05, 0.94, 0.08);
          void squashTo(1, 1, 0.2);
          await run(x, away, { duration: 0.6, ease: [0.45, 0, 0.9, 0.7] });
          jump(-away);
          y.jump(0); // comes back in on its home row
          await wait(140);
          // comes back in fast, overshoots home, and rocks to a stop
          await run(x, r * 0.55, { duration: 0.7, ease: [0.15, 0.6, 0.35, 1] });
          if (!opts.calm) void dizzySpell();
          // calm (into the loader): a quick settle, so the loader starts right away; otherwise a long dizzy rock
          await run(x, 0, opts.calm ? { type: "spring", stiffness: 320, damping: 26 } : { type: "spring", stiffness: 110, damping: 6 });
        });
        if (!opts.calm) await wait(1300); // the dizzy spell plays out; calm hands straight on (to the loader)
      } else if (move === "rollThrough") {
        // leaves with the old page and arrives with the new one: rolls off the way the
        // page goes, comes back in from the other side, and settles with a small rock
        const away = opts.away ?? (typeof window === "undefined" ? 600 : window.innerWidth / 2 + size);
        const d = opts.dir ?? -1;
        await rollWith(async (jump) => {
          await squashTo(1.06, 0.93, 0.08);
          void squashTo(1, 1, 0.18);
          await run(x, d * away, { duration: 0.42, ease: [0.5, 0, 0.9, 0.6] });
          jump(-d * away);
          y.jump(0);
          await wait(opts.gap ?? 160);
          await run(x, d * -r * 0.25, { duration: 0.5, ease: [0.15, 0.7, 0.35, 1] });
          await run(x, 0, { type: "spring", stiffness: 240, damping: 14 });
        });
      }
    } finally {
      busy.current = false;
    }
  };

  /* A trip to another spot, given as an offset from home (px). */
  const jumpTo = async (to: { x: number; y: number }, kind?: CalJourney) => {
    if (still || busy.current) return;
    busy.current = true;
    try {
      // the kind of jump follows from where it goes: far below drops, above or far sideways leaps, near skips
      const ddx = to.x - x.get(), ddy = to.y - y.get();
      void ddx;
      const k = kind ?? (ddy > r * 3 ? "drop" : "leap"); // purposeful, big: no little skips
      last.current.journey = k;
      const dist = Math.hypot(to.x - x.get(), to.y - y.get());
      const t = Math.min(0.95, 0.42 + dist / 1400);
      const up = Math.max(0, y.get() - to.y); // how far it climbs
      const down = Math.max(0, to.y - y.get()); // how far it drops
      setMood(k === "flip" ? "wow" : "happy");
      // anticipation: a crouch with a squint, a beat before the push-off
      await Promise.all([squashTo(1.08, 0.9, 0.14), run(eyeY, 0.7, { duration: 0.12 })]);
      await wait(40);
      if (k === "leap") {
        await arc(to.x, to.y, r * 1.2 + up * 0.6 + down * 0.45, t);
        await land([r * 0.18]);
      } else if (k === "flip") {
        await arc(to.x, to.y, r * 1.5 + up * 0.6 + down * 0.55, t + 0.1, Math.sign(to.x - x.get() || 1));
        await land([]);
      } else if (k === "skip") {
        const mx = (x.get() + to.x) / 2, my = (y.get() + to.y) / 2;
        await arc(mx, my, r * 0.7 + up * 0.3, t * 0.6);
        await squashTo(1.08, 0.9, 0.06);
        await arc(to.x, to.y, r * 0.6 + up * 0.3, t * 0.55);
        await land([r * 0.12]);
      } else {
        // drop: a small hop to the edge, then a straight gravity fall, two bounces
        if (down < r) {
          await arc(to.x, to.y, r * 0.6 + up * 0.7, t);
        } else {
          const x0 = x.get(), y0 = y.get();
          await arc(x0 + (to.x - x0) * 0.4, y0, r * 0.55, 0.28);
          await arc(to.x, to.y, 0, Math.min(0.6, 0.22 + Math.sqrt(down) / 45), 0, true);
        }
        await land([r * 0.3, r * 0.12]);
      }
      setMood("calm");
    } finally {
      busy.current = false;
    }
  };

  // the loader starts and ends from calm eyes looking ahead, so the hand-back matches exactly
  const setLoading = (on: boolean) => {
    setMood("calm");
    setReaction(null);
    gazeYaw.set(0);
    gazePitch.set(0);
    yawOff.set(0);
    pitchOff.set(0);
    eyeS.set(1);
    eyeY.set(1);
    setLoadingState(on);
  };

  /* Look at a spot on the page (an element), or back at the student with null. */
  const gaze = (yv: number, pv: number) => {
    animate(gazeYaw, yv, { type: "spring", stiffness: 120, damping: 18 });
    animate(gazePitch, pv, { type: "spring", stiffness: 120, damping: 18 });
  };
  const lookAt = (el: Element | null, point?: { x: number; y: number }) => {
    const home = root.current?.getBoundingClientRect();
    let yv = 0, pv = 0;
    if ((el || point) && home) {
      const b = el?.getBoundingClientRect();
      const px = point?.x ?? b!.left + b!.width / 2, py = point?.y ?? b!.top + b!.height / 2;
      const cx = home.left + home.width / 2 + x.get(), cy = home.top + home.height * 0.45 + y.get();
      const dx = px - cx, dy = py - cy;
      const reach = Math.max(260, size * 3.2);
      yv = Math.max(-1, Math.min(1, dx / reach)) * 0.34;
      pv = Math.max(-1, Math.min(1, -dy / reach)) * 0.26;
    }
    gaze(yv, pv);
  };

  /*
   * Peek pose: Cal gets in behind the top edge of a card, so only his top
   * shows, and looks down at what is on it. Each peek is varied, never the
   * same twice in a row:
   * - spot: left, centre or right along the edge, only where nothing above the
   *   edge would be covered (checked against the text and controls on the page);
   * - entry: a leap in from above, a dive behind the card and a slow rise at
   *   the spot, or a landing on the edge further along and a roll along it;
   * - pose: two hands, one hand with the head tilted, or chin on the edge.
   * With `point`, the hand nearer that thing then points at it.
   */
  const lastPeek = React.useRef<{ spot?: string; entry?: string; pose?: string }>({});
  const coversSomething = (r: { left: number; right: number; top: number; bottom: number }) => {
    if (r.left < 4 || r.right > window.innerWidth - 4) return true;
    const hit = (b: DOMRect) => b.width > 0 && b.height > 0 && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
    for (const el of document.querySelectorAll("button, a, input, textarea, select, [role=radio], [role=button]")) {
      if (root.current?.contains(el) || el.closest("[aria-hidden=true]")) continue;
      if (hit(el.getBoundingClientRect())) return true;
    }
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (!n.nodeValue?.trim() || root.current?.contains(n) || n.parentElement?.closest("[aria-hidden=true], .sr-only")) continue;
      range.selectNodeContents(n);
      for (const b of range.getClientRects?.() ?? []) if (hit(b)) return true;
    }
    return false;
  };

  const peekOver = async (el: Element | null, opts: { point?: Element | null; spot?: "left" | "centre" | "right"; entry?: "leap" | "dive" | "roll"; pose?: "hands" | "one" | "chin" } = {}) => {
    const home = root.current?.getBoundingClientRect();
    if (!el || !home || busy.current) return false;
    const b = el.getBoundingClientRect();
    const edge = b.top - home.top;
    const hc = home.left + home.width / 2;
    const m = size * 0.62 + 10;
    const spots = { left: b.left + m, centre: b.left + b.width / 2, right: b.right - m } as const;
    const pick = <T extends string>(list: T[], prev?: string) => (list.length > 1 ? pickOther(list, prev as T) : list[0]!);
    const pose = opts.pose ?? pick<"hands" | "one" | "chin">(["hands", "one", "chin"], lastPeek.current.pose);
    const show = pose === "chin" ? 0.76 : 0.84; // how much of him shows above the edge
    const box = (cx: number) => ({ left: cx - size * 0.56, right: cx + size * 0.56, top: b.top - size * show - 2, bottom: b.top - 1 });
    const free = (Object.keys(spots) as ("left" | "centre" | "right")[]).filter((k) => !coversSomething(box(spots[k])));
    // never over the question or anything else: with no free spot there is no peek (he points from his own row instead)
    if (!opts.spot && !free.length) return false;
    const spot = opts.spot ?? pick<"left" | "centre" | "right">(free, lastPeek.current.spot);
    const cx = spots[spot];
    // a roll needs a second free spot at least a body away to land on
    const rollFrom = (Object.keys(spots) as ("left" | "centre" | "right")[]).find((k) => k !== spot && free.includes(k) && Math.abs(spots[k] - cx) > size * 1.1);
    const entries: ("leap" | "dive" | "roll")[] = rollFrom ? ["leap", "dive", "roll"] : ["leap", "dive"];
    const entry = opts.entry === "roll" && !rollFrom ? "leap" : (opts.entry ?? pick(entries, lastPeek.current.entry));
    lastPeek.current = { spot, entry, pose };
    const tx = cx - hc;
    const ty = edge - size * show;
    const lean = pose === "one" ? (Math.random() < 0.5 ? -1 : 1) : 0;
    const restPose = () => {
      spread.set(pose === "chin" ? 0.4 : 0.68);
      handL.set(pose === "one" && lean > 0 ? 0 : 1); // one hand: he tilts away from the hand he lets go
      handR.set(pose === "one" && lean < 0 ? 0 : 1);
    };
    if (still) {
      restPose();
      x.set(tx);
      y.set(ty);
      line.set(edge);
      handsOn.set(1);
      return true;
    }
    busy.current = true;
    try {
      restPose();
      setMood("happy");
      await Promise.all([squashTo(1.08, 0.9, 0.14), run(eyeY, 0.7, { duration: 0.12 })]);
      if (entry === "leap") {
        // over the top, then down in behind the edge
        const above = ty - size * 0.34;
        const climb = Math.max(0, y.get() - above);
        await arc(tx, above, r * 1.4 + climb * 0.5 + Math.max(0, above - y.get()) * 0.35, Math.min(0.9, 0.5 + Math.hypot(tx - x.get(), above - y.get()) / 1500));
        line.set(edge);
        setMood("calm");
        void run(eyeY, [0.75, 1.05, 1], { duration: 0.4 });
        await Promise.all([run(y, ty, { duration: 0.2, ease: [0.5, 0, 0.9, 0.6] }), run(tiltBase, 0, { duration: 0.2 })]);
      } else if (entry === "dive") {
        // a dive in behind the card (the edge hides him as he goes down), then a slow rise, eyes first
        line.set(edge);
        const hidden = edge + 2; // fully behind the card
        const climb = Math.max(0, y.get() - ty);
        await arc(tx, hidden, r * 1.3 + climb * 0.5, Math.min(0.95, 0.55 + Math.hypot(tx - x.get(), hidden - y.get()) / 1500));
        tiltBase.set(0);
        roll.set(Math.round(roll.get() / 360) * 360);
        sx.set(1);
        sy.set(1);
        setMood("calm");
        gazePitch.set(-0.05);
        await wait(260);
        await Promise.all([run(y, ty, { duration: 0.75, ease: [0.25, 0.1, 0.25, 1] }), run(eyeY, [0.85, 1], { duration: 0.6 })]);
      } else {
        // land on the edge further along, then roll along it and sink in at the spot
        const sx0 = spots[rollFrom!] - hc;
        const on = edge - size * (107 / 110); // standing on the edge
        line.set(edge);
        await arc(sx0, on, r * 1.3 + Math.max(0, y.get() - on) * 0.5, Math.min(0.9, 0.5 + Math.hypot(sx0 - x.get(), on - y.get()) / 1500));
        await land([]);
        setMood("calm");
        const d = tx - sx0;
        const r0 = roll.get();
        const st = x.on("change", (v) => roll.set(r0 + degFor(v - sx0)));
        void run(tiltBase, [Math.sign(d) * 5, 0], { duration: 0.6 });
        await run(x, tx, { duration: Math.min(0.9, 0.35 + Math.abs(d) / 600), ease: [0.45, 0, 0.3, 1] });
        st();
        // the face settles upright as he sinks in
        await Promise.all([run(roll, Math.round(roll.get() / 360) * 360, { duration: 0.3, ease: "easeOut" }), run(y, ty, { duration: 0.28, ease: [0.4, 0, 0.6, 1] })]);
      }
      // hands come down on the edge; a little settle; eyes down at the card
      await Promise.all([run(handsOn, 1, { duration: 0.16 }), squashTo(pose === "chin" ? 1.08 : 1.06, pose === "chin" ? 0.93 : 0.95, 0.08).then(() => (pose === "chin" ? squashTo(1.04, 0.97, 0.12) : settle()))]);
      if (lean) void run(tiltBase, lean * 9, { type: "spring", stiffness: 200, damping: 16 });
      animate(gazePitch, -0.12, { type: "spring", stiffness: 120, damping: 18 }); // eyes down at the card
      if (opts.point) {
        busy.current = false;
        await pointAt(opts.point);
      }
      return true;
    } finally {
      busy.current = false;
    }
  };

  /* While peeking: the hand nearer the thing lets go, lifts, turns to it, and a finger slides out; two small pokes. */
  const pointAt = async (el: Element | null) => {
    const home = root.current?.getBoundingClientRect();
    if (!el || !home) return;
    const peeking = !Number.isNaN(line.get());
    const t = el.getBoundingClientRect();
    const tcx = t.left + Math.min(t.width / 2, 120), tcy = t.top + t.height / 2; // the start of it, where its words are
    const cx = home.left + home.width / 2 + x.get();
    const side = tcx < cx ? -1 : 1;
    // the hand's resting place: on the edge at his side when peeking, else beside his body
    const hx = cx + side * (peeking ? spread.get() * 0.5 : HAND_OUT) * size;
    const hy = home.top + (peeking ? line.get() - size * 0.12 : y.get() + size * 0.5) + size * 0.11;
    const lift = peeking ? -size * 0.16 : -size * 0.04;
    const shift = side * (peeking ? Math.min(size * 0.16, Math.abs(tcx - hx) * 0.2) : size * 0.06);
    const dx = tcx - (hx + shift), dy = tcy - (hy + lift);
    const n = Math.hypot(dx, dy) || 1;
    pokeDir.current = { x: dx / n, y: dy / n };
    const flip = dx < 0 ? -1 : 1;
    const deg = Math.max(-25, Math.min(32, (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI)); // kept near level so it reads as pointing, never dangling
    ptSide.set(side);
    ptFlip.set(flip);
    lookAt(el);
    if (still) {
      ptX.set(shift);
      ptY.set(lift);
      ptRot.set(deg);
      finger.set(1);
      gest.set(peeking ? 0 : 1);
      return;
    }
    const sp = { type: "spring", stiffness: 380, damping: 24 } as const;
    if (!peeking) void run(gest, 1, { duration: 0.14 });
    void run(tiltBase, side * 4, { type: "spring", stiffness: 200, damping: 18 }); // a small lean into it
    await Promise.all([run(ptY, lift, sp), run(ptX, shift, sp), run(ptRot, deg, sp), wait(90).then(() => run(finger, 1, { duration: 0.2, ease: [0.2, 0.8, 0.3, 1] }))]);
    for (let k = 0; k < 2; k++) await run(poke, [0, 1, 0], { duration: 0.26, ease: "easeInOut" });
  };
  const unpoint = async () => {
    if (!ptSide.get()) return;
    const sp = { type: "spring", stiffness: 420, damping: 30 } as const;
    void run(tiltBase, 0, sp);
    await Promise.all([run(finger, 0, { duration: 0.12 }), run(ptX, 0, sp), run(ptY, 0, sp), run(ptRot, 0, sp)]);
    if (gest.get() > 0) await run(gest, 0, { duration: 0.12 });
    ptSide.set(0);
  };

  /*
   * A big leap down to the chosen card, quick and varied: he lands on its top
   * edge at the empty right end (or, when that would cover text above it,
   * partly over the card's own right end), squashes, holds a beat, and leaps
   * home; `onTakeoff` fires as he pushes off, the moment to change the page. Each time the jump differs: a
   * high arc, a spinning flip, or a tall dive; and the landing either
   * sticks or bounces once. Always a tall arc. It takes over from any move
 * still running (a roll, dizziness), so it is never skipped.
   */
  const lastLeap = React.useRef<string>("");
  const bounceOn = async (el: Element | null, opts: { onLanded?: () => void; onTakeoff?: () => void } = {}) => {
    const home = root.current?.getBoundingClientRect();
    if (!el || !home) return false;
    // this leap always happens, even if another move (a roll, dizziness) is still running: it takes over from it
    rollOff.current?.();
    for (const v of [x, y, roll, sx, sy, tiltBase, phase]) v.stop();
    if (Math.abs(x.get()) > window.innerWidth / 2) x.jump(Math.sign(x.get()) * (window.innerWidth / 2)); // off the screen mid-roll: start from its edge
    roll.set(Math.round(roll.get() / 360) * 360);
    void run(amp, 0, { duration: 0.2 });
    void run(dizzy, 0, { duration: 0.2 });
    setReaction(null);
    const b = el.getBoundingClientRect();
    const cx = b.right - size * 0.56 - 8;
    const onEdge = { left: cx - size * 0.5, right: cx + size * 0.5, top: b.top - size * 0.98, bottom: b.top - 1 };
    const bottom = coversSomething(onEdge) ? b.bottom - 6 : b.top; // over the card's own empty right end if the edge isn't free
    const to = { x: cx - (home.left + home.width / 2), y: bottom - home.top - size * (107 / 110) };
    if (still) {
      opts.onLanded?.();
      opts.onTakeoff?.();
      return true;
    }
    busy.current = true;
    try {
      const kind = pickOther(["high", "flip", "dive"], lastLeap.current);
      lastLeap.current = kind;
      const bounce = Math.random() < 0.5;
      setMood(kind === "flip" ? "wow" : "happy");
      await Promise.all([squashTo(1.08, 0.9, 0.08), run(eyeY, 0.75, { duration: 0.08 })]);
      const drop = Math.max(0, to.y - y.get());
      // always a tall arc, so it reads as a big leap: high and floaty, a spinning flip, or a tall dive that drops fast
      const h = kind === "high" ? r * 2.6 + drop * 0.3 : kind === "flip" ? r * 2.2 + drop * 0.25 : r * 1.9 + drop * 0.2;
      await arc(to.x, to.y, h, kind === "high" ? 0.56 : kind === "flip" ? 0.52 : 0.44, kind === "flip" ? Math.sign(to.x - x.get() || 1) : 0);
      opts.onLanded?.();
      await land(bounce ? [r * 0.22] : []);
      setMood("happy");
      lookAt(el);
      await wait(380); // a beat on the answer, so you see where he landed
      lookAt(null);
      await Promise.all([squashTo(1.08, 0.9, 0.07), run(eyeY, 0.75, { duration: 0.07 })]);
      opts.onTakeoff?.(); // the page can change now: he is already on his way home
      await arc(0, 0, r * 1.2 + Math.max(0, y.get()) * 0.35, 0.5);
      await land([r * 0.12]);
      setMood("calm");
    } finally {
      busy.current = false;
    }
    return true;
  };

  /* A wave from wherever he is: one hand comes out beside him and waves twice. */
  const wave = async (side: -1 | 1 = 1) => {
    if (still || busy.current || ptSide.get()) return;
    busy.current = true;
    try {
      ptSide.set(side);
      ptFlip.set(side);
      setMood("happy");
      const peeking = !Number.isNaN(line.get());
      if (!peeking) await run(gest, 1, { duration: 0.12 });
      await Promise.all([run(ptY, -size * (peeking ? 0.22 : 0.16), { type: "spring", stiffness: 380, damping: 22 }), run(ptRot, -55, { duration: 0.18 })]);
      await run(ptRot, [-55, -25, -60, -25, -50], { duration: 0.9, ease: "easeInOut" });
      await Promise.all([run(ptY, 0, { duration: 0.18 }), run(ptRot, 0, { duration: 0.18 })]);
      if (!peeking) await run(gest, 0, { duration: 0.12 });
      ptSide.set(0);
      setMood("calm");
    } finally {
      busy.current = false;
    }
  };

  /*
   * Out of the peek in one move: the hands press on the edge, he pushes off
   * and leaps (or flips) to `to`. `onLift` fires at the push-off, so a page can
   * change under him while he is in the air and he lands as it settles.
   */
  const leaveTo = async (to: { x: number; y: number }, opts: { onLift?: () => void } = {}) => {
    const fromPeek = !Number.isNaN(line.get());
    if (still || !fromPeek) {
      opts.onLift?.();
      handsOn.set(0);
      line.set(Number.NaN);
      ptSide.set(0);
      finger.set(0);
      if (still) {
        x.set(to.x);
        y.set(to.y);
      } else await jumpTo(to);
      return;
    }
    await unpoint();
    busy.current = true;
    try {
      const k = pickOther(["leap", "leap", "flip"] as CalJourney[], last.current.journey === "flip" ? "flip" : undefined);
      last.current.journey = k;
      setMood(k === "flip" ? "wow" : "happy");
      // press: hands push down on the edge, body squashes, eyes squint
      await Promise.all([run(press, 0.78, { duration: 0.1 }), squashTo(1.08, 0.9, 0.12), run(eyeY, 0.72, { duration: 0.1 }), run(tiltBase, 0, { duration: 0.12 })]);
      opts.onLift?.();
      void run(press, 1, { duration: 0.2 });
      void run(handsOn, 0, { duration: 0.14 });
      const edge = line.get();
      const clear = y.on("change", (v) => v + size * 1.04 <= edge && line.set(Number.NaN)); // let go of the clip once clear of the edge
      const up = Math.max(0, y.get() - to.y);
      const dist = Math.hypot(to.x - x.get(), to.y - y.get());
      await arc(to.x, to.y, r * 1.1 + up * 0.55, Math.min(0.85, 0.46 + dist / 1500), k === "flip" ? Math.sign(to.x - x.get() || 1) : 0);
      clear();
      line.set(Number.NaN);
      spread.set(0.68);
      handL.set(1);
      handR.set(1);
      await land(k === "flip" ? [] : [r * 0.16]);
      setMood("calm");
    } finally {
      busy.current = false;
    }
  };

  /* Out of the peek pose in place: hands off, a pop up out from behind the edge. */
  const unpeek = async () => {
    if (Number.isNaN(line.get())) return;
    await unpoint();
    if (still) {
      handsOn.set(0);
      line.set(Number.NaN);
      return;
    }
    await run(handsOn, 0, { duration: 0.1 });
    await squashTo(1.08, 0.9, 0.08);
    void run(tiltBase, 0, { duration: 0.18 });
    await run(y, y.get() - size * 0.38, { duration: 0.18, ease: [0.2, 0.7, 0.3, 1] });
    line.set(Number.NaN);
    await squashTo(1, 1, 0.06);
  };

  /*
   * Where Cal can stand next to an element without covering anything: in the
   * free space to its right (or left), resting on the same baseline. Returns
   * null when there is no free gutter (most phones): then Cal stays where he
   * is and looks at it instead. Cal never lands on top of text or buttons.
   */
  const offsetBeside = (el: Element | null) => {
    const home = root.current?.getBoundingClientRect();
    if (!el || !home) return null;
    const b = el.getBoundingClientRect();
    const need = size + 16;
    const vw = window.innerWidth;
    const bottom = b.bottom - home.bottom; // stand on the element's baseline
    if (vw - b.right >= need) return { x: b.right + 8 + size / 2 - (home.left + home.width / 2), y: bottom };
    if (b.left >= need) return { x: b.left - 8 - size / 2 - (home.left + home.width / 2), y: bottom };
    return null;
  };
  const offsetOnto = offsetBeside;

  /* Cal's own lane: the empty row he lives in. Returns the offset of its right or left end. */
  const laneEnd = (side: -1 | 1) => {
    const home = root.current?.getBoundingClientRect();
    if (!home) return null;
    const lane = root.current?.closest("[data-cal-lane]")?.getBoundingClientRect() ?? { left: 12, right: window.innerWidth - 12 };
    const cx = home.left + home.width / 2;
    const to = side > 0 ? lane.right - size / 2 - 4 : lane.left + size / 2 + 4;
    return Math.abs(to - cx) < size ? null : { x: to - cx, y: 0 };
  };

  return { root, x, y, sx, sy, tilt, roll, turnYaw, turnPitch, dizzy, eyeS, eyeY, reaction, mood, setMood, loading, setLoading, play, jumpTo, lookAt, gaze, offsetOnto, offsetBeside, laneEnd, peekOver, unpeek, leaveTo, pointAt, unpoint, wave, bounceOn, gest, line, handsOn, handL, handR, spread, press, ptSide, ptX, ptY, ptRot, ptFlip, finger, poke, pokeDir, size, busy };
}

/* A tiny driver for a 0..1 progress with a listener, without a React hook. */
function progress() {
  let fn: ((v: number) => void) | undefined;
  return {
    on(f: (v: number) => void) {
      fn = f;
      return () => (fn = undefined);
    },
    go(duration: number) {
      return new Promise<void>((res) => {
        animate(0, 1, { duration, ease: "linear", onUpdate: (v) => fn?.(v), onComplete: () => res() });
      });
    },
  };
}

export type CalStageState = ReturnType<typeof useCalStage>;

export function CalStage({ stage, follow = true, behind, className, title }: { stage: CalStageState; follow?: boolean; behind?: boolean; className?: string; title?: string }) {
  const { root, x, y, sx, sy, tilt, roll, turnYaw, turnPitch, dizzy, eyeS, eyeY, line, reaction, mood, loading, size } = stage;
  // contact shadow: stays on the ground while Cal is in the air nearby, fades on long trips
  const shadowScale = useTransform(y, [-size, 0, size], [0.55, 1, 0.55]);
  const shadowOpacity = useTransform(y, [-size, 0, size], [0.3, 1, 0]);
  // the peek pose: everything below the card's edge is hidden behind the card
  // The clip sits on a layer that never moves, tilts or squashes, so the cut is always the card's own straight top edge.
  const clip = useTransform(() => {
    const l = line.get();
    if (Number.isNaN(l)) return "none";
    const far = 4000;
    return `inset(-${far}px -${far}px ${(size * 1.04 - l).toFixed(1)}px -${far}px)`;
  });
  // hands: on the card's edge when peeking, else beside his body (hidden until he gestures)
  const handsTop = useTransform(() => (Number.isNaN(line.get()) ? y.get() + size * 0.5 : line.get() - size * 0.12));
  // behind a card there is no ground to bounce light up onto his underside, so that pale rim goes
  const bounce = useTransform(() => (behind ? 0 : Number.isNaN(line.get()) ? 1 : Math.min(1, Math.max(0, (line.get() - y.get() - size * 1.04) / (size * 0.2)))));
  const uid = "st" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    // z-[60]: Cal is above every page layer (sticky header, cards, sheets' backdrops stay above at z-[70]+), so a leap is never hidden
    <div ref={root} className={cn("relative z-[60] inline-grid place-items-center", className)} style={{ width: size, height: size * 1.04 }}>
      <motion.span
        aria-hidden
        className="absolute bottom-0 left-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(7,40,60,0.22),transparent)]"
        style={{ width: size * 0.66, height: size * 0.12, x, translateX: "-50%", scale: shadowScale, opacity: shadowOpacity }}
      />
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
      <motion.div className="absolute top-0 left-0" style={{ x, y, scaleX: sx, scaleY: sy, rotate: tilt, transformOrigin: "50% 95%" }}>
        <Cal
          size={size}
          shadow={false}
          follow={follow && !loading}
          alive
          mood={mood}
          react={reaction}
          roll={roll}
          turn={{ yaw: turnYaw, pitch: turnPitch }}
          dizzy={dizzy}
          eyeSize={{ s: eyeS, y: eyeY }}
          bounce={bounce}
          loading={loading}
          title={title}
        />
      </motion.div>
      </motion.div>
      <HandSlot stage={stage} side={-1} top={handsTop} id={uid + "l"} />
      <HandSlot stage={stage} side={1} top={handsTop} id={uid + "r"} />
    </div>
  );
}

/* One of Cal's hands in the peek pose: on the edge at his side, or pointing. */
function HandSlot({ stage, side, top, id }: { stage: CalStageState; side: -1 | 1; top: MotionValue<number>; id: string }) {
  const { x, size, spread, handsOn, handL, handR, press, ptSide, ptX, ptY, ptRot, ptFlip, finger, poke, pokeDir, gest, line } = stage;
  const w = Math.round(size * 0.32);
  const act = () => ptSide.get() === side;
  const peeking = () => !Number.isNaN(line.get());
  const on = useTransform(() => (peeking() ? handsOn.get() * (act() ? 1 : side < 0 ? handL.get() : handR.get()) : act() ? gest.get() : 0));
  const sc = useTransform(on, [0, 1], [0.6, 1]);
  const tx = useTransform(() => x.get() + size / 2 + side * (peeking() ? spread.get() * 0.5 : HAND_OUT) * size - w / 2 + (act() ? ptX.get() + poke.get() * pokeDir.current.x * size * 0.06 : 0));
  const ty = useTransform(() => (act() ? ptY.get() + poke.get() * pokeDir.current.y * size * 0.06 : 0));
  const rot = useTransform(() => (act() ? ptRot.get() : 0));
  const big = useTransform(() => (act() ? 1 + 0.08 * finger.get() : 1)); // the pointing hand comes forward a little
  const scX = useTransform(() => (act() ? ptFlip.get() : 1) * sc.get() * big.get());
  const scY = useTransform(() => sc.get() * big.get() * (act() ? 1 : press.get()));
  const fing = useTransform(() => (act() ? finger.get() : 0));
  const grip = useTransform((): number => (peeking() && !act() ? 1 : 0));
  return (
    <motion.div aria-hidden className="pointer-events-none absolute left-0" style={{ top, x: tx, y: ty, rotate: rot, scaleX: scX, scaleY: scY, opacity: on, originY: 0.85 }}>
      <CalHand id={id} w={w} finger={fing} grip={grip} />
    </motion.div>
  );
}

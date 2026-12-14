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
  const handsOn = useMotionValue(0); // eye size: bigger for excitement and surprise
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
      run(eyeS, 1.1, { duration: 0.2 }),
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
    await squashTo(1.12, 0.86, 0.07);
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
  const rollWith = async (go: (jump: (to: number) => void) => Promise<unknown>) => {
    let x0 = x.get(), r0 = roll.get();
    const off = x.on("change", (v) => roll.set(r0 + degFor(v - x0)));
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
      void run(eyeS, [1, 0.85, 1.18, 1.08], { duration: 0.6, times: [0, 0.3, 0.55, 1] });
      await squashTo(1.12, 0.84, 0.18);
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
      await Promise.all([squashTo(1.08, 0.88, 0.28), run(pitchOff, -0.08, { duration: 0.28 })]);
      await wait(260);
      await Promise.all([squashTo(0.97, 1.04, 0.14), run(y, -r * 0.12, { duration: 0.16, ease: "easeOut" }), run(pitchOff, 0.04, { duration: 0.2 })]);
      await Promise.all([run(y, 0, { duration: 0.16 }), run(pitchOff, 0, { duration: 0.3 })]);
      await settle();
      await wait(300);
    } else if (k === "excited") {
      // big eager eyes and a tall stretch with a happy shimmy: no little hops
      setMood("excited");
      await Promise.all([run(eyeS, [1, 1.24, 1.16], { duration: 0.35 }), run(sx, 0.9, { duration: 0.22 }), run(sy, 1.12, { duration: 0.22 }), run(pitchOff, 0.16, { duration: 0.25 })]);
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
      await Promise.all([run(sx, 0.9, { duration: 0.45, ease: "easeInOut" }), run(sy, 1.12, { duration: 0.45, ease: "easeInOut" }), run(pitchOff, 0.22, { duration: 0.45 })]);
      setMood("content");
      await wait(300);
      await Promise.all([run(sx, 1.06, { duration: 0.18 }), run(sy, 0.93, { duration: 0.18 }), run(pitchOff, 0, { duration: 0.4 })]);
      await settle();
    }
    setMood("calm");
  };

  const play = async (move: CalMove, opts: { away?: number; dir?: -1 | 1; gap?: number } = {}) => {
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
        await Promise.all([squashTo(1.12, 0.84, 0.14), run(eyeY, 0.7, { duration: 0.12 })]);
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
          void dizzySpell();
          await run(x, 0, { type: "spring", stiffness: 110, damping: 6 });
        });
        await wait(1300);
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
      await Promise.all([squashTo(1.12, 0.84, 0.14), run(eyeY, 0.7, { duration: 0.12 })]);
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
   * Peek pose: a big leap over whatever is between, then Cal drops in behind
   * the top edge of a card (his lower part hidden by it), puts his hands on the
   * edge and looks down at what is on it. Only his top shows above the edge.
   */
  const peekOver = async (el: Element | null, side: "right" | "left" = "right") => {
    const home = root.current?.getBoundingClientRect();
    if (!el || !home || busy.current) return false;
    const b = el.getBoundingClientRect();
    const edge = b.top - home.top;
    const cx = side === "right" ? b.right - size * 0.62 - 10 : b.left + size * 0.62 + 10;
    const tx = cx - (home.left + home.width / 2);
    const ty = edge - size * 0.84; // most of him shows above the edge, eyes well clear of it
    if (still) {
      x.set(tx);
      y.set(ty);
      line.set(edge);
      handsOn.set(1);
      return true;
    }
    busy.current = true;
    try {
      setMood("happy");
      await Promise.all([squashTo(1.12, 0.84, 0.14), run(eyeY, 0.7, { duration: 0.12 })]);
      const above = ty - size * 0.34;
      const climb = Math.max(0, y.get() - above);
      await arc(tx, above, r * 1.4 + climb * 0.5 + Math.max(0, above - y.get()) * 0.35, Math.min(0.9, 0.5 + Math.hypot(tx - x.get(), above - y.get()) / 1500));
      // drop in behind the edge, hands come down on it
      line.set(edge);
      setMood("calm");
      void run(eyeY, [0.75, 1.05, 1], { duration: 0.4 });
      await Promise.all([run(y, ty, { duration: 0.2, ease: [0.5, 0, 0.9, 0.6] }), run(tiltBase, 0, { duration: 0.2 })]);
      await Promise.all([run(handsOn, 1, { duration: 0.16 }), squashTo(1.06, 0.95, 0.08).then(settle)]);
      animate(gazePitch, -0.12, { type: "spring", stiffness: 120, damping: 18 }); // eyes down at the card
      return true;
    } finally {
      busy.current = false;
    }
  };

  /* Out of the peek pose: hands off, a pop up out from behind the edge. Then Cal is free to leap or roll. */
  const unpeek = async () => {
    if (Number.isNaN(line.get())) return;
    if (still) {
      handsOn.set(0);
      line.set(Number.NaN);
      return;
    }
    await run(handsOn, 0, { duration: 0.1 });
    await squashTo(1.08, 0.9, 0.08);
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

  return { root, x, y, sx, sy, tilt, roll, turnYaw, turnPitch, dizzy, eyeS, eyeY, reaction, mood, setMood, loading, setLoading, play, jumpTo, lookAt, gaze, offsetOnto, offsetBeside, laneEnd, peekOver, unpeek, line, handsOn, size, busy };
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

export function CalStage({ stage, follow = true, className, title }: { stage: CalStageState; follow?: boolean; className?: string; title?: string }) {
  const { root, x, y, sx, sy, tilt, roll, turnYaw, turnPitch, dizzy, eyeS, eyeY, line, handsOn, reaction, mood, loading, size } = stage;
  // contact shadow: stays on the ground while Cal is in the air nearby, fades on long trips
  const shadowScale = useTransform(y, [-size, 0, size], [0.55, 1, 0.55]);
  const shadowOpacity = useTransform(y, [-size, 0, size], [0.3, 1, 0]);
  // the peek pose: everything below the card's edge is hidden behind the card
  const clip = useTransform(() => {
    const l = line.get();
    if (Number.isNaN(l)) return "none";
    const cut = Math.max(0, size * 1.04 - (l - y.get()));
    return `inset(-${size}px -${size}px ${cut.toFixed(1)}px -${size}px)`;
  });
  const handsTop = useTransform(() => (Number.isNaN(line.get()) ? 0 : line.get() - size * 0.12));
  const handsScale = useTransform(handsOn, [0, 1], [0.6, 1]);
  const uid = "st" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div ref={root} className={cn("relative z-30 inline-grid place-items-center", className)} style={{ width: size, height: size * 1.04 }}>
      <motion.span
        aria-hidden
        className="absolute bottom-0 left-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(7,40,60,0.22),transparent)]"
        style={{ width: size * 0.66, height: size * 0.12, x, translateX: "-50%", scale: shadowScale, opacity: shadowOpacity }}
      />
      <motion.div className="absolute top-0 left-0" style={{ x, y, scaleX: sx, scaleY: sy, rotate: tilt, transformOrigin: "50% 95%", clipPath: clip }}>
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
          loading={loading}
          title={title}
        />
      </motion.div>
      <motion.div aria-hidden className="pointer-events-none absolute left-0 flex justify-between" style={{ top: handsTop, x, width: size, opacity: handsOn, scale: handsScale }}>
        <CalHand id={uid + "l"} w={Math.round(size * 0.32)} />
        <CalHand id={uid + "r"} w={Math.round(size * 0.32)} />
      </motion.div>
    </div>
  );
}

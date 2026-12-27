"use client";

/*
 * Cal peeking over the top edge of a card, holding on with two small hands.
 * Wrap a card: <CalPeek><Card>…</Card></CalPeek>. Cal stands behind the card
 * (the card hides his lower half) and only ever shows above its edge, so he
 * never covers what is on it.
 *
 * Planned, not random: he rises when the card first appears, glances at the
 * card's content and then at you; he follows the pointer while it is over the
 * card; a tap on him makes him duck and pop back up. After a long quiet he
 * ducks and peeks once more. Reduced motion: he is simply there.
 *
 * The hands are minimal: two small rounded mitts in Cal's own glass colour,
 * lit from the top-left like the ball, gripping the edge in front of the card.
 */
import * as React from "react";
import { animate, motion, motionValue, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { Cal, type CalMood } from "./cal";
import { cn } from "@/lib/utils";

/*
 * A hand: one flat, soft mitt in Cal's own tangerine, shaded a touch darker
 * toward the bottom like the lower half of his ball. No outline, no
 * highlight, no rim, so it reads as part of him. With `finger` (0..1) one
 * rounded finger slides out of the mitt to the right (mirror the hand to point
 * left). Palm and finger share one gradient, so there is no seam between them.
 * Pointing, the mitt closes into a rounded fist and the finger (half the
 * fist's height, rounded) reaches about two thirds of a fist past it: a
 * plain one-finger point, no thumb.
 */
export function CalHand({ id, w = 20, finger, grip }: { id: string; w?: number; finger?: MotionValue<number>; grip?: MotionValue<number> }) {
  const f = finger ?? ZERO;
  const shade = useTransform(() => (grip ? grip.get() : 1) * (1 - f.get()) * 0.16); // a shadow on the edge only while the hand rests on it
  // pointing: the flat mitt closes into a rounded fist (narrower, a touch taller) as the finger comes out
  const px = useTransform(f, [0, 1], [1, 3.4]);
  const py = useTransform(f, [0, 1], [2, 1.2]);
  const pw = useTransform(f, [0, 1], [18, 13.2]);
  const ph = useTransform(f, [0, 1], [10.4, 12]);
  const pr = useTransform(f, [0, 1], [5.2, 5.6]);
  return (
    <svg viewBox="0 0 20 14" width={w} height={(w * 14) / 20} aria-hidden="true" className="block overflow-visible">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="13">
          <stop offset="0" stopColor="#FF9A4D" />
          <stop offset="1" stopColor="#EE6A0E" />
        </linearGradient>
      </defs>
      <motion.ellipse cx="10" cy="12.9" rx="7.6" ry="1.2" fill="#2B1203" style={{ opacity: shade }} />
      {finger && <motion.rect x="9" y="2.4" width="16" height="5.8" rx="2.9" fill={`url(#${id})`} style={{ scaleX: f, originX: 0, transformBox: "fill-box" }} />}
      <motion.rect x={px} y={py} width={pw} height={ph} rx={pr} fill={`url(#${id})`} />
    </svg>
  );
}
const ZERO = motionValue(0);

type Rise = "spring" | "slow" | "pop";

export function CalPeek({
  children,
  size = 64,
  side = "right",
  cal,
  className,
}: {
  children: React.ReactNode;
  size?: number;
  side?: "left" | "right";
  cal?: React.ReactNode; // your own Cal (e.g. a CalStage with planned reactions) in place of the built-in one
  className?: string;
}) {
  const still = useReducedMotion();
  const uid = "peek" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const hidden = size * 0.7;
  const rise = useMotionValue(still ? 0 : hidden); // 0 = peeking, larger = hidden behind the card
  const slide = useMotionValue(0); // where along the edge he peeks, px from his home corner (toward the middle)
  const tilt = useMotionValue(0);
  const faceRoll = useMotionValue(0);
  const handsOp = useTransform(rise, [0, size * 0.4], [1, 0]); // the hands let go as he sinks
  // pointing: the hand nearer the thing lets go, lifts, turns to it, and a finger slides out
  const pt = { side: useMotionValue(0), x: useMotionValue(0), y: useMotionValue(0), rot: useMotionValue(0), flip: useMotionValue(1), finger: useMotionValue(0), poke: useMotionValue(0) };
  const pokeDir = React.useRef({ x: 0, y: 0 });
  const [look, setLook] = React.useState<{ x: number; y: number } | undefined>({ x: 0, y: -0.35 });
  const [mood, setMood] = React.useState<CalMood>("calm");
  const busy = React.useRef(false);
  const last = React.useRef<{ spot?: number; rise?: Rise }>({});
  const box = React.useRef<HTMLDivElement>(null);
  const show = size * 0.76; // how much of Cal shows above the edge: eyes well clear of it
  const dirIn = side === "right" ? -1 : 1; // toward the middle of the card

  // a few spots along the edge, from his corner toward the middle; never the same one twice in a row
  const nextSpot = () => {
    const w = box.current?.offsetWidth ?? 0;
    const room = Math.max(0, w - 56 - size * 1.6);
    const spots = room > size * 0.6 ? [0, room * 0.45, room] : [0];
    const pool = spots.filter((_, n) => n !== last.current.spot);
    const n = spots.indexOf(pool[Math.floor(Math.random() * pool.length)] ?? 0);
    last.current.spot = n;
    return spots[n]! * dirIn;
  };
  const nextRise = (): Rise => {
    const pool = (["spring", "slow", "pop"] as Rise[]).filter((r) => r !== last.current.rise);
    return (last.current.rise = pool[Math.floor(Math.random() * pool.length)]!);
  };

  const point = React.useCallback(async () => {
    const card = box.current?.querySelector("[data-cal-point]");
    const b = box.current?.getBoundingClientRect();
    if (!card || !b || still) return;
    const t = card.getBoundingClientRect();
    const tcx = t.left + Math.min(t.width / 2, 110), tcy = t.top + t.height / 2;
    const calCx = (side === "right" ? b.right - 28 - size / 2 : b.left + 28 + size / 2) + slide.get();
    const s = tcx < calCx ? -1 : 1;
    const w = size * 0.32;
    const lift = -size * 0.16;
    const hx = calCx + s * (size / 2 - w / 2);
    const hy = b.top + show - size * 0.12 + size * 0.11 + lift;
    const dx = tcx - hx, dy = tcy - hy;
    const n = Math.hypot(dx, dy) || 1;
    pokeDir.current = { x: dx / n, y: dy / n };
    pt.side.set(s);
    pt.flip.set(dx < 0 ? -1 : 1);
    setLook({ x: Math.max(-1, Math.min(1, dx / 220)), y: Math.max(-1, Math.min(1, -dy / 220)) });
    const sp = { type: "spring", stiffness: 380, damping: 24 } as const;
    const deg = Math.max(-25, Math.min(32, (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI)); // kept near level so it reads as pointing, never dangling
    animate(pt.y, lift, sp);
    animate(pt.x, s * size * 0.08, sp);
    animate(pt.rot, deg, sp);
    await new Promise((r) => setTimeout(r, 90));
    await animate(pt.finger, 1, { duration: 0.2, ease: [0.2, 0.8, 0.3, 1] });
    for (let k = 0; k < 2; k++) await animate(pt.poke, [0, 1, 0], { duration: 0.26, ease: "easeInOut" });
    await new Promise((r) => setTimeout(r, 1100));
    const back = { type: "spring", stiffness: 420, damping: 30 } as const;
    animate(pt.finger, 0, { duration: 0.12 });
    animate(pt.x, 0, back);
    animate(pt.rot, 0, back);
    await animate(pt.y, 0, back);
    pt.side.set(0);
  }, [side, size, show, slide, still]); // eslint-disable-line react-hooks/exhaustive-deps

  const peek = React.useCallback(async () => {
    if (still || busy.current) return;
    busy.current = true;
    slide.set(nextSpot());
    const how = nextRise();
    const lean = Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? -7 : 7;
    tilt.set(0);
    setLook({ x: 0, y: -0.35 }); // eyes on the card as he comes up
    if (how === "slow") {
      // a slow rise, eyes first, like a periscope
      await animate(rise, 0, { duration: 0.8, ease: [0.25, 0.1, 0.25, 1] });
    } else if (how === "pop") {
      // a quick pop up with a little wobble
      await animate(rise, 0, { type: "spring", stiffness: 520, damping: 11 });
      void animate(tilt, [0, -6, 4, 0], { duration: 0.45 });
    } else {
      await animate(rise, 0, { type: "spring", stiffness: 260, damping: 17 });
    }
    if (lean) void animate(tilt, lean, { type: "spring", stiffness: 200, damping: 16 });
    await new Promise((r) => setTimeout(r, 450));
    await point();
    setLook(undefined); // then at you
    void animate(tilt, 0, { type: "spring", stiffness: 200, damping: 18 });
    busy.current = false;
  }, [rise, still, point]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    const t = window.setTimeout(peek, 500);
    return () => clearTimeout(t);
  }, [peek]);

  /* A wave: the nearer hand lets go of the edge and waves. */
  const wave = async () => {
    const s = side === "right" ? -1 : 1; // the hand toward the middle of the card
    pt.side.set(s);
    pt.flip.set(s);
    setMood("happy");
    await Promise.all([animate(pt.y, -size * 0.24, { type: "spring", stiffness: 380, damping: 22 }), animate(pt.rot, -55, { duration: 0.18 })]);
    await animate(pt.rot, [-55, -25, -60, -25, -50], { duration: 0.9, ease: "easeInOut" });
    await Promise.all([animate(pt.y, 0, { duration: 0.18 }), animate(pt.rot, 0, { duration: 0.18 })]);
    pt.side.set(0);
    setMood("calm");
  };

  // Quiet time: every 25 to 40 s one move, never the same twice in a row: a wave, a look
  // around, a point at the task, or a duck and a peek from another spot along the edge.
  React.useEffect(() => {
    if (still) return;
    let cancelled = false;
    let last: string | undefined;
    let t = 0;
    const next = () => {
      if (cancelled) return;
      t = window.setTimeout(async () => {
        if (cancelled) return;
        if (!busy.current && document.visibilityState === "visible") {
          const moves = ["wave", "look", "repeek", ...(box.current?.querySelector("[data-cal-point]") ? ["point"] : [])].filter((m) => m !== last);
          const m = moves[Math.floor(Math.random() * moves.length)]!;
          last = m;
          busy.current = true;
          if (m === "wave") await wave();
          else if (m === "point") await point();
          else if (m === "look") {
            const s = Math.random() < 0.5 ? -1 : 1;
            setLook({ x: s, y: 0.1 });
            await new Promise((r) => setTimeout(r, 700));
            if (cancelled) return;
            setLook({ x: -s, y: 0.2 });
            await new Promise((r) => setTimeout(r, 800));
            if (cancelled) return;
            setLook(undefined);
          } else {
            await animate(rise, hidden, { duration: 0.25, ease: "easeIn" });
            if (cancelled) return;
            busy.current = false;
            await new Promise((r) => setTimeout(r, 700));
            if (cancelled) return;
            await peek();
          }
          if (cancelled) return;
          busy.current = false;
        }
        if (!cancelled) next();
      }, 25000 + Math.random() * 15000);
    };
    next();
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [peek, rise, hidden, still]); // eslint-disable-line react-hooks/exhaustive-deps

  // a tap on him: a duck and giggle, a happy spin, or a wave, never the same twice in a row
  const lastTap = React.useRef<string>("");
  const duck = async () => {
    if (still || busy.current) return;
    busy.current = true;
    const pool = ["duck", "spin", "wave"].filter((m) => m !== lastTap.current);
    const m = (lastTap.current = pool[Math.floor(Math.random() * pool.length)]!);
    if (m === "duck") {
      setMood("giggle");
      await animate(rise, size * 0.5, { duration: 0.16, ease: "easeIn" });
      await animate(rise, 0, { type: "spring", stiffness: 420, damping: 14 });
    } else if (m === "spin") {
      setMood("happy");
      await animate(rise, -size * 0.12, { duration: 0.16, ease: "easeOut" });
      await animate(faceRoll, [0, 360], { duration: 0.55, ease: [0.4, 0, 0.2, 1] }); // the face turns round inside the glass, the light stays
      faceRoll.set(0);
      await animate(rise, 0, { type: "spring", stiffness: 420, damping: 16 });
    } else await wave();
    setMood("calm");
    busy.current = false;
  };

  return (
    <div
      ref={box}
      className={cn("relative", className)}
      style={{ paddingTop: show }}
      onPointerMove={(e) => {
        if (busy.current || cal) return;
        const b = box.current?.getBoundingClientRect();
        if (!b) return;
        const cx = (side === "right" ? b.right - 28 - size / 2 : b.left + 28 + size / 2) + slide.get();
        setLook({ x: Math.max(-1, Math.min(1, (e.clientX - cx) / 260)), y: Math.max(-1, Math.min(1, -(e.clientY - b.top) / 220)) });
      }}
      onPointerLeave={() => !busy.current && setLook(undefined)}
    >
      {/* Cal behind the card: his box ends at the card's top edge plus his hidden half */}
      <motion.div className={cn("absolute top-0 z-0", cal ? "overflow-x-visible overflow-y-clip" : "overflow-hidden", side === "right" ? "right-7" : "left-7")} style={{ x: slide, width: size, height: show + 4, top: cal ? -size : 0, paddingTop: cal ? size : 0, boxSizing: "content-box" }}>
        {cal ? (
          <motion.div style={{ y: rise, rotate: tilt, originY: 1 }}>{cal}</motion.div>
        ) : (
          <motion.button type="button" aria-label="Cal" onClick={duck} className="block cursor-pointer outline-none" style={{ y: rise, rotate: tilt, originY: 1 }}>
            <Cal size={size} shadow={false} alive look={look} mood={mood} roll={faceRoll} bounce={ZERO} />
          </motion.button>
        )}
      </motion.div>
      <div className="relative z-10">{children}</div>
      {/* the hands grip the edge in front of the card; they let go and sink with Cal, never over the content */}
      <motion.div aria-hidden className={cn("pointer-events-none absolute top-0 z-20", side === "right" ? "right-7" : "left-7")} style={{ x: slide, width: size, height: show + 6 }}>
        <motion.div className="absolute inset-x-0" style={{ top: show - size * 0.12, opacity: handsOp }}>
          <PeekHand pt={pt} pokeDir={pokeDir} s={-1} size={size} id={uid + "l"} />
          <PeekHand pt={pt} pokeDir={pokeDir} s={1} size={size} id={uid + "r"} />
        </motion.div>
      </motion.div>
    </div>
  );
}

type Pt = Record<"side" | "x" | "y" | "rot" | "flip" | "finger" | "poke", MotionValue<number>>;
function PeekHand({ pt, pokeDir, s, size, id }: { pt: Pt; pokeDir: React.RefObject<{ x: number; y: number }>; s: -1 | 1; size: number; id: string }) {
  const w = Math.round(size * 0.32);
  const act = () => pt.side.get() === s;
  const x = useTransform(() => (act() ? pt.x.get() + pt.poke.get() * pokeDir.current.x * size * 0.06 : 0));
  const y = useTransform(() => (act() ? pt.y.get() + pt.poke.get() * pokeDir.current.y * size * 0.06 : 0));
  const rotate = useTransform(() => (act() ? pt.rot.get() : 0));
  const big = useTransform(() => (act() ? 1 + 0.15 * pt.finger.get() : 1)); // the pointing hand comes forward a little
  const scaleX = useTransform(() => (act() ? pt.flip.get() : 1) * big.get());
  const scaleY = big;
  const finger = useTransform(() => (act() ? pt.finger.get() : 0));
  const grip = useTransform((): number => (act() ? 0 : 1));
  return (
    <motion.div className={cn("absolute top-0", s < 0 ? "left-0" : "right-0")} style={{ x, y, rotate, scaleX, scaleY, originY: 0.85 }}>
      <CalHand id={id} w={w} finger={finger} grip={grip} />
    </motion.div>
  );
}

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
 * A hand: one soft rounded nub in Cal's own glass, lit from the top-left like
 * the ball, with a faint contact shadow where it presses on the edge. When
 * `finger` (0..1) is above 0, one short capsule finger slides out of the mitt
 * toward the right (mirror the hand to point left). No thumb, no outlines.
 */
export function CalHand({ id, w = 20, finger }: { id: string; w?: number; finger?: MotionValue<number> }) {
  const h = w * 0.62;
  const grip = useTransform(finger ?? ZERO, [0, 1], [0.14, 0]); // the contact shadow goes when the hand lifts
  return (
    <svg viewBox="0 0 20 14" width={w} height={h * 1.13} aria-hidden="true" className="block overflow-visible">
      <defs>
        <radialGradient id={id} cx="32%" cy="22%" r="90%">
          <stop offset="0" stopColor="#A6ECF8" />
          <stop offset=".45" stopColor="#4FCDE8" />
          <stop offset="1" stopColor="#0E9CC2" />
        </radialGradient>
        <linearGradient id={id + "f"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FDDF2" />
          <stop offset="1" stopColor="#1BAFD3" />
        </linearGradient>
      </defs>
      <motion.ellipse cx="10" cy="12.6" rx="8.4" ry="1.4" fill="#0A2742" style={{ opacity: grip }} />
      {finger && (
        <motion.g style={{ scaleX: finger, originX: 0, originY: 0.5, transformBox: "fill-box" }}>
          <rect x="13" y="4.4" width="12.5" height="4.6" rx="2.3" fill={`url(#${id}f)`} />
          <rect x="13" y="4.4" width="12.5" height="4.6" rx="2.3" fill="none" stroke="#0787AA" strokeOpacity=".35" strokeWidth=".7" />
        </motion.g>
      )}
      <rect x="1" y="2" width="18" height="10.4" rx="5.2" fill={`url(#${id})`} />
      <rect x="1" y="2" width="18" height="10.4" rx="5.2" fill="none" stroke="#0787AA" strokeOpacity=".35" strokeWidth=".8" />
      <ellipse cx="6.6" cy="4.6" rx="3" ry="1.2" fill="#fff" opacity=".55" />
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
    const deg = Math.max(-40, Math.min(50, (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI)); // kept readable as pointing, never dangling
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

  // after a long quiet, one duck and peek again somewhere else along the edge (only once per minute)
  React.useEffect(() => {
    if (still) return;
    const iv = window.setInterval(async () => {
      if (busy.current) return;
      busy.current = true;
      await animate(rise, hidden, { duration: 0.25, ease: "easeIn" });
      busy.current = false;
      await new Promise((r) => setTimeout(r, 900));
      void peek();
    }, 60000);
    return () => clearInterval(iv);
  }, [peek, rise, hidden, still]);

  const duck = async () => {
    if (still || busy.current) return;
    busy.current = true;
    setMood("giggle");
    await animate(rise, size * 0.5, { duration: 0.16, ease: "easeIn" });
    await animate(rise, 0, { type: "spring", stiffness: 420, damping: 14 });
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
            <Cal size={size} shadow={false} alive look={look} mood={mood} />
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
  return (
    <motion.div className={cn("absolute top-0", s < 0 ? "left-0" : "right-0")} style={{ x, y, rotate, scaleX, scaleY, originY: 0.85 }}>
      <CalHand id={id} w={w} finger={finger} />
    </motion.div>
  );
}

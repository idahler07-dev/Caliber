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
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { Cal, type CalMood } from "./cal";
import { cn } from "@/lib/utils";

/*
 * A hand: one soft rounded nub in Cal's own glass, lit from the top-left like
 * the ball, with a faint contact shadow where it presses on the edge. No
 * fingers, no outlines: it reads as part of the same ball.
 */
export function CalHand({ id, w = 20 }: { id: string; w?: number }) {
  const h = w * 0.62;
  return (
    <svg viewBox="0 0 20 14" width={w} height={h * 1.13} aria-hidden="true" className="block overflow-visible">
      <defs>
        <radialGradient id={id} cx="32%" cy="22%" r="90%">
          <stop offset="0" stopColor="#A6ECF8" />
          <stop offset=".45" stopColor="#4FCDE8" />
          <stop offset="1" stopColor="#0E9CC2" />
        </radialGradient>
      </defs>
      <ellipse cx="10" cy="12.6" rx="8.4" ry="1.4" fill="#0A2742" opacity=".14" />
      <rect x="1" y="2" width="18" height="10.4" rx="5.2" fill={`url(#${id})`} />
      <rect x="1" y="2" width="18" height="10.4" rx="5.2" fill="none" stroke="#0787AA" strokeOpacity=".35" strokeWidth=".8" />
      <ellipse cx="6.6" cy="4.6" rx="3" ry="1.2" fill="#fff" opacity=".55" />
    </svg>
  );
}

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
  const rise = useMotionValue(still ? 0 : size * 0.7); // 0 = peeking, larger = hidden behind the card
  const [look, setLook] = React.useState<{ x: number; y: number } | undefined>({ x: 0, y: -0.35 });
  const [mood, setMood] = React.useState<CalMood>("calm");
  const busy = React.useRef(false);
  const box = React.useRef<HTMLDivElement>(null);
  const show = size * 0.76; // how much of Cal shows above the edge: eyes well clear of it

  const peek = React.useCallback(async () => {
    if (still || busy.current) return;
    busy.current = true;
    setLook({ x: 0, y: -0.35 }); // eyes on the card as he comes up
    await animate(rise, 0, { type: "spring", stiffness: 260, damping: 17 });
    await new Promise((r) => setTimeout(r, 650));
    setLook(undefined); // then at you
    busy.current = false;
  }, [rise, still]);

  React.useEffect(() => {
    const t = window.setTimeout(peek, 500);
    return () => clearTimeout(t);
  }, [peek]);

  // after a long quiet, one duck and peek again (only once per minute)
  React.useEffect(() => {
    if (still) return;
    const iv = window.setInterval(async () => {
      if (busy.current) return;
      busy.current = true;
      await animate(rise, size * 0.7, { duration: 0.25, ease: "easeIn" });
      busy.current = false;
      await new Promise((r) => setTimeout(r, 900));
      void peek();
    }, 60000);
    return () => clearInterval(iv);
  }, [peek, rise, size, still]);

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
        const cx = side === "right" ? b.right - 28 - size / 2 : b.left + 28 + size / 2;
        setLook({ x: Math.max(-1, Math.min(1, (e.clientX - cx) / 260)), y: Math.max(-1, Math.min(1, -(e.clientY - b.top) / 220)) });
      }}
      onPointerLeave={() => !busy.current && setLook(undefined)}
    >
      {/* Cal behind the card: his box ends at the card's top edge plus his hidden half */}
      <div className={cn("absolute top-0 z-0", cal ? "overflow-x-visible overflow-y-clip" : "overflow-hidden", side === "right" ? "right-7" : "left-7")} style={{ width: size, height: show + 4, top: cal ? -size : 0, paddingTop: cal ? size : 0, boxSizing: "content-box" }}>
        {cal ? (
          <motion.div style={{ y: rise }}>{cal}</motion.div>
        ) : (
          <motion.button type="button" aria-label="Cal" onClick={duck} className="block cursor-pointer outline-none" style={{ y: rise }}>
            <Cal size={size} shadow={false} alive look={look} mood={mood} />
          </motion.button>
        )}
      </div>
      <div className="relative z-10">{children}</div>
      {/* the hands grip the edge in front of the card; they sink out of sight with Cal, never over the content */}
      <div aria-hidden className={cn("pointer-events-none absolute top-0 z-20 overflow-hidden", side === "right" ? "right-7" : "left-7")} style={{ width: size, height: show + 6 }}>
        <motion.div className="absolute flex justify-between" style={{ top: show - size * 0.12, left: 0, right: 0, y: rise }}>
            <CalHand id={uid + "l"} w={Math.round(size * 0.32)} />
          <CalHand id={uid + "r"} w={Math.round(size * 0.32)} />
        </motion.div>
      </div>
    </div>
  );
}

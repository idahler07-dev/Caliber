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

function Hand({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 22 14" width="22" height="14" aria-hidden="true" className="block">
      <defs>
        <radialGradient id={id} cx="35%" cy="25%" r="85%">
          <stop offset="0" stopColor="#9BE7F6" />
          <stop offset=".5" stopColor="#4FCDE8" />
          <stop offset="1" stopColor="#1BAFD3" />
        </radialGradient>
      </defs>
      {/* a mitt with three soft knuckles over the edge */}
      <path d="M2 9C2 4.6 4.6 2 8 2h6c3.4 0 6 2.6 6 7v1.4c0 1-.8 1.6-1.7 1.6H3.7C2.8 12 2 11.4 2 10.4Z" fill={`url(#${id})`} stroke="#0787AA" strokeWidth="1" />
      <path d="M8 6.5v3M11 6v3.5M14 6.5v3" stroke="#0787AA" strokeWidth="1" strokeLinecap="round" opacity=".55" />
      <path d="M5 4.6c1-.9 2.2-1.3 3.4-1.3" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".7" />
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
        <motion.div className="absolute flex justify-between" style={{ top: show - 8, left: -size * 0.06, right: -size * 0.06, y: rise }}>
          <Hand id={uid + "l"} />
          <Hand id={uid + "r"} />
        </motion.div>
      </div>
    </div>
  );
}

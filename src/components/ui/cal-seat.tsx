"use client";

/*
 * Cal sitting on the top edge of a card, like a mascot perched on a box.
 * Wrap a card: <CalSeat><Card>…</Card></CalSeat>. The whole of Cal shows, his
 * underside rests on the edge with a soft contact shadow, and his two hands
 * lie on the ledge at his sides. He sits in the card's top margin, so he never
 * covers what is on it.
 *
 * Motion: he drops in and settles once when the card first shows, follows the
 * pointer with his eyes, and a tap makes him hop. Reduced motion: he just sits.
 */
import * as React from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Cal, type CalMood } from "./cal";
import { CalHand } from "./cal-peek";
import { cn } from "@/lib/utils";

const BOTTOM = 107 / 110; // where the ball's underside sits in Cal's drawing, as a share of his size

export function CalSeat({
  children,
  size = 64,
  side = "right",
  inset = 40,
  className,
}: {
  children: React.ReactNode;
  size?: number;
  side?: "left" | "right" | "center";
  inset?: number; // px from the card's side to Cal (left or right)
  className?: string;
}) {
  const still = useReducedMotion();
  const uid = "seat" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const box = React.useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.4 });
  const sink = size * 0.08; // how far his underside sits into the edge line, so he reads as resting on it
  const room = Math.round(size * BOTTOM - sink); // the card's top margin that Cal fills
  const lift = useMotionValue(still ? 0 : -size * 0.6);
  const squash = useMotionValue(1);
  const shadowScale = useTransform(lift, [-size * 0.6, 0], [0.55, 1]);
  const shadowOp = useTransform(lift, [-size * 0.6, 0], [0.05, 0.18]);
  const handsOp = useTransform(lift, [-size * 0.3, 0], [0, 1]); // the hands land with him
  const [mood, setMood] = React.useState<CalMood>("calm");
  const busy = React.useRef(false);

  React.useEffect(() => {
    if (!seen || still) return;
    let alive = true;
    (async () => {
      await new Promise((r) => setTimeout(r, 250));
      if (!alive) return;
      await animate(lift, 0, { type: "spring", stiffness: 340, damping: 20 });
      await animate(squash, [1, 0.9, 1.03, 1], { duration: 0.35, ease: "easeOut" });
    })();
    return () => {
      alive = false;
    };
  }, [seen, still, lift, squash]);

  const hop = async () => {
    if (still || busy.current) return;
    busy.current = true;
    setMood("happy");
    await animate(squash, 0.9, { duration: 0.08 });
    squash.set(1);
    await animate(lift, -size * 0.32, { duration: 0.18, ease: "easeOut" });
    await animate(lift, 0, { type: "spring", stiffness: 420, damping: 16 });
    await animate(squash, [1, 0.92, 1], { duration: 0.22 });
    setMood("calm");
    busy.current = false;
  };

  const hand = Math.round(size * 0.3);
  const pos = side === "center" ? { left: "50%", marginLeft: -size / 2 } : side === "right" ? { right: inset } : { left: inset };

  return (
    <div ref={box} className={cn("relative", className)} style={{ paddingTop: room }}>
      <div className="relative z-0">{children}</div>
      {/* Cal, seated on the edge; his box ends where his underside meets the card */}
      <div className="pointer-events-none absolute top-0 z-20" style={{ ...pos, width: size, height: room + sink }}>
        {/* contact shadow on the edge */}
        <motion.span
          aria-hidden="true"
          className="absolute left-1/2 block rounded-[50%] bg-[#2B1203] blur-[3px]"
          style={{ top: room - 3, width: size * 0.7, height: 6, x: "-50%", scaleX: shadowScale, opacity: shadowOp }}
        />
        <motion.button
          type="button"
          aria-label="Cal"
          onClick={hop}
          className="pointer-events-auto absolute top-0 left-0 block cursor-pointer rounded-full outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring"
          style={{ y: lift, scaleY: squash, originY: 1 }}
        >
          <Cal size={size} shadow={false} alive follow mood={mood} />
        </motion.button>
        {/* hands resting on the ledge at his sides */}
        <motion.div aria-hidden="true" className="absolute flex justify-between" style={{ top: room - hand * 0.42, left: -hand * 0.55, right: -hand * 0.55, opacity: handsOp }}>
          <CalHand id={uid + "l"} w={hand} />
          <CalHand id={uid + "r"} w={hand} />
        </motion.div>
      </div>
    </div>
  );
}

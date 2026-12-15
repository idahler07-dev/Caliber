/*
 * Wordmark explorations (Dec 15): five creative directions on top of the
 * current logo, for Daler to pick from. Preview only: the shipped logo files
 * (design/brand) are unchanged until one is chosen.
 *
 * Every direction keeps the C and the polished wordmark, adds one idea, and
 * keeps reading at 16 px: detail (eyes, ticks) only appears from a size where
 * it is visible, and the one motion (the dot dropping in) plays once on load
 * and never with reduced motion.
 */
import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { BRAND, CAL_C, CAL_EYES, LOGO_VIEWBOX } from "@/lib/caliber-brand";
import { WM_BASELINE, WM_LETTERS, WM_XHEIGHT } from "../../brand/wordmark-letters";

export type Direction = "current" | "cal" | "drop" | "calDrop" | "ruler" | "rising" | "cuts";

const RISE = WM_XHEIGHT * 0.18; // direction 4: the r sits this much higher than the c (18% of the x-height)

/** One lockup (the C and "caliber") in a direction, at a height in px. */
export function ExploreLogo({ direction, height, dark, replay = 0 }: { direction: Direction; height: number; dark?: boolean; replay?: number }) {
  const [, , vw, vh] = LOGO_VIEWBOX.split(" ").map(Number) as [number, number, number, number];
  const ink = dark ? BRAND.white : BRAND.ink;
  const c = dark ? BRAND.accentLight : BRAND.accent;
  const eyeInk = dark ? BRAND.white : BRAND.ink;
  const rising = direction === "rising";
  const cuts = direction === "cuts";
  const lift = (i: number) => (rising ? -(RISE * i) / (WM_LETTERS.length - 1) : 0);
  const i = WM_LETTERS[3]!; // the i
  const dotBase = (i as { dot?: { cx: number; cy: number; r: number } }).dot!;
  const withCal = direction === "cal" || direction === "calDrop";
  const drop = direction === "drop" || direction === "calDrop";
  const showEyes = withCal && height >= 40;
  // with Cal in it the dot is bigger, so the face reads, and sits a little closer to the stem so it stays inside the logo's height
  const stemTop = WM_BASELINE - WM_XHEIGHT;
  const gap = stemTop - (dotBase.cy + dotBase.r);
  const dotR = withCal ? dotBase.r * 1.5 : dotBase.r;
  const dotCy = (withCal ? stemTop - gap * 0.5 - dotR : dotBase.cy) + lift(3);
  const l = WM_LETTERS[2]!;
  const stem = l.x2 - l.x1;
  return (
    <svg viewBox={`0 0 ${vw} ${vh}`} height={height} width={(vw * height) / vh} role="img" aria-label="Caliber" className="block shrink-0 overflow-visible">
      <g transform="translate(-25 -20)">
        <path d={CAL_C} fill={c} fillRule="evenodd" />
        {CAL_EYES.map((e, k) => (
          <ellipse key={k} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={eyeInk} />
        ))}
        {WM_LETTERS.map((g, k) => (
          <path
            key={k}
            d={g.d}
            fill={ink}
            transform={rising ? `translate(0 ${lift(k).toFixed(2)})` : undefined}
            // direction 5: corners softened to echo the C's round ends
            stroke={cuts ? ink : undefined}
            strokeWidth={cuts ? 1.6 : undefined}
            strokeLinejoin={cuts ? "round" : undefined}
          />
        ))}
        {cuts && (
          // direction 5: the l and the i joined at the foot into one shape
          <rect x={l.x1 - 0.8} y={WM_BASELINE - stem * 0.4} width={i.x2 - l.x1 + 1.6} height={stem * 0.4 + 0.8} rx={stem * 0.2} fill={ink} />
        )}
        {direction === "ruler" && height >= 28 && <Ruler color={c} />}
        <Dot key={replay} cx={dotBase.cx} cy={dotCy} r={dotR} drop={drop} eyes={showEyes} eyeInk={BRAND.ink} />
      </g>
    </svg>
  );
}

/* Direction 3: fine ruler ticks under the word, a long one under each letter and short ones between. */
function Ruler({ color }: { color: string }) {
  const first = WM_LETTERS[0]!.x1, last = WM_LETTERS[WM_LETTERS.length - 1]!.x2;
  const y = WM_BASELINE + 7;
  const ticks: React.ReactNode[] = [];
  const step = (last - first) / 30;
  for (let k = 0; k <= 30; k++) {
    const x = first + k * step;
    const long = k % 5 === 0;
    ticks.push(<line key={k} x1={x} x2={x} y1={y} y2={y + (long ? 6 : 3)} stroke={color} strokeWidth={long ? 1.6 : 1.1} strokeLinecap="round" />);
  }
  return (
    <g opacity={0.9}>
      <line x1={first} x2={last} y1={y} y2={y} stroke={color} strokeWidth={1.4} strokeLinecap="round" />
      {ticks}
    </g>
  );
}

/* The i-dot: coral; with `eyes`, two ink eyes that blink now and then and glance toward the pointer; with `drop`, it falls onto the i once on load. */
function Dot({ cx, cy, r, drop, eyes, eyeInk }: { cx: number; cy: number; r: number; drop: boolean; eyes: boolean; eyeInk: string }) {
  const still = useReducedMotion();
  const y = useMotionValue(drop && !still && typeof window !== "undefined" ? -70 : 0);
  const sx = useMotionValue(1);
  const sy = useMotionValue(1);
  const blink = useMotionValue(1);
  const glance = useMotionValue(0);
  const ref = React.useRef<SVGGElement>(null);
  React.useEffect(() => void y.set(drop && !still ? -70 : 0), [drop, still, y]);
  React.useEffect(() => {
    if (!drop || still) return;
    // a fall with gravity, a squash on the i, one small bounce, settle (about 0.7 s)
    const run = async () => {
      await animate(y, 0, { duration: 0.36, ease: [0.55, 0, 1, 0.45] });
      await Promise.all([animate(sx, 1.28, { duration: 0.07 }), animate(sy, 0.72, { duration: 0.07 })]);
      await Promise.all([animate(sx, 1, { duration: 0.12 }), animate(sy, 1, { duration: 0.12 }), animate(y, -9, { duration: 0.14, ease: "easeOut" })]);
      await animate(y, 0, { duration: 0.13, ease: "easeIn" });
      await Promise.all([animate(sx, [1.1, 1], { duration: 0.16 }), animate(sy, [0.9, 1], { duration: 0.16 })]);
    };
    const t = window.setTimeout(run, 350);
    return () => clearTimeout(t);
  }, [drop, still, y, sx, sy]);
  React.useEffect(() => {
    if (!eyes || still) return;
    let t = 0;
    const loop = () => {
      t = window.setTimeout(async () => {
        await animate(blink, [1, 0.1, 1], { duration: 0.16 });
        loop();
      }, 2600 + Math.random() * 2600);
    };
    loop();
    const look = (e: PointerEvent) => {
      const b = ref.current?.getBoundingClientRect();
      if (!b) return;
      const dx = e.clientX - (b.left + b.width / 2);
      animate(glance, Math.max(-1, Math.min(1, dx / 240)), { type: "spring", stiffness: 140, damping: 18 });
    };
    addEventListener("pointermove", look);
    return () => (clearTimeout(t), removeEventListener("pointermove", look));
  }, [eyes, still, blink, glance]);
  const eyeX = useTransform(glance, (g) => g * r * 0.2);
  return (
    <g ref={ref} transform={`translate(${cx} ${cy})`}>
      {/* squash from the bottom, where it lands */}
      <motion.g style={{ y, scaleX: sx, scaleY: sy, originY: 1, transformBox: "fill-box" }}>
        <circle r={r} fill={BRAND.accent} />
        {eyes && (
          <motion.g style={{ x: eyeX, scaleY: blink, transformBox: "fill-box", originY: 0.5 }}>
            <ellipse cx={-r * 0.3} cy={-r * 0.02} rx={r * 0.17} ry={r * 0.3} fill={eyeInk} />
            <ellipse cx={r * 0.3} cy={-r * 0.02} rx={r * 0.17} ry={r * 0.3} fill={eyeInk} />
          </motion.g>
        )}
      </motion.g>
    </g>
  );
}

const ROWS: { d: Direction; name: string; note: string }[] = [
  { d: "current", name: "Now", note: "The polished logo as it ships." },
  { d: "cal", name: "1. The dot is Cal", note: "The coral dot gets Cal's eyes from 40 px up; it blinks now and then and glances at your pointer. Below 40 px it is a plain dot." },
  { d: "drop", name: "2. The dot drops in", note: "On first load the dot falls onto the i, squashes, bounces once and settles. Once, and never with reduced motion." },
  { d: "calDrop", name: "1 + 2 together", note: "Cal drops onto his i, then blinks and watches your pointer." },
  { d: "ruler", name: "3. Measuring marks", note: "Fine ruler ticks under the word, in the C's cyan, from 28 px up: caliber as a measure, scores and progress." },
  { d: "rising", name: "4. Rising letters", note: "Each letter sits a little higher than the last, like a score going up (18% of the x-height by the r)." },
  { d: "cuts", name: "5. Custom cuts", note: "Letter corners softened to echo the C's round ends, and the l and i joined at the foot by a low link." },
];

export function LogoExplorations() {
  const [replay, setReplay] = React.useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-label text-muted-foreground">Five directions on the current logo, at 16, 24, 32 and 56 px, on light and dark. The shipped files don't change until one is picked.</p>
        <button
          type="button"
          onClick={() => setReplay((n) => n + 1)}
          className="h-8 cursor-pointer rounded-full bg-white px-3 text-label font-semibold text-ink shadow-[0_0_0_1px_var(--input),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent hover:bg-subtle focus-visible:outline-ring"
        >
          Replay the drop
        </button>
      </div>
      {ROWS.map((row) => (
        <section key={row.d} aria-label={row.name} className="grid gap-4 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--border)] md:grid-cols-[220px_minmax(0,1fr)]">
          <div>
            <h3 className="text-body font-bold text-ink">{row.name}</h3>
            <p className="mt-1 text-label text-muted-foreground">{row.note}</p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              {[16, 24, 32].map((h) => (
                <ExploreLogo key={h} direction={row.d} height={h} replay={replay} />
              ))}
            </div>
            <ExploreLogo direction={row.d} height={56} replay={replay} />
            <div className="flex flex-wrap items-end gap-6 rounded-xl bg-ink px-4 py-3">
              <ExploreLogo direction={row.d} height={24} dark replay={replay} />
              <ExploreLogo direction={row.d} height={44} dark replay={replay} />
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

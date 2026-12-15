import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { BRAND, LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, logoCut, logoDot, logoInner, markInner, type LogoCut, type LogoTone } from "@/lib/caliber-brand";
import { cn } from "@/lib/utils";

/*
 * The markup comes from caliber-brand.ts (static artwork, no user input),
 * shared with the icon generator (brand/make-brand.mjs) so the app and the
 * files match. The full logo has three cuts by rendered height (see
 * logoCut): small is plain, medium adds the ruler, large adds Cal as the i-dot.
 */

type Props = { className?: string; title?: string; tone?: LogoTone };

function useSvgId() {
  return React.useId().replace(/[^a-zA-Z0-9-]/g, "");
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

function Svg({ viewBox, className, title, html }: { viewBox: string; className?: string; title?: string; html: string }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Cal: the cyan C with ink eyes. */
export function CaliberMark({ className, title, tone = "light" }: Props) {
  const id = useSvgId();
  return <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto", className)} title={title} html={markInner(tone, id)} />;
}

/* The dot drops in once per visit (the first logo big enough to show it), never with reduced motion. */
const DROP_KEY = "caliber-logo-drop";
let dropped = false;
function claimDrop() {
  if (dropped) return false;
  dropped = true;
  try {
    if (sessionStorage.getItem(DROP_KEY)) return false;
    sessionStorage.setItem(DROP_KEY, "1");
  } catch {
    /* storage blocked: once per page load is fine */
  }
  return true;
}

/**
 * Full logo: Cal + "caliber" with the coral i-dot.
 * Pass `height` (px) where you can: it picks the cut on the server too. Without
 * it the logo measures itself (set its height with a class, as before).
 * `motion={false}` keeps it still (lists of logos, print); `replay` changes replay the drop (kit only).
 */
export function CaliberLogo({ className, title = "Caliber", tone = "light", height, motion: moves = true, replay = 0 }: Props & { height?: number; motion?: boolean; replay?: number }) {
  const id = useSvgId();
  const ref = React.useRef<SVGSVGElement>(null);
  const [measured, setMeasured] = React.useState(0);
  useIsoLayoutEffect(() => {
    if (height || !ref.current) return;
    const el = ref.current;
    const read = () => setMeasured(Math.round(el.getBoundingClientRect().height));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);
  const px = height ?? measured;
  const cut = logoCut(px);
  const html = React.useMemo(() => logoInner(tone, id, px, { dot: false }), [tone, id, px]);
  return (
    <svg
      ref={ref}
      viewBox={LOGO_VIEWBOX}
      className={cn("h-7 w-auto shrink-0 overflow-visible", className)}
      style={height ? { height } : undefined}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g dangerouslySetInnerHTML={{ __html: html }} />
      <LogoDot cut={cut} tone={tone} moves={moves && px > 0} replay={replay} />
    </svg>
  );
}

/* The i-dot: coral; Cal's eyes on the large cut. Falls onto the i, squashes, one small bounce, settles (about 0.7 s). */
function LogoDot({ cut, tone, moves, replay }: { cut: LogoCut; tone: LogoTone; moves: boolean; replay: number }) {
  const still = useReducedMotion();
  const d = logoDot(cut);
  const y = useMotionValue(0);
  const o = useMotionValue(1);
  const sx = useMotionValue(1);
  const sy = useMotionValue(1);
  const blink = useMotionValue(1);
  const fall = d.r * 4.5; // from about two dots above its place
  const canDrop = moves && !still && cut !== "small";
  const [go, setGo] = React.useState(false);
  useIsoLayoutEffect(() => {
    if (!canDrop || !(replay > 0 || claimDrop())) return;
    y.set(-fall);
    o.set(0);
    setGo(true);
  }, [canDrop, replay]);
  React.useEffect(() => {
    if (!go) return;
    let live = true;
    const run = async () => {
      await new Promise((r) => setTimeout(r, 250));
      animate(o, 1, { duration: 0.14 });
      await animate(y, 0, { duration: 0.34, ease: [0.55, 0, 1, 0.45] }); // gravity
      if (!live) return;
      await Promise.all([animate(sx, 1.22, { duration: 0.07 }), animate(sy, 0.78, { duration: 0.07 })]);
      await Promise.all([animate(sx, 1, { duration: 0.12 }), animate(sy, 1, { duration: 0.12 }), animate(y, -d.r * 0.9, { duration: 0.13, ease: "easeOut" })]);
      await animate(y, 0, { duration: 0.12, ease: "easeIn" });
      await Promise.all([animate(sx, [1.08, 1], { duration: 0.16 }), animate(sy, [0.92, 1], { duration: 0.16 })]);
      setGo(false);
    };
    run();
    return () => {
      live = false;
      y.set(0), o.set(1), sx.set(1), sy.set(1);
    };
  }, [go]);
  const eyes = d.eyes.length > 0;
  React.useEffect(() => {
    if (!eyes || !moves || still) return;
    let t = 0;
    const loop = () => {
      t = window.setTimeout(async () => {
        if (!document.hidden) await animate(blink, [1, 0.12, 1], { duration: 0.18 });
        loop();
      }, 4000 + Math.random() * 4000);
    };
    loop();
    return () => clearTimeout(t);
  }, [eyes, moves, still]);
  const fill = tone === "mono" ? "currentColor" : BRAND.coral;
  const eyeFill = tone === "mono" ? BRAND.white : BRAND.ink;
  return (
    <g transform={`translate(${(d.cx - 25).toFixed(2)} ${(d.cy - 20).toFixed(2)})`}>
      {/* squash from the bottom, where it lands */}
      <motion.g style={{ y, opacity: o, scaleX: sx, scaleY: sy, originY: 1, transformBox: "fill-box" }}>
        <circle r={d.r} fill={fill} />
        {eyes && (
          <motion.g style={{ scaleY: blink, transformBox: "fill-box", originY: 0.5 }}>
            {d.eyes.map((e, k) => (
              <ellipse key={k} cx={e.cx - d.cx} cy={e.cy - d.cy} rx={e.rx} ry={e.ry} fill={eyeFill} />
            ))}
          </motion.g>
        )}
      </motion.g>
    </g>
  );
}

/** The app icon tile (cyan squircle, white C). */
export function CaliberAppIcon({ className, title }: { className?: string; title?: string }) {
  const id = useSvgId();
  return <Svg viewBox="0 0 120 120" className={cn("size-10", className)} title={title} html={appIconInner(id)} />;
}
